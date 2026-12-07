"""Crop parameters. Every number here is an explicit, documented assumption (see docs/METHODOLOGY.md)
so it can be reviewed by an agronomist and later replaced by calibrated values."""

MAIZE = {
    "id": "maize",
    "name": "Maize",
    # Days from planting to physiological maturity, by variety class.
    "maturity_days": {"early": 90, "medium": 110, "late": 125},
    # Attainable rain-fed yield (t/ha) under good management in Nigerian conditions, by variety class.
    "potential_yield_t_ha": {"early": 4.0, "medium": 5.0, "late": 5.5},
    # Seasonal water need (mm of rain over the growing period) for no water-limited yield loss.
    "season_water_need_mm": {"early": 450, "medium": 550, "late": 620},
    # Rain in the first 30 days needed for reliable establishment.
    "establishment_rain_mm": 75,
    "ph_optimal": (5.8, 7.0),
    "temp_optimal_c": (20.0, 30.0),
    "heat_stress_tmax_c": 35.0,
    # Flowering window as a fraction of the maturity period (tasselling / silking).
    "flowering_fraction": (0.50, 0.65),
    "recommended_n_kg_ha": 120,
    # Allowance for typical field losses (weeds, pests, harvest) not modelled explicitly.
    "field_loss_factor": 0.85,
    # Context only: national average maize yield in Nigeria is roughly 2 t/ha (FAOSTAT, recent years).
    "national_average_t_ha": 2.0,
}

CROPS = {"maize": MAIZE}

STAGES = [
    (0.0, "Pre-planting"),
    (0.0, "Germination & emergence"),
    (0.10, "Vegetative growth"),
    (0.50, "Tasselling & silking (flowering)"),
    (0.65, "Grain filling"),
    (1.0, "Mature and ready for harvest"),
]


def crop_stage(fraction: float) -> str:
    if fraction < 0:
        return "Pre-planting"
    label = STAGES[1][1]
    for threshold, name in STAGES[1:]:
        if fraction >= threshold:
            label = name
    return label
