from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.models import Account


SAMPLE_ACCOUNTS = [
    ("Acme Robotics", "acmerobotics.com", "Manufacturing", 850, 45_000_000, "West", "proposal"),
    ("BrightPath Analytics", "brightpath.io", "Software", 320, 22_000_000, "East", "discovery"),
    ("CloudForge Systems", "cloudforge.com", "Technology", 1200, 95_000_000, "West", None),
    ("DataStream Health", "datastream.health", "Healthcare", 480, 38_000_000, "Central", "demo"),
    ("Elevate Financial", "elevatefin.com", "Financial Services", 2100, 180_000_000, "East", None),
    ("FusionGrid Energy", "fusiongrid.energy", "Energy", 650, 52_000_000, "West", "negotiation"),
    ("GreenLeaf Logistics", "greenleaf.io", "Logistics", 290, 15_000_000, "Central", None),
    ("Horizon Media Group", "horizonmedia.com", "Media", 780, 62_000_000, "East", "discovery"),
    ("Ironclad Security", "ironcladsec.com", "Technology", 410, 28_000_000, "West", None),
    ("JetStream Aviation", "jetstream.aero", "Transportation", 1500, 120_000_000, "Central", None),
    ("Kinetic Sports Tech", "kineticsports.com", "Software", 180, 8_000_000, "East", "proposal"),
    ("Luminary Education", "luminary.edu", "Education", 920, 35_000_000, "West", None),
    ("Meridian Pharma", "meridianpharma.com", "Healthcare", 3400, 250_000_000, "East", "demo"),
    ("NovaRetail", "novaretail.com", "Retail", 560, 41_000_000, "Central", None),
    ("Optima Consulting", "optimaconsulting.com", "Professional Services", 220, 12_000_000, "West", None),
    ("Pinnacle Insurance", "pinnacleins.com", "Financial Services", 1800, 140_000_000, "East", None),
    ("Quantum Dynamics", "quantumdyn.com", "Technology", 670, 48_000_000, "West", "discovery"),
    ("Riverstone Capital", "riverstonecap.com", "Financial Services", 95, 5_000_000, "East", None),
    ("Skyline Construction", "skylinebuild.com", "Construction", 1100, 85_000_000, "Central", None),
    ("TechVault Inc", "techvault.io", "Software", 390, 25_000_000, "West", "negotiation"),
]


def seed_sample_data(db: Session) -> None:
    if db.query(Account).count() > 0:
        return

    owner = "rep@company.com"
    now = datetime.utcnow()

    for i, (name, domain, industry, employees, revenue, territory, stage) in enumerate(SAMPLE_ACCOUNTS):
        days_ago = (i * 7) % 120
        db.add(
            Account(
                company_name=name,
                domain=domain,
                industry=industry,
                employee_count=employees,
                annual_revenue=revenue,
                territory=territory,
                owner_email=owner,
                last_contacted=now - timedelta(days=days_ago),
                deal_stage=stage,
            )
        )
    db.commit()
