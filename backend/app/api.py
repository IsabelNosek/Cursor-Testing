import csv
import io
from datetime import datetime

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from sqlalchemy import desc
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Account, AccountScore, RefreshRun, Signal
from app.schemas import (
    AccountCreate,
    AccountOut,
    AccountScoreOut,
    DashboardStats,
    RefreshRunOut,
    SignalOut,
)
from app.scoring import run_nightly_refresh, score_account

router = APIRouter()


def _latest_score(db: Session, account_id: int) -> AccountScore | None:
    return (
        db.query(AccountScore)
        .filter(AccountScore.account_id == account_id)
        .order_by(desc(AccountScore.scored_at))
        .first()
    )


def _account_to_out(db: Session, account: Account, include_signals: bool = False) -> AccountOut:
    score = _latest_score(db, account.id)
    signals = []
    if include_signals:
        signals = (
            db.query(Signal)
            .filter(Signal.account_id == account.id)
            .order_by(desc(Signal.detected_at))
            .limit(20)
            .all()
        )
    return AccountOut(
        id=account.id,
        company_name=account.company_name,
        domain=account.domain,
        industry=account.industry,
        employee_count=account.employee_count,
        annual_revenue=account.annual_revenue,
        territory=account.territory,
        owner_email=account.owner_email,
        last_contacted=account.last_contacted,
        deal_stage=account.deal_stage,
        notes=account.notes,
        latest_score=AccountScoreOut.model_validate(score) if score else None,
        signals=[SignalOut.model_validate(s) for s in signals],
    )


@router.get("/dashboard", response_model=DashboardStats)
def get_dashboard(owner_email: str | None = Query(None), db: Session = Depends(get_db)):
    query = db.query(Account)
    if owner_email:
        query = query.filter(Account.owner_email == owner_email)
    accounts = query.all()

    hot = warm = cold = 0
    for acc in accounts:
        score = _latest_score(db, acc.id)
        if not score:
            cold += 1
        elif score.propensity_score >= 70:
            hot += 1
        elif score.propensity_score >= 40:
            warm += 1
        else:
            cold += 1

    last_run = db.query(RefreshRun).order_by(desc(RefreshRun.started_at)).first()

    recent_signals = (
        db.query(Signal)
        .order_by(desc(Signal.detected_at))
        .limit(5)
        .all()
    )

    return DashboardStats(
        total_accounts=len(accounts),
        hot_accounts=hot,
        warm_accounts=warm,
        cold_accounts=cold,
        last_refresh=last_run.completed_at if last_run else None,
        top_signals_today=[s.title for s in recent_signals],
    )


@router.get("/accounts", response_model=list[AccountOut])
def list_accounts(
    owner_email: str | None = Query(None),
    min_score: float | None = Query(None),
    limit: int = Query(50, le=200),
    db: Session = Depends(get_db),
):
    accounts = db.query(Account)
    if owner_email:
        accounts = accounts.filter(Account.owner_email == owner_email)
    accounts = accounts.all()

    results = []
    for acc in accounts:
        out = _account_to_out(db, acc)
        if min_score and (not out.latest_score or out.latest_score.propensity_score < min_score):
            continue
        results.append(out)

    results.sort(
        key=lambda x: x.latest_score.propensity_score if x.latest_score else 0,
        reverse=True,
    )
    return results[:limit]


@router.get("/accounts/{account_id}", response_model=AccountOut)
def get_account(account_id: int, db: Session = Depends(get_db)):
    account = db.query(Account).filter(Account.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    return _account_to_out(db, account, include_signals=True)


@router.post("/accounts", response_model=AccountOut)
def create_account(data: AccountCreate, db: Session = Depends(get_db)):
    account = Account(**data.model_dump())
    db.add(account)
    db.commit()
    db.refresh(account)
    return _account_to_out(db, account)


@router.post("/accounts/import")
async def import_accounts(
    file: UploadFile = File(...),
    owner_email: str | None = Query(None),
    db: Session = Depends(get_db),
):
    content = await file.read()
    text = content.decode("utf-8-sig")
    reader = csv.DictReader(io.StringIO(text))

    created = 0
    for row in reader:
        name = row.get("company_name") or row.get("Company") or row.get("Account Name")
        if not name:
            continue

        last_contacted = None
        if row.get("last_contacted"):
            try:
                last_contacted = datetime.fromisoformat(row["last_contacted"])
            except ValueError:
                pass

        account = Account(
            company_name=name.strip(),
            domain=row.get("domain") or row.get("Website"),
            industry=row.get("industry") or row.get("Industry"),
            employee_count=int(row["employee_count"]) if row.get("employee_count") else None,
            annual_revenue=float(row["annual_revenue"]) if row.get("annual_revenue") else None,
            territory=row.get("territory"),
            owner_email=owner_email or row.get("owner_email"),
            deal_stage=row.get("deal_stage") or row.get("Stage"),
            notes=row.get("notes"),
            last_contacted=last_contacted,
        )
        db.add(account)
        created += 1

    db.commit()
    return {"imported": created}


@router.post("/refresh", response_model=RefreshRunOut)
async def trigger_refresh(
    owner_email: str | None = Query(None),
    db: Session = Depends(get_db),
):
    run = await run_nightly_refresh(db, owner_email=owner_email)
    return RefreshRunOut.model_validate(run)


@router.post("/accounts/{account_id}/score", response_model=AccountScoreOut)
async def score_single_account(account_id: int, db: Session = Depends(get_db)):
    account = db.query(Account).filter(Account.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    score = await score_account(db, account)
    db.commit()
    db.refresh(score)
    return AccountScoreOut.model_validate(score)


@router.get("/refresh/history", response_model=list[RefreshRunOut])
def refresh_history(limit: int = Query(10, le=50), db: Session = Depends(get_db)):
    runs = db.query(RefreshRun).order_by(desc(RefreshRun.started_at)).limit(limit).all()
    return [RefreshRunOut.model_validate(r) for r in runs]
