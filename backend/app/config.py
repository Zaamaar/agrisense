"""Runtime configuration, read from environment variables (all optional)."""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

ON_VERCEL = bool(os.getenv("VERCEL"))


def _database_url() -> str:
    """Pick the database. Hosted Postgres (e.g. Neon via the Vercel Marketplace) sets DATABASE_URL or
    POSTGRES_URL. Serverless file systems are read-only apart from /tmp, which is wiped often, so SQLite
    is only a local-development (or last-resort) option."""
    url = (os.getenv("AGRISENSE_DATABASE_URL") or os.getenv("DATABASE_URL") or os.getenv("POSTGRES_URL") or "").strip()
    if not url:
        return "sqlite:////tmp/agrisense.db" if ON_VERCEL else f"sqlite:///{BASE_DIR / 'agrisense.db'}"
    # SQLAlchemy needs the driver named explicitly; we ship psycopg 3.
    for prefix in ("postgres://", "postgresql://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url[len(prefix):]
    return url


DATABASE_URL = _database_url()
DATABASE_IS_EPHEMERAL = ON_VERCEL and DATABASE_URL.startswith("sqlite")

# NASA POWER: free, no key, no commercial-use restriction. Primary climate source.
NASA_POWER_BASE_URL = os.getenv("NASA_POWER_BASE_URL", "https://power.larc.nasa.gov/api/temporal")

# Open-Meteo: optional 16-day forecast. The free endpoint is for non-commercial use only;
# for commercial use point OPEN_METEO_BASE_URL at the customer endpoint and set a key.
OPEN_METEO_ENABLED = os.getenv("OPEN_METEO_ENABLED", "true").lower() == "true"
OPEN_METEO_BASE_URL = os.getenv("OPEN_METEO_BASE_URL", "https://api.open-meteo.com/v1")
OPEN_METEO_API_KEY = os.getenv("OPEN_METEO_API_KEY", "")

HTTP_TIMEOUT_SECONDS = float(os.getenv("AGRISENSE_HTTP_TIMEOUT", "15"))

CORS_ORIGINS = [o.strip() for o in os.getenv(
    "AGRISENSE_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if o.strip()]
