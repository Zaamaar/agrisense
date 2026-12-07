from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

SoilTexture = Literal[
    "sand", "loamy sand", "sandy loam", "loam", "silt loam", "silt",
    "sandy clay loam", "clay loam", "silty clay loam", "sandy clay", "silty clay", "clay",
]
MaturityClass = Literal["early", "medium", "late"]


class FarmBase(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    owner_name: str | None = Field(default=None, max_length=120)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    hectares: float = Field(gt=0, le=100_000)
    crop: Literal["maize"] = "maize"
    maturity_class: MaturityClass = "medium"
    planting_date: date
    irrigated: bool = False
    soil_ph: float | None = Field(default=None, ge=3.0, le=10.0)
    soil_texture: SoilTexture | None = None
    organic_carbon_pct: float | None = Field(default=None, ge=0, le=20)
    nitrogen_kg_ha: float | None = Field(default=None, ge=0, le=400)
    notes: str | None = Field(default=None, max_length=2000)


class FarmCreate(FarmBase):
    pass


class FarmOut(FarmBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
    updated_at: datetime


class AdvisorQuestion(BaseModel):
    question: str = Field(min_length=2, max_length=1000)


class ContactCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=3, max_length=200, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    organisation: str | None = Field(default=None, max_length=160)
    topic: Literal["demo", "pilot", "partnership", "support", "other"] = "other"
    message: str = Field(min_length=10, max_length=5000)
    # Honeypot: real users never fill this hidden field.
    website: str | None = Field(default=None, max_length=200)
