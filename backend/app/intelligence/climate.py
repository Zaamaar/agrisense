"""Season climate analysis from monthly climate normals (NASA POWER climatology)."""
import math
from datetime import date, timedelta


def daily_normals(climatology: dict, start: date, days: int, key: str) -> list[float]:
    """Expand monthly normals into a per-day series starting at `start`."""
    values = climatology[key]
    return [values[(start + timedelta(days=i)).month - 1] for i in range(days)]


def season_climate(climatology: dict, planting: date, maturity_days: int, flowering_fraction: tuple) -> dict:
    rain = daily_normals(climatology, planting, maturity_days, "rain_mm_day")
    tmean = daily_normals(climatology, planting, maturity_days, "t_mean")
    tmax = daily_normals(climatology, planting, maturity_days, "t_max")
    f0, f1 = int(maturity_days * flowering_fraction[0]), int(maturity_days * flowering_fraction[1])
    return {
        "season_rain_mm": round(sum(rain), 1),
        "establishment_rain_mm": round(sum(rain[:30]), 1),
        "mean_temp_c": round(sum(tmean) / len(tmean), 1),
        "flowering_tmax_c": round(max(tmax[f0:f1 + 1]), 1),
        "flowering_start": (planting + timedelta(days=f0)).isoformat(),
        "flowering_end": (planting + timedelta(days=f1)).isoformat(),
    }


def water_factor(season_rain: float, need: float, poorly_drained: bool) -> float:
    ratio = season_rain / need
    if ratio < 1:
        # Linear decline: 40% of need or less gives 20% of attainable yield.
        return round(max(0.2, 0.2 + 0.8 * (ratio - 0.4) / 0.6), 3)
    excess_threshold = 1.8 if poorly_drained else 2.3
    if ratio > excess_threshold:
        return round(max(0.7, 1 - 0.15 * (ratio - excess_threshold)), 3)
    return 1.0


def establishment_factor(rain_first_30: float, need: float) -> float:
    return round(min(1.0, 0.5 + 0.5 * rain_first_30 / need), 3)


def temperature_factor(mean_temp: float, optimal: tuple) -> float:
    lo, hi = optimal
    if lo <= mean_temp <= hi:
        return 1.0
    if mean_temp > hi:
        return round(max(0.4, 1 - 0.06 * (mean_temp - hi)), 3)
    return round(max(0.4, 1 - 0.05 * (lo - mean_temp)), 3)


def heat_factor(flowering_tmax: float, threshold: float) -> float:
    return 1.0 if flowering_tmax < threshold else round(max(0.6, 1 - 0.05 * (flowering_tmax - threshold + 1)), 3)


def nitrogen_factor(n_kg_ha: float) -> float:
    # Diminishing returns: no N gives ~45% of fertilised yield; ~120 kg N/ha approaches the plateau.
    return round(min(1.0, 0.45 + 0.55 * (1 - math.exp(-n_kg_ha / 45))), 3)
