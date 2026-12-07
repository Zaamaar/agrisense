from datetime import date
from types import SimpleNamespace

from app.intelligence import advisor, climate
from app.intelligence.engine import build_report
from app.intelligence.soil import assess_soil


def farm(**kw):
    base = dict(id=1, crop="maize", maturity_class="medium", planting_date=date(2027, 4, 10), hectares=20,
                irrigated=False, soil_ph=6.2, soil_texture="loam", organic_carbon_pct=1.6, nitrogen_kg_ha=120)
    return SimpleNamespace(**(base | kw))


def test_soil_optimal_vs_poor():
    good = assess_soil(6.3, "loam", 1.8)
    poor = assess_soil(4.6, "sand", 0.3)
    assert good["factor"] == 1.0 and good["rating"] == "Highly suitable"
    assert poor["factor"] < 0.5 and poor["droughty"]
    assert good["assumed_fields"] == []


def test_soil_defaults_are_flagged():
    s = assess_soil(None, None, None)
    assert s["data_quality"] == "assumed" and len(s["assumed_fields"]) == 3


def test_water_factor_shape():
    assert climate.water_factor(600, 550, False) == 1.0
    assert climate.water_factor(220, 550, False) == 0.2
    assert 0.2 < climate.water_factor(400, 550, False) < 1.0
    assert climate.water_factor(1500, 550, True) < 1.0  # waterlogging on clay


def test_nitrogen_diminishing_returns():
    assert climate.nitrogen_factor(0) == 0.45
    assert climate.nitrogen_factor(60) < climate.nitrogen_factor(120) <= 1.0


def test_planting_window_matches_southwest_nigeria_rainy_season(climatology):
    r = build_report(farm(), climatology, None, None, today=date(2027, 1, 1))
    rec = {row["label"] for row in r["planting"]["calendar"] if row["recommended"]}
    assert {"Apr", "May"} <= rec
    assert not rec & {"Nov", "Dec", "Jan"}
    assert r["planting"]["planned_month_recommended"] is True


def test_dry_season_planting_is_penalised(climatology):
    wet = build_report(farm(), climatology, None, None, today=date(2027, 1, 1))
    dry = build_report(farm(planting_date=date(2027, 11, 15)), climatology, None, None, today=date(2027, 1, 1))
    assert dry["yield"]["t_ha"] < wet["yield"]["t_ha"] * 0.5
    assert {"water-deficit", "timing"} <= {r["id"] for r in dry["risks"]}


def test_irrigation_removes_water_limit(climatology):
    dry = build_report(farm(planting_date=date(2027, 11, 15), irrigated=True), climatology, None, None,
                       today=date(2027, 1, 1))
    assert dry["yield"]["t_ha"] > 3.0


def test_yield_range_and_bounds(climatology):
    y = build_report(farm(), climatology, None, None, today=date(2027, 1, 1))["yield"]
    assert y["low_t_ha"] < y["t_ha"] <= y["high_t_ha"] <= y["potential_t_ha"]
    assert y["production_t"] == round(y["t_ha"] * 20, 1)


def test_missing_inputs_lower_confidence(climatology):
    y = build_report(farm(soil_ph=None, soil_texture=None, organic_carbon_pct=None, nitrogen_kg_ha=None),
                     climatology, None, None, today=date(2027, 1, 1))["yield"]
    assert y["confidence"] == "low" and len(y["assumed_inputs"]) == 4


def test_report_without_climate_data_still_works():
    r = build_report(farm(), None, None, None, today=date(2027, 1, 1))
    assert r["yield"] is None and r["planting"]["calendar"] is None
    assert r["soil"]["rating"] and r["risks"]


def test_forecast_risks(climatology):
    fc = [{"date": f"d{i}", "rain_mm": r, "t_max": 36 if i == 3 else 32, "t_min": 22, "rain_prob": 50}
          for i, r in enumerate([0] * 10 + [70, 5, 5, 5, 5, 5])]
    r = build_report(farm(planting_date=date(2027, 4, 5)), climatology, fc, None, today=date(2027, 4, 1))
    ids = {x["id"] for x in r["risks"]}
    assert {"dry-spell", "heavy-rain", "heat-forecast"} <= ids


def test_crop_stage_progression(climatology):
    r = build_report(farm(planting_date=date(2027, 4, 1)), climatology, None, None, today=date(2027, 5, 1))
    assert r["status"]["stage"] == "Vegetative growth"
    r = build_report(farm(planting_date=date(2027, 4, 1)), climatology, None, None, today=date(2027, 8, 1))
    assert r["status"]["stage"].startswith("Mature")


def test_advisor_uses_farm_data(climatology):
    f = farm()
    r = build_report(f, climatology, None, None, today=date(2027, 1, 1))
    a = advisor.answer("What yield should I expect?", f, r)
    assert "yield" in a["intents"] and str(r["yield"]["t_ha"]) in a["answer"]
    a = advisor.answer("hello", f, r)
    assert a["intents"] == ["summary"] and "ask me" in a["answer"]
