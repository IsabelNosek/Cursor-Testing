from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.models import Account, AccountScore, RefreshRun, Signal, SignalType
from app.signals.base import SignalData, SignalProvider
from app.signals.providers import (
    EngagementSignalProvider,
    FundingSignalProvider,
    JobChangeSignalProvider,
    NewsSignalProvider,
    WebIntentSignalProvider,
)

WEIGHTS = {
    SignalType.FUNDING: 0.25,
    SignalType.JOB_CHANGE: 0.22,
    SignalType.WEB_INTENT: 0.20,
    SignalType.NEWS: 0.12,
    SignalType.EXPANSION: 0.10,
    SignalType.ENGAGEMENT: 0.08,
    SignalType.TECH_STACK: 0.03,
}

FIRMOGRAPHIC_WEIGHT = 0.15


def get_providers() -> list[SignalProvider]:
    return [
        FundingSignalProvider(),
        NewsSignalProvider(),
        JobChangeSignalProvider(),
        WebIntentSignalProvider(),
        EngagementSignalProvider(),
    ]


def _firmographic_score(account: Account) -> float:
    score = 0.3
    if account.employee_count:
        if 200 <= account.employee_count <= 5000:
            score += 0.35
        elif 50 <= account.employee_count < 200:
            score += 0.25
        elif account.employee_count > 5000:
            score += 0.20
    if account.annual_revenue:
        if account.annual_revenue >= 10_000_000:
            score += 0.25
        elif account.annual_revenue >= 1_000_000:
            score += 0.15
    if account.industry and account.industry.lower() in (
        "software",
        "technology",
        "financial services",
        "healthcare",
    ):
        score += 0.10
    return min(score, 1.0)


def _category_scores(signals: list[SignalData]) -> dict[str, float]:
    buckets: dict[SignalType, list[float]] = {t: [] for t in SignalType}
    for s in signals:
        buckets[s.signal_type].append(s.strength)

    return {
        "funding": max(buckets[SignalType.FUNDING], default=0.0),
        "news": max(buckets[SignalType.NEWS], default=0.0),
        "job_change": max(buckets[SignalType.JOB_CHANGE], default=0.0),
        "web_intent": max(buckets[SignalType.WEB_INTENT], default=0.0),
        "engagement": max(buckets[SignalType.ENGAGEMENT], default=0.0),
    }


def _compute_propensity(signals: list[SignalData], firmographic: float) -> tuple[float, str]:
    if not signals:
        base = firmographic * FIRMOGRAPHIC_WEIGHT
        return round(base * 100, 1), "No recent buying signals detected. Score based on firmographic fit only."

    signal_score = 0.0
    active_weights = 0.0
    reasons: list[str] = []

    by_type: dict[SignalType, list[SignalData]] = {}
    for s in signals:
        by_type.setdefault(s.signal_type, []).append(s)

    for signal_type, group in by_type.items():
        weight = WEIGHTS.get(signal_type, 0.05)
        best = max(s.strength for s in group)
        signal_score += best * weight
        active_weights += weight
        top = max(group, key=lambda x: x.strength)
        reasons.append(f"{top.title} ({int(best * 100)}% strength)")

    if active_weights > 0:
        signal_score = signal_score / active_weights

    combined = (signal_score * (1 - FIRMOGRAPHIC_WEIGHT)) + (firmographic * FIRMOGRAPHIC_WEIGHT)
    combined = min(combined * 100, 99.9)

    reasoning = "Top signals: " + "; ".join(reasons[:4])
    if firmographic >= 0.7:
        reasoning += ". Strong firmographic fit."
    return round(combined, 1), reasoning


async def collect_signals_for_account(
    account: Account, providers: list[SignalProvider] | None = None
) -> list[SignalData]:
    providers = providers or get_providers()
    all_signals: list[SignalData] = []
    for provider in providers:
        signals = await provider.fetch_signals(account)
        all_signals.extend(signals)
    return all_signals


def persist_signals(db: Session, account_id: int, signals: list[SignalData], lookback_days: int = 30) -> int:
    cutoff = datetime.utcnow() - timedelta(days=lookback_days)
    db.query(Signal).filter(
        Signal.account_id == account_id,
        Signal.detected_at >= cutoff,
    ).delete(synchronize_session=False)

    count = 0
    for s in signals:
        db.add(
            Signal(
                account_id=account_id,
                signal_type=s.signal_type,
                title=s.title,
                description=s.description,
                source=s.source,
                source_url=s.source_url,
                strength=s.strength,
                detected_at=s.detected_at or datetime.utcnow(),
                metadata_json=s.metadata,
            )
        )
        count += 1
    return count


async def score_account(db: Session, account: Account, lookback_days: int = 30) -> AccountScore:
    signals = await collect_signals_for_account(account)
    persist_signals(db, account.id, signals, lookback_days)

    firmographic = _firmographic_score(account)
    propensity, reasoning = _compute_propensity(signals, firmographic)
    cats = _category_scores(signals)

    score = AccountScore(
        account_id=account.id,
        propensity_score=propensity,
        funding_score=cats["funding"] * 100,
        news_score=cats["news"] * 100,
        job_change_score=cats["job_change"] * 100,
        web_intent_score=cats["web_intent"] * 100,
        engagement_score=cats["engagement"] * 100,
        firmographic_score=firmographic * 100,
        reasoning=reasoning,
        scored_at=datetime.utcnow(),
    )
    db.add(score)
    return score


async def run_nightly_refresh(db: Session, owner_email: str | None = None) -> RefreshRun:
    run = RefreshRun(status="running", started_at=datetime.utcnow())
    db.add(run)
    db.commit()
    db.refresh(run)

    try:
        query = db.query(Account)
        if owner_email:
            query = query.filter(Account.owner_email == owner_email)
        accounts = query.all()

        total_signals = 0
        for account in accounts:
            await score_account(db, account)
            total_signals += len(account.signals)

        db.flush()

        latest_scores = (
            db.query(AccountScore)
            .join(Account)
            .order_by(AccountScore.scored_at.desc())
            .all()
        )
        seen: set[int] = set()
        ranked: list[AccountScore] = []
        for s in latest_scores:
            if s.account_id not in seen:
                seen.add(s.account_id)
                ranked.append(s)

        ranked.sort(key=lambda x: x.propensity_score, reverse=True)
        for i, score in enumerate(ranked, start=1):
            score.rank = i

        run.accounts_processed = len(accounts)
        run.signals_collected = total_signals
        run.status = "completed"
        run.completed_at = datetime.utcnow()
        db.commit()
        return run
    except Exception as e:
        run.status = "failed"
        run.error_message = str(e)
        run.completed_at = datetime.utcnow()
        db.commit()
        raise
