"""Entrypoint for serverless hosts (e.g. Vercel) that look for a top-level module exposing `app`."""
from app.main import app  # noqa: F401
