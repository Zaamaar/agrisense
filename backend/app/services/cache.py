import json
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from ..database import ApiCache


def _aware(dt: datetime) -> datetime:
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def get_cached(db: Session, key: str, max_age: timedelta | None):
    """Return (payload, fetched_at) or None. max_age=None accepts any age (stale fallback)."""
    row = db.get(ApiCache, key)
    if row is None:
        return None
    fetched_at = _aware(row.fetched_at)
    if max_age is not None and datetime.now(timezone.utc) - fetched_at > max_age:
        return None
    return json.loads(row.payload), fetched_at


def set_cached(db: Session, key: str, payload) -> datetime:
    now = datetime.now(timezone.utc)
    row = db.get(ApiCache, key)
    if row is None:
        db.add(ApiCache(key=key, payload=json.dumps(payload), fetched_at=now))
    else:
        row.payload = json.dumps(payload)
        row.fetched_at = now
    db.commit()
    return now
