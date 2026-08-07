# AccountPulse

**Nightly account prioritization for sales reps** — tells you exactly which accounts in your book of business are most likely to buy, updated daily with buying signals from across the web.

![AccountPulse](https://img.shields.io/badge/status-MVP-blue)

## What it does

AccountPulse ingests your book of business and scores every account on **propensity to buy** using signals like:

| Signal | Source (integration-ready) | Weight |
|--------|---------------------------|--------|
| **Funding rounds** | Crunchbase, PitchBook | 25% |
| **Leadership hires** | LinkedIn Sales Navigator | 22% |
| **Web intent** | Bombora, 6sense, G2 | 20% |
| **Company news** | Google News, RSS feeds | 12% |
| **CRM engagement** | Salesforce, HubSpot | 8% |
| **Firmographic fit** | Your ICP criteria | 15% |

Every night at 2:00 AM UTC, the system:
1. Pulls fresh signals for every account in your book
2. Scores and ranks accounts by buying propensity
3. Delivers a prioritized call list for the next day

## Quick start

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** — sample data is seeded automatically.

### Docker

```bash
docker compose up
```

## Usage

1. **View priorities** — See your book ranked by propensity score (Hot / Warm / Cold)
2. **Run signal refresh** — Click "Run Signal Refresh" to simulate the nightly job on demand
3. **Drill into accounts** — Click any account to see score breakdown and individual buying signals
4. **Import your book** — Upload a CSV with your accounts (see `sample_book.csv`)

### CSV format

```csv
company_name,domain,industry,employee_count,annual_revenue,territory,deal_stage
Acme Corp,acme.com,Software,500,25000000,proposal
```

## Architecture

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  React UI   │────▶│  FastAPI Backend │────▶│  SQLite DB      │
│  Dashboard  │     │  REST API        │     │  Accounts/Scores│
└─────────────┘     └────────┬─────────┘     └─────────────────┘
                             │
                    ┌────────▼─────────┐
                    │ Signal Providers  │
                    │ (pluggable)       │
                    ├──────────────────┤
                    │ • Funding         │
                    │ • News            │
                    │ • Job Changes     │
                    │ • Web Intent      │
                    │ • CRM Engagement  │
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │ Scoring Engine    │
                    │ + Nightly Cron    │
                    └──────────────────┘
```

## API endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Summary stats |
| GET | `/api/accounts` | Prioritized account list |
| GET | `/api/accounts/{id}` | Account detail + signals |
| POST | `/api/accounts/import` | CSV upload |
| POST | `/api/refresh` | Trigger signal refresh |
| GET | `/api/refresh/history` | Past refresh runs |

## Connecting real data sources

Signal providers live in `backend/app/signals/providers.py`. Each implements the `SignalProvider` interface:

```python
class SignalProvider(ABC):
    async def fetch_signals(self, account: Account) -> list[SignalData]:
        ...
```

Replace the demo providers with real API calls:

- **Funding**: [Crunchbase API](https://data.crunchbase.com/)
- **News**: Google News RSS, NewsAPI
- **Job changes**: LinkedIn Sales Navigator API, People Data Labs
- **Web intent**: Bombora, 6sense, TrustRadius
- **CRM**: Salesforce REST API, HubSpot

## Configuration

Environment variables (`.env`):

```
DATABASE_URL=sqlite:///./accountpulse.db
NIGHTLY_REFRESH_HOUR=2
NIGHTLY_REFRESH_MINUTE=0
SIGNAL_LOOKBACK_DAYS=30
```
