import importlib


def test_api_works_when_proxy_strips_prefix(client):
    assert client.get("/health").json() == {"status": "ok"}
    assert client.get("/api/health").json() == {"status": "ok"}
    assert client.get("/farms").status_code == 200


def test_status_reports_database_kind(client):
    assert client.get("/api/status").json()["database"] in {"persistent", "ephemeral"}


def test_database_url_normalisation(monkeypatch):
    from app import config
    try:
        for name in ("AGRISENSE_DATABASE_URL", "DATABASE_URL", "POSTGRES_URL", "VERCEL"):
            monkeypatch.delenv(name, raising=False)
        monkeypatch.setenv("DATABASE_URL", "postgres://u:p@host/db?sslmode=require")
        assert importlib.reload(config).DATABASE_URL == "postgresql+psycopg://u:p@host/db?sslmode=require"

        monkeypatch.delenv("DATABASE_URL")
        monkeypatch.setenv("POSTGRES_URL", "postgresql://u:p@host/db")
        assert importlib.reload(config).DATABASE_URL == "postgresql+psycopg://u:p@host/db"

        monkeypatch.delenv("POSTGRES_URL")
        monkeypatch.setenv("VERCEL", "1")
        c = importlib.reload(config)
        assert c.DATABASE_URL == "sqlite:////tmp/agrisense.db" and c.DATABASE_IS_EPHEMERAL
    finally:
        monkeypatch.undo()
        importlib.reload(config)
