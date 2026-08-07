from abc import ABC, abstractmethod
from dataclasses import dataclass
from datetime import datetime
from typing import Any

from app.models import Account, SignalType


@dataclass
class SignalData:
    signal_type: SignalType
    title: str
    description: str
    source: str
    strength: float
    source_url: str | None = None
    detected_at: datetime | None = None
    metadata: dict[str, Any] | None = None


class SignalProvider(ABC):
    """Base class for external signal integrations."""

    name: str

    @abstractmethod
    async def fetch_signals(self, account: Account) -> list[SignalData]:
        """Fetch buying signals for a single account."""
