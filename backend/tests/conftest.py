import os
import tempfile

import pytest

_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
os.environ["AGRISENSE_DATABASE_URL"] = f"sqlite:///{_db.name}"

# Real NASA POWER climatology for Ibadan (7.4N, 3.9E), 2001–2025, used as a fixture.
IBADAN_RAIN = [0.74, 0.92, 2.13, 4.2, 5.79, 8.05, 7.42, 6.09, 10.32, 6.79, 1.79, 0.61]
IBADAN_T = [24.36, 25.96, 26.44, 26.3, 25.88, 25.05, 24.41, 24.14, 24.69, 25.21, 25.49, 24.71]

MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]


@pytest.fixture
def climatology():
    return {"rain_mm_day": IBADAN_RAIN, "t_mean": IBADAN_T,
            "t_max": [t + 6 for t in IBADAN_T], "t_min": [t - 5 for t in IBADAN_T], "period": "test"}


def power_climatology_body():
    def series(vals):
        return dict(zip(MONTHS, vals)) | {"ANN": sum(vals) / 12}
    return {"header": {"range": "2001-2025"}, "properties": {"parameter": {
        "PRECTOTCORR": series(IBADAN_RAIN), "T2M": series(IBADAN_T),
        "T2M_MAX": series([t + 6 for t in IBADAN_T]), "T2M_MIN": series([t - 5 for t in IBADAN_T])}}}


@pytest.fixture
def fake_http(monkeypatch):
    """Replace all outbound HTTP with deterministic fixtures. Set fake_http.fail to simulate outages."""
    from app.services import data_sources as ds

    class Fake:
        fail = set()
        calls = []

        def __call__(self, url, params):
            self.calls.append(url)
            for frag in self.fail:
                if frag in url:
                    raise RuntimeError("Daily API request limit exceeded")
            if "climatology" in url:
                return power_climatology_body()
            if "daily/point" in url:
                return {"properties": {"parameter": {
                    "PRECTOTCORR": {"20261101": 3.0, "20261102": -999.0},
                    "T2M_MAX": {"20261101": 31.0, "20261102": -999.0},
                    "T2M_MIN": {"20261101": 22.0, "20261102": -999.0}}}}
            if "forecast" in url:
                days = [f"2027-04-{d:02d}" for d in range(1, 17)]
                rain = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 30, 5, 0, 60, 2]
                return {"daily": {"time": days, "precipitation_sum": rain,
                                  "precipitation_probability_max": [50] * 16,
                                  "temperature_2m_max": [33] * 15 + [36], "temperature_2m_min": [22] * 16}}
            raise AssertionError(url)

    fake = Fake()
    monkeypatch.setattr(ds, "default_http_get", fake)
    return fake


@pytest.fixture
def client(fake_http):
    from fastapi.testclient import TestClient

    from app.database import ApiCache, ContactMessage, Farm, SessionLocal
    from app.main import app
    with TestClient(app) as c:
        with SessionLocal() as db:
            db.query(ApiCache).delete()
            db.query(Farm).delete()
            db.query(ContactMessage).delete()
            db.commit()
        yield c
