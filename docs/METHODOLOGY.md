# AgriSense methodology (v0.1)

This document explains every calculation so agronomists can review it and pilot data can replace the assumptions.
All parameters live in `backend/app/intelligence/crops.py`.

## Inputs

* **Climate normals:** NASA POWER monthly climatology (MERRA-2, 2001 to present): rainfall (mm/day), mean/max/min temperature.
* **Recent weather:** NASA POWER daily data for the last 30 days (about 5 days' lag).
* **Forecast:** Open-Meteo 16-day daily forecast (optional).
* **Farm data:** location, hectares, variety maturity class, planting date, irrigation, soil test, planned nitrogen.

## Season climate

Monthly normals are expanded to a daily series from the planting date for the variety's maturity period
(early 90, medium 110, late 125 days). We compute season rainfall, rainfall in the first 30 days, mean temperature, and the
highest normal daily maximum during flowering (50–65% of the season).

## Yield model

```
yield = attainable yield × soil × water × establishment × temperature × heat × nitrogen × field-loss allowance
```

| Factor | Rule |
| --- | --- |
| Attainable yield | early 4.0, medium 5.0, late 5.5 t/ha (rain-fed, good management) |
| Soil | pH factor × texture factor × organic-carbon factor (see `soil.py`) |
| Water | season rain ÷ need (450/550/620 mm). Below 1 → linear down to 0.2 at 40% of need; excess above 1.8× (heavy soils) or 2.3× → waterlogging penalty |
| Establishment | 0.5 + 0.5 × (first-30-day rain ÷ 75 mm), capped at 1 |
| Temperature | 1.0 for season mean 20–30 °C; −6%/°C above, −5%/°C below |
| Heat at flowering | penalty when normal max ≥ 35 °C during flowering |
| Nitrogen | 0.45 + 0.55 × (1 − e^(−N/45)); no N ≈ 45% of fertilised yield |
| Field losses | 0.85 (weeds, pests, harvest losses not modelled explicitly) |

Irrigated farms have water and establishment factors set to 1.

**Range:** ±(25% + 4% per assumed input), capped at attainable yield. **Confidence** is "low" with three or more assumed
inputs, otherwise "moderate". It is never "high" until the model is calibrated.

## Planting calendar

The same climate factors are computed for planting on the 15th of each month. Months scoring at least 90% of the best
month are recommended.

## Known limitations

* Monthly normals smooth out within-month patterns, such as the *August break* in south-west Nigeria, so mid-season
  planting can look better than it is. Next step: use daily historical data to compute the probability of dry spells.
* Normals describe an average year, not this year. The forecast and recent observations only cover the short term.
* Parameters come from general agronomic guidance and are **not calibrated** to farm-level harvests.
* No pest, disease, weed or variety-specific modelling beyond advisories.

## Validation plan

Collect planting date, inputs, and actual harvest (t/ha) from pilot farms. Compare predictions against outcomes
(MAE, bias), then fit the factor parameters, or replace the model with a trained one (scikit-learn/XGBoost) once there are
enough records.
