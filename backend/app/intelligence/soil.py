"""Soil suitability scoring. Returns a multiplicative factor (0 to 1) plus explanations."""

TEXTURE_FACTOR = {
    "loam": 1.0, "sandy loam": 1.0, "silt loam": 1.0, "clay loam": 0.97, "sandy clay loam": 0.97,
    "silty clay loam": 0.95, "silt": 0.92, "loamy sand": 0.85, "sandy clay": 0.88, "silty clay": 0.88,
    "clay": 0.82, "sand": 0.7,
}
POORLY_DRAINED = {"clay", "silty clay", "sandy clay", "silty clay loam"}
DROUGHTY = {"sand", "loamy sand"}

DEFAULTS = {"soil_ph": 6.0, "soil_texture": "sandy loam", "organic_carbon_pct": 1.0}


def ph_factor(ph: float) -> float:
    if 5.8 <= ph <= 7.0:
        return 1.0
    if 5.5 <= ph < 5.8 or 7.0 < ph <= 7.5:
        return 0.92
    if 5.0 <= ph < 5.5 or 7.5 < ph <= 8.0:
        return 0.78
    return 0.6


def oc_factor(oc: float) -> float:
    if oc >= 1.5:
        return 1.0
    if oc >= 1.0:
        return 0.95
    if oc >= 0.5:
        return 0.88
    return 0.8


def assess_soil(soil_ph: float | None, soil_texture: str | None, organic_carbon_pct: float | None) -> dict:
    provided = {"soil_ph": soil_ph, "soil_texture": soil_texture, "organic_carbon_pct": organic_carbon_pct}
    assumed = [k for k, v in provided.items() if v is None]
    ph = soil_ph if soil_ph is not None else DEFAULTS["soil_ph"]
    texture = soil_texture or DEFAULTS["soil_texture"]
    oc = organic_carbon_pct if organic_carbon_pct is not None else DEFAULTS["organic_carbon_pct"]

    f_ph, f_tex, f_oc = ph_factor(ph), TEXTURE_FACTOR.get(texture, 0.9), oc_factor(oc)
    factor = round(f_ph * f_tex * f_oc, 3)

    if ph < 5.5:
        ph_note = f"pH {ph} is acidic for maize (best range 5.8 to 7.0), which limits phosphorus and root growth."
    elif ph > 7.5:
        ph_note = f"pH {ph} is alkaline for maize (best range 5.8 to 7.0). Watch for zinc and iron deficiency."
    elif ph_factor(ph) < 1:
        ph_note = f"pH {ph} is slightly outside the best range of 5.8 to 7.0 for maize."
    else:
        ph_note = f"pH {ph} is within the best range of 5.8 to 7.0 for maize."

    if texture in POORLY_DRAINED:
        tex_note = f"{texture.capitalize()} holds water well but drains slowly, so heavy rain can waterlog it."
    elif texture in DROUGHTY:
        tex_note = f"{texture.capitalize()} drains fast and holds little water, so crops feel dry spells sooner."
    else:
        tex_note = f"{texture.capitalize()} is a good texture for maize."

    oc_note = (f"Organic carbon {oc}% is good." if oc >= 1.5 else
               f"Organic carbon {oc}% is moderate; manure or crop residues would help." if oc >= 1.0 else
               f"Organic carbon {oc}% is low; soil fertility and water holding are limited.")

    if factor >= 0.9:
        rating = "Highly suitable"
    elif factor >= 0.75:
        rating = "Suitable"
    elif factor >= 0.6:
        rating = "Marginally suitable"
    else:
        rating = "Poorly suitable"

    return {
        "ph": ph, "texture": texture, "organic_carbon_pct": oc,
        "factor": factor, "rating": rating,
        "factors": {"ph": f_ph, "texture": f_tex, "organic_carbon": f_oc},
        "notes": [ph_note, tex_note, oc_note],
        "assumed_fields": assumed,
        "data_quality": "measured" if not assumed else ("partly assumed" if len(assumed) < 3 else "assumed"),
        "poorly_drained": texture in POORLY_DRAINED,
        "droughty": texture in DROUGHTY,
    }
