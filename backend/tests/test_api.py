FARM = {"name": "Oyo test farm", "latitude": 7.38, "longitude": 3.94, "hectares": 10,
        "planting_date": "2027-04-10", "soil_ph": 6.1, "soil_texture": "sandy loam", "organic_carbon_pct": 1.2}


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_farm_crud(client):
    created = client.post("/api/farms", json=FARM)
    assert created.status_code == 201
    fid = created.json()["id"]
    assert len(client.get("/api/farms").json()) == 1
    updated = client.put(f"/api/farms/{fid}", json=FARM | {"hectares": 12}).json()
    assert updated["hectares"] == 12
    assert client.delete(f"/api/farms/{fid}").status_code == 204
    assert client.get(f"/api/farms/{fid}").status_code == 404


def test_validation_rejects_bad_input(client):
    assert client.post("/api/farms", json=FARM | {"hectares": -1}).status_code == 422
    assert client.post("/api/farms", json=FARM | {"latitude": 120}).status_code == 422
    assert client.post("/api/farms", json=FARM | {"soil_texture": "mud"}).status_code == 422


def test_report_with_all_sources(client, fake_http):
    fid = client.post("/api/farms", json=FARM).json()["id"]
    r = client.get(f"/api/farms/{fid}/report").json()
    assert r["yield"]["t_ha"] > 0
    assert r["weather"]["forecast_summary"]["days"] == 16
    assert r["weather"]["recent"] == [{"date": "2026-11-01", "rain_mm": 3.0, "t_max": 31.0, "t_min": 22.0}]
    assert {s["status"] for s in r["data_sources"][:3]} == {"live"}
    # Second request comes from cache: no new network calls.
    n = len(fake_http.calls)
    client.get(f"/api/farms/{fid}/report")
    assert len(fake_http.calls) == n


def test_report_survives_forecast_outage(client, fake_http):
    fake_http.fail = {"forecast"}
    fid = client.post("/api/farms", json=FARM).json()["id"]
    r = client.get(f"/api/farms/{fid}/report").json()
    assert r["yield"]["t_ha"] > 0
    assert r["weather"]["forecast"] is None
    assert any("forecast is temporarily unavailable" in w for w in r["warnings"])


def test_report_survives_total_outage(client, fake_http):
    fake_http.fail = {"climatology", "daily", "forecast"}
    fid = client.post("/api/farms", json=FARM).json()["id"]
    resp = client.get(f"/api/farms/{fid}/report")
    assert resp.status_code == 200
    r = resp.json()
    assert r["yield"] is None and r["soil"]["rating"]
    assert any("Climate data is unavailable" in w for w in r["warnings"])


def test_advisor_endpoint(client):
    fid = client.post("/api/farms", json=FARM).json()["id"]
    a = client.post(f"/api/farms/{fid}/advisor", json={"question": "When should I plant?"}).json()
    assert "planting" in a["intents"] and "window" in a["answer"]
    assert client.post("/api/farms/999/advisor", json={"question": "hi there"}).status_code == 404


def test_contact_form(client):
    from app.database import ContactMessage, SessionLocal
    msg = {"name": "Ada", "email": "ada@example.com", "topic": "pilot",
           "message": "We run a 300 ha cooperative and want to pilot this."}
    assert client.post("/api/contact", json=msg).status_code == 201
    assert client.post("/api/contact", json=msg | {"email": "not-an-email"}).status_code == 422
    assert client.post("/api/contact", json=msg | {"message": "short"}).status_code == 422
    assert client.post("/api/contact", json=msg | {"website": "spam.example"}).status_code == 201
    with SessionLocal() as db:
        assert db.query(ContactMessage).count() == 1
