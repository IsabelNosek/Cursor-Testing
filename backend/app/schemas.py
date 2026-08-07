from datetime import datetime

from pydantic import BaseModel, ConfigDict


class SignalOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    signal_type: str
    title: str
    description: str | None
    source: str | None
    source_url: str | None
    strength: float
    detected_at: datetime
    metadata_json: dict | None = None


class AccountScoreOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    propensity_score: float
    rank: int | None
    funding_score: float
    news_score: float
    job_change_score: float
    web_intent_score: float
    engagement_score: float
    firmographic_score: float
    reasoning: str | None
    scored_at: datetime


class AccountOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_name: str
    domain: str | None
    industry: str | None
    employee_count: int | None
    annual_revenue: float | None
    territory: str | None
    owner_email: str | None
    last_contacted: datetime | None
    deal_stage: str | None
    notes: str | None
    latest_score: AccountScoreOut | None = None
    signals: list[SignalOut] = []


class AccountCreate(BaseModel):
    company_name: str
    domain: str | None = None
    industry: str | None = None
    employee_count: int | None = None
    annual_revenue: float | None = None
    territory: str | None = None
    owner_email: str | None = None
    last_contacted: datetime | None = None
    deal_stage: str | None = None
    notes: str | None = None


class RefreshRunOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    started_at: datetime
    completed_at: datetime | None
    accounts_processed: int
    signals_collected: int
    status: str
    error_message: str | None


class DashboardStats(BaseModel):
    total_accounts: int
    hot_accounts: int
    warm_accounts: int
    cold_accounts: int
    last_refresh: datetime | None
    top_signals_today: list[str]
