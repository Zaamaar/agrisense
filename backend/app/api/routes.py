from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import ContactMessage, Farm, get_db
from ..intelligence import advisor
from ..intelligence.crops import CROPS
from ..intelligence.engine import build_report
from ..schemas import AdvisorQuestion, ContactCreate, FarmCreate, FarmOut
from ..services import data_sources as ds

router = APIRouter(prefix="/api")


@router.get("/health")
def health():
    return {"status": "ok"}


@router.get("/crops")
def crops():
    return [{"id": c["id"], "name": c["name"], "maturity_classes": list(c["maturity_days"])} for c in CROPS.values()]


@router.get("/farms", response_model=list[FarmOut])
def list_farms(db: Session = Depends(get_db)):
    return db.scalars(select(Farm).order_by(Farm.created_at.desc())).all()


@router.post("/farms", response_model=FarmOut, status_code=201)
def create_farm(body: FarmCreate, db: Session = Depends(get_db)):
    farm = Farm(**body.model_dump())
    db.add(farm)
    db.commit()
    db.refresh(farm)
    return farm


def _get_farm(db: Session, farm_id: int) -> Farm:
    farm = db.get(Farm, farm_id)
    if farm is None:
        raise HTTPException(status_code=404, detail="Farm not found")
    return farm


@router.get("/farms/{farm_id}", response_model=FarmOut)
def get_farm(farm_id: int, db: Session = Depends(get_db)):
    return _get_farm(db, farm_id)


@router.put("/farms/{farm_id}", response_model=FarmOut)
def update_farm(farm_id: int, body: FarmCreate, db: Session = Depends(get_db)):
    farm = _get_farm(db, farm_id)
    for key, value in body.model_dump().items():
        setattr(farm, key, value)
    db.commit()
    db.refresh(farm)
    return farm


@router.delete("/farms/{farm_id}", status_code=204)
def delete_farm(farm_id: int, db: Session = Depends(get_db)):
    db.delete(_get_farm(db, farm_id))
    db.commit()


def _report(db: Session, farm: Farm) -> dict:
    clim = ds.nasa_power_climatology(db, farm.latitude, farm.longitude)
    recent = ds.nasa_power_recent(db, farm.latitude, farm.longitude)
    forecast = ds.open_meteo_forecast(db, farm.latitude, farm.longitude)
    report = build_report(farm, clim.data, forecast.data, recent.data)
    report["data_sources"] = [clim.describe(), recent.describe(), forecast.describe(),
                              {"name": "Soil inputs", "status": report["soil"]["data_quality"],
                               "licence": "Provided by farmer (SoilGrids API currently paused)", "url": ""}]
    report["warnings"] = []
    if not clim.ok:
        report["warnings"].append("Climate data is unavailable right now, so planting windows and yield could not be "
                                  "calculated. Please try again shortly.")
    if not forecast.ok and forecast.status != "disabled":
        report["warnings"].append("The 16-day forecast is temporarily unavailable; advice uses long-term climate data.")
    for src in (clim, recent, forecast):
        if src.status == "stale":
            report["warnings"].append(f"{src.name}: showing the last saved data because the live service failed.")
    return report


@router.get("/farms/{farm_id}/report")
def farm_report(farm_id: int, db: Session = Depends(get_db)):
    return _report(db, _get_farm(db, farm_id))


@router.post("/farms/{farm_id}/advisor")
def ask_advisor(farm_id: int, body: AdvisorQuestion, db: Session = Depends(get_db)):
    farm = _get_farm(db, farm_id)
    return advisor.answer(body.question, farm, _report(db, farm))


@router.post("/contact", status_code=201)
def contact(body: ContactCreate, db: Session = Depends(get_db)):
    if not body.website:  # silently drop bot submissions
        data = body.model_dump(exclude={"website"})
        db.add(ContactMessage(**data))
        db.commit()
    return {"status": "received"}
