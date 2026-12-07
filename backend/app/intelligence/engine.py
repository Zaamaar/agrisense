"""Builds the farm intelligence report from farm data plus retrieved environmental data.
Pure functions: no network or database access, so everything here is unit-testable."""
from datetime import date, timedelta

from . import climate as cl
from .crops import CROPS, crop_stage
from .soil import assess_soil

MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def _climate_factors(crop: dict, maturity: str, climatology: dict, planting: date, soil: dict, irrigated: bool) -> dict:
    days = crop["maturity_days"][maturity]
    season = cl.season_climate(climatology, planting, days, crop["flowering_fraction"])
    need = crop["season_water_need_mm"][maturity]
    if irrigated:
        f_water = f_est = 1.0
    else:
        f_water = cl.water_factor(season["season_rain_mm"], need, soil["poorly_drained"])
        f_est = cl.establishment_factor(season["establishment_rain_mm"], crop["establishment_rain_mm"])
        if soil["droughty"] and f_water < 1:
            f_water = round(f_water * 0.95, 3)
    return {
        **season,
        "water_need_mm": need,
        "water_factor": f_water,
        "establishment_factor": f_est,
        "temperature_factor": cl.temperature_factor(season["mean_temp_c"], crop["temp_optimal_c"]),
        "heat_factor": cl.heat_factor(season["flowering_tmax_c"], crop["heat_stress_tmax_c"]),
    }


def planting_calendar(crop: dict, maturity: str, climatology: dict, soil: dict, irrigated: bool, year: int) -> list[dict]:
    """Relative climate-limited yield for planting on the 15th of each month."""
    rows = []
    for m in range(1, 13):
        f = _climate_factors(crop, maturity, climatology, date(year, m, 15), soil, irrigated)
        score = f["water_factor"] * f["establishment_factor"] * f["temperature_factor"] * f["heat_factor"]
        rows.append({"month": m, "label": MONTH_NAMES[m - 1], "score": round(score, 3),
                     "season_rain_mm": f["season_rain_mm"], "rain_mm_day": climatology["rain_mm_day"][m - 1]})
    best = max(r["score"] for r in rows)
    for r in rows:
        r["recommended"] = best > 0.5 and r["score"] >= 0.9 * best
    return rows


def _windows(calendar: list[dict]) -> list[str]:
    """Group recommended months into human-readable windows, wrapping across the year end."""
    flags = [r["recommended"] for r in calendar]
    if all(flags):
        return ["Year-round"]
    start = next(i for i in range(12) if not flags[i])
    groups, cur = [], []
    for k in range(1, 13):
        i = (start + k) % 12
        if flags[i]:
            cur.append(i)
        elif cur:
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    return [MONTH_NAMES[g[0]] if len(g) == 1 else f"mid-{MONTH_NAMES[g[0]]} to mid-{MONTH_NAMES[g[-1]]}" for g in groups]


def analyse_forecast(forecast: list[dict] | None) -> dict | None:
    if not forecast:
        return None
    total = sum(d["rain_mm"] for d in forecast)
    first7 = sum(d["rain_mm"] for d in forecast[:7])
    longest, run = 0, 0
    for d in forecast:
        run = run + 1 if d["rain_mm"] < 1 else 0
        longest = max(longest, run)
    tmaxes = [d["t_max"] for d in forecast if d["t_max"] is not None]
    return {
        "days": len(forecast),
        "total_rain_mm": round(total, 1),
        "rain_next_7_days_mm": round(first7, 1),
        "longest_dry_run_days": longest,
        "max_daily_rain_mm": round(max(d["rain_mm"] for d in forecast), 1),
        "max_temp_c": round(max(tmaxes), 1) if tmaxes else None,
        "rainy_days": sum(1 for d in forecast if d["rain_mm"] >= 1),
    }


def build_report(farm, climatology: dict | None, forecast: list[dict] | None,
                 recent: list[dict] | None, today: date | None = None) -> dict:
    today = today or date.today()
    crop = CROPS[farm.crop]
    maturity = farm.maturity_class
    days_to_maturity = crop["maturity_days"][maturity]
    soil = assess_soil(farm.soil_ph, farm.soil_texture, farm.organic_carbon_pct)

    days_since = (today - farm.planting_date).days
    fraction = days_since / days_to_maturity
    harvest = farm.planting_date + timedelta(days=days_to_maturity)
    status = {
        "days_since_planting": days_since,
        "stage": crop_stage(fraction),
        "progress_pct": max(0, min(100, round(fraction * 100))),
        "expected_harvest": harvest.isoformat(),
        "days_to_maturity": days_to_maturity,
    }

    n_given = farm.nitrogen_kg_ha is not None
    n = farm.nitrogen_kg_ha if n_given else crop["recommended_n_kg_ha"]
    f_n = cl.nitrogen_factor(n)

    season, calendar, windows, yield_est = None, None, [], None
    if climatology:
        season = _climate_factors(crop, maturity, climatology, farm.planting_date, soil, farm.irrigated)
        calendar = planting_calendar(crop, maturity, climatology, soil, farm.irrigated, farm.planting_date.year)
        windows = _windows(calendar)
        potential = crop["potential_yield_t_ha"][maturity]
        factors = {
            "Soil suitability": soil["factor"],
            "Seasonal rainfall": season["water_factor"],
            "Crop establishment rain": season["establishment_factor"],
            "Season temperature": season["temperature_factor"],
            "Heat at flowering": season["heat_factor"],
            "Nitrogen fertiliser": f_n,
            "Typical field losses": crop["field_loss_factor"],
        }
        t_ha = potential
        for v in factors.values():
            t_ha *= v
        assumed_inputs = len(soil["assumed_fields"]) + (0 if n_given else 1)
        spread = 0.25 + 0.04 * assumed_inputs
        limiting = min((k for k in factors if k != "Typical field losses"), key=lambda k: factors[k])
        yield_est = {
            "t_ha": round(t_ha, 2),
            "low_t_ha": round(t_ha * (1 - spread), 2),
            "high_t_ha": round(min(potential, t_ha * (1 + spread)), 2),
            "production_t": round(t_ha * farm.hectares, 1),
            "production_low_t": round(t_ha * (1 - spread) * farm.hectares, 1),
            "production_high_t": round(min(potential, t_ha * (1 + spread)) * farm.hectares, 1),
            "potential_t_ha": potential,
            "national_average_t_ha": crop["national_average_t_ha"],
            "factors": [{"name": k, "value": round(v, 3)} for k, v in factors.items()],
            "limiting_factor": limiting,
            "confidence": "low" if assumed_inputs >= 3 else "moderate",
            "method": "Transparent baseline model: attainable yield × soil, water, temperature, nutrient and loss "
                      "factors. Not yet calibrated against harvest records, so treat it as a planning estimate.",
            "assumed_inputs": soil["assumed_fields"] + ([] if n_given else ["nitrogen_kg_ha"]),
            "nitrogen_kg_ha_used": n,
        }

    forecast_summary = analyse_forecast(forecast)
    recent_rain = round(sum(d["rain_mm"] for d in recent), 1) if recent else None

    planting_month_ok = None
    if calendar:
        planting_month_ok = calendar[farm.planting_date.month - 1]["recommended"]

    risks = assess_risks(farm, crop, soil, season, forecast_summary, status, planting_month_ok, n, n_given)
    recs = recommendations(farm, crop, soil, season, forecast_summary, status, risks, windows, planting_month_ok, n)

    return {
        "farm_id": farm.id,
        "generated_at": today.isoformat(),
        "crop": {"id": crop["id"], "name": crop["name"], "maturity_class": maturity},
        "status": status,
        "soil": soil,
        "season": season,
        "planting": {
            "windows": windows,
            "calendar": calendar,
            "planned_date": farm.planting_date.isoformat(),
            "planned_month_recommended": planting_month_ok,
        },
        "yield": yield_est,
        "weather": {
            "forecast": forecast,
            "forecast_summary": forecast_summary,
            "recent": recent,
            "recent_30d_rain_mm": recent_rain,
            "climatology": climatology,
        },
        "risks": risks,
        "recommendations": recs,
    }


def _risk(rid, level, title, detail):
    return {"id": rid, "level": level, "title": title, "detail": detail}


def assess_risks(farm, crop, soil, season, fc, status, planting_month_ok, n, n_given) -> list[dict]:
    risks = []
    in_season = -30 <= status["days_since_planting"] <= status["days_to_maturity"]

    if season and not farm.irrigated:
        ratio = season["season_rain_mm"] / season["water_need_mm"]
        if ratio < 0.8:
            risks.append(_risk("water-deficit", "high", "Seasonal rainfall deficit",
                               f"Normal rainfall for this season is about {season['season_rain_mm']:.0f} mm against a "
                               f"need of ~{season['water_need_mm']} mm. Expect water-limited yields."))
        elif ratio < 1:
            risks.append(_risk("water-tight", "medium", "Rainfall only just adequate",
                               f"Season normal ~{season['season_rain_mm']:.0f} mm vs ~{season['water_need_mm']} mm needed."))
        if season["establishment_factor"] < 0.85:
            risks.append(_risk("early-dry", "high" if season["establishment_factor"] < 0.7 else "medium",
                               "Planting before rains are established",
                               f"Normal rain in the first 30 days after planting is ~{season['establishment_rain_mm']:.0f} mm "
                               f"(establishment needs ~{crop['establishment_rain_mm']} mm). Seedlings may fail."))
        if soil["poorly_drained"] and ratio > 1.8:
            risks.append(_risk("waterlogging", "medium", "Waterlogging on heavy soil",
                               "Season rainfall is high and the soil drains slowly. Use ridges or raised beds."))
    if season and season["heat_factor"] < 1:
        risks.append(_risk("heat-flowering", "medium", "Heat stress around flowering",
                           f"Normal daytime highs reach {season['flowering_tmax_c']}°C between {season['flowering_start']} "
                           f"and {season['flowering_end']}, which can hurt pollination."))
    if planting_month_ok is False and not farm.irrigated:
        risks.append(_risk("timing", "medium", "Planned planting month is outside the best window",
                           "Climate normals suggest a different planting month gives a better rain-fed outcome."))

    if fc and in_season and not farm.irrigated:
        if fc["longest_dry_run_days"] >= 7:
            risks.append(_risk("dry-spell", "high" if fc["longest_dry_run_days"] >= 10 else "medium",
                               f"Dry spell forecast ({fc['longest_dry_run_days']} days)",
                               "The 16-day forecast shows a run of days with under 1 mm of rain."))
        if fc["max_daily_rain_mm"] >= 50:
            risks.append(_risk("heavy-rain", "medium", "Heavy rainfall forecast",
                               f"Up to {fc['max_daily_rain_mm']} mm in a single day. Expect erosion, waterlogging "
                               "and fertiliser washout."))
    if fc and in_season and fc["max_temp_c"] and fc["max_temp_c"] >= crop["heat_stress_tmax_c"]:
        risks.append(_risk("heat-forecast", "medium", "Hot days forecast",
                           f"Forecast maximum of {fc['max_temp_c']}°C in the next 16 days."))

    if soil["ph"] < 5.5:
        risks.append(_risk("acidity", "high" if soil["ph"] < 5.0 else "medium", "Acidic soil",
                           f"Soil pH {soil['ph']} limits nutrient uptake."))
    elif soil["ph"] > 7.8:
        risks.append(_risk("alkalinity", "medium", "Alkaline soil", f"Soil pH {soil['ph']} may cause micronutrient deficiency."))
    if soil["organic_carbon_pct"] < 1.0:
        risks.append(_risk("low-om", "medium", "Low soil organic matter",
                           f"Organic carbon {soil['organic_carbon_pct']}%, which means lower fertility and less water held in the soil."))
    if n < 60:
        risks.append(_risk("low-n", "high" if n < 30 else "medium", "Low nitrogen plan",
                           f"{n:.0f} kg N/ha is well below the ~{crop['recommended_n_kg_ha']} kg N/ha usually recommended."))

    risks.append(_risk("faw", "medium", "Fall armyworm",
                       "Fall armyworm is widespread on maize across Nigeria. Scout weekly from emergence to tasselling."))
    if soil["assumed_fields"]:
        risks.append(_risk("data-soil", "info", "Soil values are assumed",
                           "Missing soil test values: " + ", ".join(f.replace('_', ' ') for f in soil["assumed_fields"]) +
                           ". Add a soil test to improve accuracy."))
    if not n_given:
        risks.append(_risk("data-n", "info", "Fertiliser plan not entered",
                           f"Estimate assumes the recommended {crop['recommended_n_kg_ha']} kg N/ha."))
    order = {"high": 0, "medium": 1, "low": 2, "info": 3}
    return sorted(risks, key=lambda r: order[r["level"]])


def recommendations(farm, crop, soil, season, fc, status, risks, windows, planting_month_ok, n) -> list[dict]:
    ids = {r["id"] for r in risks}
    recs = []

    def add(category, text, why):
        recs.append({"category": category, "text": text, "why": why})

    if windows and not farm.irrigated:
        add("Planting", f"Best rain-fed planting window here: {', '.join(windows)}.",
            "Months where long-term rainfall and temperature give the highest expected yield for this variety.")
    if status["days_since_planting"] < 0 and fc:
        if fc["rain_next_7_days_mm"] >= 20 and fc["longest_dry_run_days"] < 7:
            add("Planting", "Forecast supports planting: enough rain expected in the next week to moisten the seedbed.",
                f"{fc['rain_next_7_days_mm']} mm forecast in the next 7 days.")
        elif not farm.irrigated:
            add("Planting", "Wait for a soaking rain (about 20 to 25 mm) before planting.",
                f"Only {fc['rain_next_7_days_mm']} mm forecast in the next 7 days.")
    if "timing" in ids or "early-dry" in ids:
        add("Planting", "Consider moving your planting date into the recommended window, or plan supplementary irrigation.",
            "Planting outside the window raises the risk of poor establishment or water stress.")
    if "acidity" in ids:
        add("Soil", "Apply agricultural lime before planting (usually 1 to 2 t/ha, based on a lime-requirement test).",
            "Raising pH towards 6.0 to 6.5 improves phosphorus availability.")
    if "low-om" in ids:
        add("Soil", "Incorporate manure, compost or crop residues (around 5 t/ha) before planting.",
            "Builds organic matter, nutrient supply and water holding capacity.")
    if soil["poorly_drained"]:
        add("Soil", "Plant on ridges or raised beds and keep drainage channels open.", "Heavy soil drains slowly.")
    if soil["droughty"]:
        add("Soil", "Mulch and split fertiliser into smaller doses.", "Sandy soil loses water and nutrients quickly.")
    add("Fertiliser",
        f"Target about {crop['recommended_n_kg_ha']} kg N/ha: NPK 15-15-15 at planting, then urea top-dressing "
        "4 to 6 weeks after planting.",
        f"Your current plan is {n:.0f} kg N/ha. Splitting nitrogen reduces losses in heavy rain.")
    add("Agronomy", "Use a spacing of about 75 cm × 25 cm (one plant per stand, ~53,000 plants/ha).",
        "A common extension recommendation for maize in Nigeria; adjust for your variety.")
    add("Pest management", "Scout for fall armyworm weekly; act early on young larvae.", "Damage is fastest at the whorl stage.")
    if "dry-spell" in ids:
        add("Water", "Delay fertiliser top-dressing until rain returns, and conserve soil moisture with mulch.",
            "Dry spell in the forecast.")
    if "heavy-rain" in ids:
        add("Water", "Avoid applying fertiliser just before forecast heavy rain; clear drainage.", "Heavy rain forecast.")
    if soil["assumed_fields"]:
        add("Data", "Get a soil test (pH, texture, organic carbon) to sharpen these recommendations.",
            "Some soil values are currently assumed.")
    return recs
