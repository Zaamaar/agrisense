from datetime import date, datetime, timezone

from sqlalchemy import (Boolean, Date, DateTime, Float, Integer, String, Text,
                        create_engine)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker

from .config import DATABASE_URL

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
# pool_pre_ping drops connections a serverless Postgres has closed while the function was idle.
engine = create_engine(DATABASE_URL, connect_args=connect_args, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    pass


class Farm(Base):
    __tablename__ = "farms"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    owner_name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    latitude: Mapped[float] = mapped_column(Float)
    longitude: Mapped[float] = mapped_column(Float)
    hectares: Mapped[float] = mapped_column(Float)
    crop: Mapped[str] = mapped_column(String(40), default="maize")
    maturity_class: Mapped[str] = mapped_column(String(20), default="medium")
    planting_date: Mapped[date] = mapped_column(Date)
    irrigated: Mapped[bool] = mapped_column(Boolean, default=False)
    soil_ph: Mapped[float | None] = mapped_column(Float, nullable=True)
    soil_texture: Mapped[str | None] = mapped_column(String(40), nullable=True)
    organic_carbon_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    nitrogen_kg_ha: Mapped[float | None] = mapped_column(Float, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class ContactMessage(Base):
    """Messages from the public contact form."""
    __tablename__ = "contact_messages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(200))
    organisation: Mapped[str | None] = mapped_column(String(160), nullable=True)
    topic: Mapped[str] = mapped_column(String(40))
    message: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class ApiCache(Base):
    """Cached responses from external data providers, so we respect rate limits and survive outages."""
    __tablename__ = "api_cache"

    key: Mapped[str] = mapped_column(String(300), primary_key=True)
    payload: Mapped[str] = mapped_column(Text)
    fetched_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


_initialised = False


def init_db() -> None:
    global _initialised
    if not _initialised:
        Base.metadata.create_all(engine)  # idempotent: creates missing tables only
        _initialised = True


def get_db():
    # Also initialised here because some serverless runtimes skip the app's startup event.
    init_db()
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
