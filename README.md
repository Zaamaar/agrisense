# 🌽 Farm with Plotly

**Agricultural intelligence for planting decisions.** Farm with Plotly combines long-term climate data, observed and forecast
weather, soil test results and crop parameters to tell a farmer **when to plant, how suitable their land is, what yield to
plan for, and which risks to prepare for**, with every number traceable to its source.

MVP scope: **maize, Nigeria** (works anywhere with coordinates; parameters are tuned for Nigerian conditions).

## What it does

| Feature | How |
| --- | --- |
| Farm profiles | Pin the farm on a map, enter hectares, variety maturity, planting date, irrigation |
| Weather intelligence | 25-year climate normals + last 30 days observed rain (NASA POWER), 16-day forecast (Open-Meteo, optional) |
| Soil intelligence | pH, texture and organic carbon scored for maize; missing values are flagged as assumed |
| Planting calendar | Expected outcome for planting in each month, from climate normals at that exact location |
| Yield estimate | Transparent baseline model with a likely range and confidence level |
| Risks & recommendations | Rainfall deficit, early planting, dry spells, heavy rain, heat at flowering, acidity, nitrogen, fall armyworm |
| Farm advisor | Rule-based Q&A built only from the farm's own report: no paid AI API, no invented numbers |

Costs nothing to run: no API keys, no paid services. If any data provider is down or rate-limited, the app falls
back to cached data and tells the user. Forecast outages don't break the report.

> **Estimates are not guarantees.** The yield model is a transparent baseline that has not yet been calibrated against
> harvest records.

## Run it locally

Requirements: Python 3.11+, Node.js 20+ (`brew install node` or the LTS installer from nodejs.org).

**1. Backend (API on http://127.0.0.1:8000, docs at /docs)**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
python -m uvicorn app.main:app --reload   # 'python -m' guarantees the venv's packages are used
```

**2. Frontend (in a second terminal, http://localhost:5173)**

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` to the backend, so no extra configuration is needed.

**Tests**

```bash
cd backend && pytest -q
```

## Deploy to Vercel (free)

The repo deploys as **one Vercel project with two services**: the root `vercel.json` sends `/api/*` to
the FastAPI backend and everything else to the Vite frontend, on the same domain, so no CORS or API URL setup is needed.

1. In Vercel, **Add New → Project**, import `Zaamaar/agrisense`. Keep Root Directory `./` and the **Services** preset.
2. Click **Deploy**.
3. Add a free database: project **Storage → Create Database → Neon (Postgres)**, connect it to all environments.
   It sets `DATABASE_URL`, which the backend picks up automatically and creates its tables on first use.
4. **Redeploy** (Deployments → ⋯ → Redeploy), then open `https://<your-project>.vercel.app/api/status`.
   It should say `"database": "persistent"`. Without step 3 it says `ephemeral`: the app works, but data is lost
   whenever Vercel recycles the server.

Optional environment variables: see `backend/.env.example`. Set `OPEN_METEO_ENABLED=false` once you charge customers,
unless you have an Open-Meteo commercial key.

### Prerendered public pages

`npm run build` also writes the public pages (home, about, pricing, contact, privacy, terms) as full HTML, so they can be
read without JavaScript and opened by direct link. To add a page, update `src/site/routes.jsx`, `PAGES` in
`scripts/prerender.mjs` and `public/sitemap.xml`. The `/app` dashboard still renders in the browser only; its routing
fallback is the `rewrites` entry under the `frontend` service in the root `vercel.json`.

### Custom domain

Production domain: **https://farmwithplotly.com**. Canonical URLs, the sitemap, robots.txt and social share tags all
point to it (`frontend/index.html`, `frontend/public/`, `frontend/src/site/seo.js`).

## Website & dashboard

| Route | Page |
| --- | --- |
| `/` | Marketing homepage |
| `/about`, `/pricing`, `/contact` | Company pages (contact form saves to the database via `POST /api/contact`) |
| `/privacy`, `/terms` | Legal pages: **draft templates, have a Nigerian lawyer review them before launch** |
| `/app` | Farm dashboard |

Public contact details (email, phone) live in `frontend/src/site/company.js`.

## Project structure

```
backend/
  app/
    api/routes.py          REST endpoints
    services/data_sources.py  NASA POWER + Open-Meteo clients with caching & fallbacks
    intelligence/
      crops.py             crop parameters (documented assumptions)
      soil.py              soil suitability scoring
      climate.py           season water/temperature/nitrogen factors
      engine.py            builds the full farm report
      advisor.py           rule-based advisor
  tests/                   unit + API tests (network fully mocked)
frontend/
  src/site/                marketing website: layout, pages, brand, illustrations
  src/pages/               farm list, farm form, farm dashboard
  src/components/          charts, map picker, advisor chat
```

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/farms` | List farms |
| POST | `/api/farms` | Create a farm |
| GET/PUT/DELETE | `/api/farms/{id}` | Read, update, delete |
| GET | `/api/farms/{id}/report` | Full intelligence report |
| POST | `/api/farms/{id}/advisor` | Ask the advisor `{ "question": "..." }` |

## Data sources & licences

| Source | Use | Licence / terms |
| --- | --- | --- |
| [NASA POWER](https://power.larc.nasa.gov/) | Climate normals, observed daily weather | NASA open data, no commercial restriction; attribution requested |
| [Open-Meteo](https://open-meteo.com/) | 16-day forecast (optional) | Free API is **non-commercial only**; commercial use needs a paid key (`OPEN_METEO_API_KEY`) or set `OPEN_METEO_ENABLED=false` |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | Map tiles | ODbL; heavy production use should move to a tile provider |
| Farmer soil tests | Soil pH, texture, organic carbon | ISRIC SoilGrids REST API is currently paused; planned as an optional source |

## Roadmap

1. **Now (MVP):** maize, rule-based engine, local SQLite.
2. **Validation:** collect planting/harvest records from pilot farms; calibrate the yield model; add cassava, rice, soybean.
3. **Scale:** Sentinel-2 vegetation monitoring, multi-farm cooperative/lender dashboards, PostgreSQL, user accounts, deployment.
