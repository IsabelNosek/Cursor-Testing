import logging
from contextlib import asynccontextmanager

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import router
from app.config import settings
from app.database import Base, SessionLocal, engine
from app.scoring import run_nightly_refresh
from app.seed import seed_sample_data

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


async def nightly_job():
    logger.info("Starting nightly account prioritization refresh...")
    db = SessionLocal()
    try:
        run = await run_nightly_refresh(db)
        logger.info(
            "Nightly refresh complete: %d accounts, %d signals",
            run.accounts_processed,
            run.signals_collected,
        )
    except Exception:
        logger.exception("Nightly refresh failed")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_sample_data(db)
    finally:
        db.close()

    scheduler.add_job(
        nightly_job,
        "cron",
        hour=settings.nightly_refresh_hour,
        minute=settings.nightly_refresh_minute,
        id="nightly_refresh",
        replace_existing=True,
    )
    scheduler.start()
    logger.info(
        "Scheduler started — nightly refresh at %02d:%02d UTC",
        settings.nightly_refresh_hour,
        settings.nightly_refresh_minute,
    )
    yield
    scheduler.shutdown()


app = FastAPI(
    title="AccountPulse",
    description="Nightly account prioritization for sales reps based on buying signals",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok", "service": "AccountPulse"}
