import hashlib
import random
from datetime import datetime, timedelta

from app.models import Account, SignalType
from app.signals.base import SignalData, SignalProvider

FUNDING_TEMPLATES = [
    ("Series B", "$45M", "Led by Sequoia Capital", 0.92),
    ("Series C", "$120M", "Led by Andreessen Horowitz", 0.95),
    ("Series A", "$18M", "Led by Accel Partners", 0.85),
    ("Growth Round", "$80M", "Led by Tiger Global", 0.88),
    ("Seed Round", "$6M", "Led by Y Combinator", 0.75),
]

NEWS_TEMPLATES = [
    ("Expansion", "Opens new regional headquarters", 0.78),
    ("Product Launch", "Launches enterprise platform", 0.72),
    ("Partnership", "Announces strategic partnership with major cloud provider", 0.68),
    ("Award", "Named to Forbes Cloud 100", 0.55),
    ("Acquisition", "Acquires AI startup to bolster product suite", 0.82),
]

JOB_TEMPLATES = [
    ("VP of Engineering", "Former Google engineering leader", 0.88),
    ("Chief Revenue Officer", "Ex-Salesforce executive", 0.92),
    ("VP of Sales", "Built sales team at unicorn startup", 0.85),
    ("Chief Technology Officer", "Previously CTO at public SaaS company", 0.80),
    ("Head of IT", "Enterprise infrastructure veteran", 0.70),
]

WEB_INTENT_TOPICS = [
    ("CRM Software Evaluation", 0.82),
    ("Sales Automation Tools", 0.78),
    ("Revenue Intelligence Platforms", 0.85),
    ("Data Integration Solutions", 0.72),
    ("Enterprise Security Compliance", 0.65),
]


def _seeded_rng(account: Account, salt: str) -> random.Random:
    key = f"{account.id}:{account.company_name}:{salt}"
    seed = int(hashlib.md5(key.encode()).hexdigest(), 16) % (2**32)
    return random.Random(seed)


class FundingSignalProvider(SignalProvider):
  name = "funding"

  async def fetch_signals(self, account: Account) -> list[SignalData]:
    rng = _seeded_rng(account, "funding")
    if rng.random() > 0.35:
      return []

    round_type, amount, lead, strength = rng.choice(FUNDING_TEMPLATES)
    days_ago = rng.randint(1, 21)
    return [
      SignalData(
        signal_type=SignalType.FUNDING,
        title=f"{account.company_name} raises {round_type} ({amount})",
        description=f"{account.company_name} closed a {round_type} funding round of {amount}, {lead}.",
        source="Crunchbase",
        strength=strength * rng.uniform(0.9, 1.0),
        source_url=f"https://www.crunchbase.com/organization/{account.domain or account.company_name.lower().replace(' ', '-')}",
        detected_at=datetime.utcnow() - timedelta(days=days_ago),
        metadata={"round": round_type, "amount": amount},
      )
    ]


class NewsSignalProvider(SignalProvider):
  name = "news"

  async def fetch_signals(self, account: Account) -> list[SignalData]:
    rng = _seeded_rng(account, "news")
    signals = []
    count = rng.randint(0, 2)
    for _ in range(count):
      category, headline, strength = rng.choice(NEWS_TEMPLATES)
      days_ago = rng.randint(1, 14)
      signals.append(
        SignalData(
          signal_type=SignalType.NEWS,
          title=f"{category}: {headline}",
          description=f"{account.company_name} — {headline}.",
          source="Google News",
          strength=strength * rng.uniform(0.85, 1.0),
          source_url=f"https://news.google.com/search?q={account.company_name.replace(' ', '+')}",
          detected_at=datetime.utcnow() - timedelta(days=days_ago),
          metadata={"category": category},
        )
      )
    return signals


class JobChangeSignalProvider(SignalProvider):
  name = "job_changes"

  async def fetch_signals(self, account: Account) -> list[SignalData]:
    rng = _seeded_rng(account, "jobs")
    if rng.random() > 0.4:
      return []

    role, background, strength = rng.choice(JOB_TEMPLATES)
    days_ago = rng.randint(3, 30)
    return [
      SignalData(
        signal_type=SignalType.JOB_CHANGE,
        title=f"New {role} hired at {account.company_name}",
        description=f"{account.company_name} hired a new {role} — {background}. New leadership often triggers vendor evaluations.",
        source="LinkedIn Sales Navigator",
        strength=strength * rng.uniform(0.9, 1.0),
        source_url=f"https://www.linkedin.com/company/{account.domain or account.company_name.lower().replace(' ', '-')}",
        detected_at=datetime.utcnow() - timedelta(days=days_ago),
        metadata={"role": role},
      )
    ]


class WebIntentSignalProvider(SignalProvider):
  name = "web_intent"

  async def fetch_signals(self, account: Account) -> list[SignalData]:
    rng = _seeded_rng(account, "web")
    if rng.random() > 0.45:
      return []

    topic, strength = rng.choice(WEB_INTENT_TOPICS)
    surge = rng.randint(120, 340)
    days_ago = rng.randint(1, 7)
    return [
      SignalData(
        signal_type=SignalType.WEB_INTENT,
        title=f"Surge in research: {topic}",
        description=f"{account.company_name} employees showed {surge}% increase in content consumption around '{topic}' vs. baseline.",
        source="Bombora Intent Data",
        strength=strength * rng.uniform(0.85, 1.0),
        detected_at=datetime.utcnow() - timedelta(days=days_ago),
        metadata={"topic": topic, "surge_percent": surge},
      )
    ]


class EngagementSignalProvider(SignalProvider):
  name = "engagement"

  async def fetch_signals(self, account: Account) -> list[SignalData]:
    if not account.last_contacted:
      return []

    days_since = (datetime.utcnow() - account.last_contacted).days
    if days_since > 90:
      return [
        SignalData(
          signal_type=SignalType.ENGAGEMENT,
          title="Re-engagement opportunity",
          description=f"No contact in {days_since} days. Prior relationship may warrant a warm outreach.",
          source="CRM",
          strength=0.55,
          detected_at=datetime.utcnow(),
        )
      ]

    if account.deal_stage and account.deal_stage.lower() in ("proposal", "negotiation", "demo"):
      return [
        SignalData(
          signal_type=SignalType.ENGAGEMENT,
          title=f"Active deal in {account.deal_stage} stage",
          description=f"Open opportunity at {account.deal_stage} stage — high conversion potential.",
          source="CRM",
          strength=0.90,
          detected_at=datetime.utcnow(),
        )
      ]
    return []
