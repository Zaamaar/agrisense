"""External data providers. Every fetch returns a SourceResult so the report can say
exactly where each number came from and whether it is live, cached, stale or missing."""
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta, timezone
from typing import Any, Callable

import httpx
from sqlalchemy.orm import Session

from .. import config
from .cache import get_cached, set_cached

MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
FILL = -999.0


@dataclass
class SourceResult:
    name: str
    status: str  # live | cached | stale | unavailable | disabled
    data: Any = None
    fetched_at: datetime | None = None
    error: str | None = None
    licence: str = ""
    url: str = ""
    meta: dict = field(default_factory=dict)

    @property
    def ok(self) -> bool:
        return self.data is not None

    def describe(self) -> dict:
        return {
            "name": self.name,
            "status": self.status,
            "fetched_at": self.fetched_at.isoformat() if self.fetched_at else None,
            "error": self.error,
            "licence": self.licence,
            "url": self.url,
            **self.meta,
        }


HttpGet = Callable[[str, dict], dict]


def default_http_get(url: str, params: dict) -> dict:
    with httpx.Client(timeout=config.HTTP_TIMEOUT_SECONDS) as client:
        resp = client.get(url, params=params)
        body = resp.json()
        if resp.status_code >= 400 or (isinstance(body, dict) and body.get("error")):
            reason = body.get("reason") if isinstance(body, dict) else None
            raise RuntimeError(reason or f"HTTP {resp.status_code}")
        return body


def _fetch(db: Session, key: str, ttl: timedelta, fetch: Callable[[], Any], result: SourceResult) -> SourceResult:
    cached = get_cached(db, key, ttl)
    if cached:
        result.data, result.fetched_at = cached
        result.status = "cached"
        return result
    try:
        data = fetch()
        result.fetched_at = set_cached(db, key, data)
        result.data, result.status = data, "live"
    except Exception as exc:  # network errors, rate limits, malformed responses
        result.error = str(exc)[:300]
        stale = get_cached(db, key, None)
        if stale:
            result.data, result.fetched_at = stale
            result.status = "stale"
        else:
            result.status = "unavailable"
    return result


def _coord_key(lat: float, lon: float) -> str:
    return f"{round(lat, 2)},{round(lon, 2)}"


def nasa_power_climatology(db: Session, lat: float, lon: float, http_get: HttpGet | None = None) -> SourceResult:
    """Long-term monthly climate normals (2001+), MERRA-2 based. Rain in mm/day, temps in °C."""
    http_get = http_get or default_http_get
    url = f"{config.NASA_POWER_BASE_URL}/climatology/point"
    params = {"parameters": "PRECTOTCORR,T2M,T2M_MAX,T2M_MIN", "community": "AG",
              "latitude": round(lat, 3), "longitude": round(lon, 3), "format": "JSON"}

    def fetch():
        body = http_get(url, params)
        p = body["properties"]["parameter"]
        out = {}
        for key, name in [("PRECTOTCORR", "rain_mm_day"), ("T2M", "t_mean"), ("T2M_MAX", "t_max"), ("T2M_MIN", "t_min")]:
            values = [p[key][m] for m in MONTHS]
            if any(v is None or v == FILL for v in values):
                raise ValueError(f"NASA POWER returned missing values for {key}")
            out[name] = values
        out["period"] = body.get("header", {}).get("range", "")
        return out

    result = SourceResult(name="NASA POWER climatology", status="unavailable",
                          licence="NASA open data. Free, with no limit on commercial use; attribution requested",
                          url="https://power.larc.nasa.gov/")
    return _fetch(db, f"power-clim:{_coord_key(lat, lon)}", timedelta(days=30), fetch, result)


def nasa_power_recent(db: Session, lat: float, lon: float, today: date | None = None,
                      http_get: HttpGet | None = None) -> SourceResult:
    """Observed daily rainfall/temperature for the last 30 days (data lags ~5 days)."""
    http_get = http_get or default_http_get
    today = today or date.today()
    start, end = today - timedelta(days=30), today - timedelta(days=1)
    url = f"{config.NASA_POWER_BASE_URL}/daily/point"
    params = {"parameters": "PRECTOTCORR,T2M_MAX,T2M_MIN", "community": "AG",
              "latitude": round(lat, 3), "longitude": round(lon, 3),
              "start": start.strftime("%Y%m%d"), "end": end.strftime("%Y%m%d"), "format": "JSON"}

    def fetch():
        p = http_get(url, params)["properties"]["parameter"]
        days = []
        for day, rain in sorted(p["PRECTOTCORR"].items()):
            if rain == FILL:
                continue
            tmax, tmin = p["T2M_MAX"].get(day, FILL), p["T2M_MIN"].get(day, FILL)
            days.append({"date": f"{day[:4]}-{day[4:6]}-{day[6:]}", "rain_mm": rain,
                         "t_max": None if tmax == FILL else tmax, "t_min": None if tmin == FILL else tmin})
        return days

    result = SourceResult(name="NASA POWER daily observations", status="unavailable",
                          licence="NASA open data. Free, with no limit on commercial use; attribution requested",
                          url="https://power.larc.nasa.gov/")
    return _fetch(db, f"power-daily:{_coord_key(lat, lon)}:{end.isoformat()}", timedelta(hours=12), fetch, result)


def open_meteo_forecast(db: Session, lat: float, lon: float, http_get: HttpGet | None = None) -> SourceResult:
    """16-day daily forecast. Optional: the platform works without it."""
    http_get = http_get or default_http_get
    result = SourceResult(name="Open-Meteo 16-day forecast", status="disabled",
                          licence="CC BY 4.0 data. The free API is for non-commercial use; commercial use needs a paid key",
                          url="https://open-meteo.com/")
    if not config.OPEN_METEO_ENABLED:
        return result
    url = f"{config.OPEN_METEO_BASE_URL}/forecast"
    params = {"latitude": round(lat, 3), "longitude": round(lon, 3), "forecast_days": 16, "timezone": "auto",
              "daily": "precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min"}
    if config.OPEN_METEO_API_KEY:
        params["apikey"] = config.OPEN_METEO_API_KEY

    def fetch():
        d = http_get(url, params)["daily"]
        return [{"date": t, "rain_mm": r or 0.0, "rain_prob": pp, "t_max": tx, "t_min": tn}
                for t, r, pp, tx, tn in zip(d["time"], d["precipitation_sum"], d["precipitation_probability_max"],
                                            d["temperature_2m_max"], d["temperature_2m_min"])]

    return _fetch(db, f"om-forecast:{_coord_key(lat, lon)}:{datetime.now(timezone.utc).date()}",
                  timedelta(hours=3), fetch, result)
