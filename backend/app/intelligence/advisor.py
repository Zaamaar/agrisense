"""Rule-based agricultural advisor. Answers are built only from the farm's report, so every
statement can be traced to data. A generative model can later rephrase these answers,
but should never be the source of the numbers."""
import re

INTENTS = [
    ("planting", r"\b(plant|planting|sow|sowing|when|season|window|date)\b"),
    ("yield", r"\b(yield|harvest|production|tonnes?|tons?|output|expect|bags?)\b"),
    ("fertiliser", r"\b(fertili[sz]er|npk|urea|nitrogen|manure|compost|nutrient)\b"),
    ("soil", r"\b(soil|ph|acid|lime|texture|clay|sand|loam|organic)\b"),
    ("weather", r"\b(rain|rainfall|weather|forecast|dry|drought|temperature|hot|heat|flood)\b"),
    ("pests", r"\b(pest|armyworm|insect|disease|worm|weed|striga)\b"),
    ("risk", r"\b(risk|risks|danger|problem|worry|threat|warning)\b"),
]


def detect_intents(question: str) -> list[str]:
    q = question.lower()
    return [name for name, pattern in INTENTS if re.search(pattern, q)]


def answer(question: str, farm, report: dict) -> dict:
    intents = detect_intents(question) or ["summary"]
    parts, sources = [], set()
    y, s, p, w, soil = report["yield"], report["season"], report["planting"], report["weather"], report["soil"]

    for intent in intents:
        if intent == "planting":
            if p["windows"]:
                parts.append(f"For {farm.maturity_class}-maturity maize at this location, the best rain-fed planting "
                             f"window is {', '.join(p['windows'])}.")
                ok = p["planned_month_recommended"]
                parts.append(f"Your planned date ({p['planned_date']}) is "
                             f"{'inside' if ok else 'outside'} that window.")
                sources.add("NASA POWER climatology")
            fs = w["forecast_summary"]
            if fs:
                parts.append(f"The next 7 days are forecast to bring {fs['rain_next_7_days_mm']} mm of rain; "
                             "plant after a soaking rain of about 20 to 25 mm.")
                sources.add("Open-Meteo forecast")
        elif intent == "yield" and y:
            parts.append(f"Estimated yield is {y['t_ha']} t/ha (likely between {y['low_t_ha']} and {y['high_t_ha']} t/ha), "
                         f"or about {y['production_t']} tonnes from {farm.hectares} ha. The biggest limiting factor is "
                         f"{y['limiting_factor'].lower()}. Confidence is {y['confidence']}: this is a planning estimate, "
                         "not a guarantee.")
            sources.add("Farm with Plotly baseline yield model")
        elif intent == "fertiliser":
            rec = next((r for r in report["recommendations"] if r["category"] == "Fertiliser"), None)
            if rec:
                parts.append(rec["text"] + " " + rec["why"])
        elif intent == "soil":
            parts.append(f"Soil rating: {soil['rating']}. " + " ".join(soil["notes"]))
            if soil["assumed_fields"]:
                parts.append("Some soil values are assumed. A soil test would make this more reliable.")
            sources.add("Farmer soil test" if not soil["assumed_fields"] else "Default soil assumptions")
        elif intent == "weather":
            fs = w["forecast_summary"]
            if fs:
                parts.append(f"Next {fs['days']} days: {fs['total_rain_mm']} mm of rain forecast over {fs['rainy_days']} "
                             f"rainy days, longest dry run {fs['longest_dry_run_days']} days, highs up to {fs['max_temp_c']}°C.")
                sources.add("Open-Meteo forecast")
            if w["recent_30d_rain_mm"] is not None:
                parts.append(f"Observed rain over the last 30 days: {w['recent_30d_rain_mm']} mm.")
                sources.add("NASA POWER daily observations")
            if s:
                parts.append(f"In a normal season from your planting date you would get about {s['season_rain_mm']:.0f} mm "
                             f"(the crop needs ~{s['water_need_mm']} mm).")
                sources.add("NASA POWER climatology")
        elif intent == "pests":
            rec = next((r for r in report["recommendations"] if r["category"] == "Pest management"), None)
            if rec:
                parts.append(rec["text"] + " " + rec["why"])
        elif intent in ("risk", "summary"):
            top = [r for r in report["risks"] if r["level"] in ("high", "medium")][:4]
            if top:
                parts.append("Main risks: " + "; ".join(f"{r['title']} ({r['level']})" for r in top) + ".")
            if intent == "summary" and y:
                parts.append(f"Expected yield {y['t_ha']} t/ha ({y['production_t']} t in total). Stage: "
                             f"{report['status']['stage']}.")
                parts.append("You can ask me about planting time, yield, fertiliser, soil, weather or pests.")

    if not parts:
        parts.append("I don't have enough data to answer that yet. Weather data may be temporarily unavailable.")
    return {"answer": " ".join(dict.fromkeys(parts)), "intents": intents, "sources": sorted(sources)}
