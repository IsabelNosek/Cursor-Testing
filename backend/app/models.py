import enum
from datetime import datetime

from sqlalchemy import (
    JSON,
    Column,
    DateTime,
    Enum,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.database import Base


class SignalType(str, enum.Enum):
    FUNDING = "funding"
    NEWS = "news"
    JOB_CHANGE = "job_change"
    WEB_INTENT = "web_intent"
    EXPANSION = "expansion"
    TECH_STACK = "tech_stack"
    ENGAGEMENT = "engagement"


class Account(Base):
    __tablename__ = "accounts"

    id = Column(Integer, primary_key=True, index=True)
    company_name = Column(String(255), nullable=False, index=True)
    domain = Column(String(255), nullable=True, index=True)
    industry = Column(String(128), nullable=True)
    employee_count = Column(Integer, nullable=True)
    annual_revenue = Column(Float, nullable=True)
    territory = Column(String(128), nullable=True)
    owner_email = Column(String(255), nullable=True, index=True)
    last_contacted = Column(DateTime, nullable=True)
    deal_stage = Column(String(64), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    signals = relationship("Signal", back_populates="account", cascade="all, delete-orphan")
    scores = relationship("AccountScore", back_populates="account", cascade="all, delete-orphan")


class Signal(Base):
    __tablename__ = "signals"

    id = Column(Integer, primary_key=True, index=True)
    account_id = Column(Integer, ForeignKey("accounts.id"), nullable=False, index=True)
    signal_type = Column(Enum(SignalType), nullable=False, index=True)
    title = Column(String(512), nullable=False)
    description = Column(Text, nullable=True)
    source = Column(String(128), nullable=True)
    source_url = Column(String(1024), nullable=True)
    strength = Column(Float, default=0.5)
    detected_at = Column(DateTime, default=datetime.utcnow, index=True)
    metadata_json = Column(JSON, nullable=True)

    account = relationship("Account", back_populates="signals")


class AccountScore(Base):
    __tablename__ = "account_scores"

    id = Column(Integer, primary_key=True, index=True)
    account_id = Column(Integer, ForeignKey("accounts.id"), nullable=False, index=True)
    propensity_score = Column(Float, nullable=False, index=True)
    rank = Column(Integer, nullable=True, index=True)
    funding_score = Column(Float, default=0.0)
    news_score = Column(Float, default=0.0)
    job_change_score = Column(Float, default=0.0)
    web_intent_score = Column(Float, default=0.0)
    engagement_score = Column(Float, default=0.0)
    firmographic_score = Column(Float, default=0.0)
    reasoning = Column(Text, nullable=True)
    scored_at = Column(DateTime, default=datetime.utcnow, index=True)

    account = relationship("Account", back_populates="scores")


class RefreshRun(Base):
    __tablename__ = "refresh_runs"

    id = Column(Integer, primary_key=True, index=True)
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    accounts_processed = Column(Integer, default=0)
    signals_collected = Column(Integer, default=0)
    status = Column(String(32), default="running")
    error_message = Column(Text, nullable=True)
