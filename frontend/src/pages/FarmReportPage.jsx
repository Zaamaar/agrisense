import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api.js'
import Advisor from '../components/Advisor.jsx'
import { ClimateChart, ForecastChart, PlantingCalendarChart } from '../components/Charts.jsx'
import { Badge, ErrorBox, SectionTitle, Spinner, Stat } from '../components/ui.jsx'

const STATUS_STYLE = {
  live: 'text-leaf-700', cached: 'text-leaf-700', stale: 'text-amber-700',
  unavailable: 'text-red-700', disabled: 'text-stone-500',
}

export default function FarmReportPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [farm, setFarm] = useState(null)
  const [report, setReport] = useState(null)
  const [error, setError] = useState(null)

  const fetchAll = useCallback(() => Promise.all([api.getFarm(id), api.getReport(id)])
    .then(([f, r]) => { setFarm(f); setReport(r) })
    .catch((e) => setError(e.message)), [id])
  const load = () => {
    setError(null)
    setReport(null)
    fetchAll()
  }
  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const remove = async () => {
    if (!window.confirm(`Delete "${farm.name}"? This cannot be undone.`)) return
    try {
      await api.deleteFarm(id)
      navigate('/app')
    } catch (e) {
      setError(e.message)
    }
  }

  if (error) return <ErrorBox message={error} onRetry={load} />
  if (!report) return <Spinner label="Analysing your farm. Fetching climate and weather data…" />

  const { yield: y, season, planting, soil, status, weather } = report
  const plannedMonth = Number(planting.planned_date.slice(5, 7))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/app" className="text-sm text-leaf-600 hover:underline">← All farms</Link>
          <h1 className="mt-1 text-2xl font-bold text-leaf-900">{farm.name}</h1>
          <p className="text-sm text-stone-600">
            {farm.hectares} ha · {report.crop.name} ({report.crop.maturity_class} maturity) · planting {farm.planting_date}
            {farm.irrigated && ' · irrigated'} · {farm.latitude.toFixed(3)}, {farm.longitude.toFixed(3)}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="btn-ghost">Refresh</button>
          <Link to={`/app/farms/${id}/edit`} className="btn-ghost">Edit</Link>
          <button onClick={remove} className="btn-ghost text-red-700">Delete</button>
        </div>
      </div>

      {report.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="status">
          {report.warnings.map((w) => <p key={w}>⚠ {w}</p>)}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Estimated yield" value={y ? `${y.t_ha} t/ha` : 'Not available'}
          sub={y ? `Likely ${y.low_t_ha} to ${y.high_t_ha} t/ha · ${y.confidence} confidence` : 'Needs climate data'} />
        <Stat label="Expected production" value={y ? `${y.production_t} t` : 'Not available'}
          sub={y ? `Between ${y.production_low_t} and ${y.production_high_t} t from ${farm.hectares} ha` : ''} />
        <Stat label="Crop stage" value={status.stage}
          sub={`Expected harvest ${status.expected_harvest}${status.days_since_planting < 0 ? ` · plants in ${-status.days_since_planting} days` : ` · day ${status.days_since_planting}`}`} />
        <Stat label="Soil" value={soil.rating} sub={`pH ${soil.ph} · ${soil.texture} · OC ${soil.organic_carbon_pct}% (${soil.data_quality})`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {planting.calendar && (
            <section className="card">
              <SectionTitle hint="Expected outcome if planted mid-month, from 25 years of climate data for this exact location.">
                Best planting window: {planting.windows.join(', ') || 'none found'}
              </SectionTitle>
              <PlantingCalendarChart calendar={planting.calendar} plannedMonth={plannedMonth} />
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-stone-600">
                <span className="flex items-center gap-1"><i className="h-3 w-3 rounded-sm bg-leaf-600" /> Recommended</span>
                <span className="flex items-center gap-1"><i className="h-3 w-3 rounded-sm bg-leaf-200" /> Less suitable</span>
                <span className="flex items-center gap-1"><i className="h-3 w-3 rounded-sm bg-sun-400" /> Your planting month</span>
              </div>
            </section>
          )}

          <section className="card">
            <SectionTitle hint={weather.forecast_summary
              ? `${weather.forecast_summary.total_rain_mm} mm expected over ${weather.forecast_summary.rainy_days} rainy days · longest dry run ${weather.forecast_summary.longest_dry_run_days} days`
              : 'The live forecast is unavailable right now, so this shows long term climate averages instead.'}>
              {weather.forecast ? '16-day weather forecast' : 'Typical climate at this location'}
            </SectionTitle>
            {weather.forecast
              ? <ForecastChart forecast={weather.forecast} />
              : weather.climatology && <ClimateChart climatology={weather.climatology} />}
            {weather.recent_30d_rain_mm !== null && (
              <p className="mt-2 text-xs text-stone-500">Observed rainfall over the last 30 days: {weather.recent_30d_rain_mm} mm (NASA POWER).</p>
            )}
          </section>

          {y && (
            <section className="card">
              <SectionTitle hint={y.method}>How the yield estimate is built</SectionTitle>
              <p className="mb-3 text-sm">
                Attainable yield for this variety: <b>{y.potential_t_ha} t/ha</b>, multiplied by each factor below
                (100% = no loss). Main limit: <b>{y.limiting_factor}</b>. For comparison, Nigeria's national average is
                roughly {y.national_average_t_ha} t/ha.
              </p>
              <ul className="space-y-2">
                {y.factors.map((f) => (
                  <li key={f.name} className="grid grid-cols-[10rem_1fr_3rem] items-center gap-3 text-sm sm:grid-cols-[12rem_1fr_3rem]">
                    <span className="text-stone-700">{f.name}</span>
                    <span className="h-2 overflow-hidden rounded-full bg-stone-100">
                      <span className={`block h-full rounded-full ${f.value >= 0.95 ? 'bg-leaf-500' : f.value >= 0.75 ? 'bg-sun-400' : 'bg-red-500'}`}
                        style={{ width: `${f.value * 100}%` }} />
                    </span>
                    <span className="text-right font-medium tabular-nums">{Math.round(f.value * 100)}%</span>
                  </li>
                ))}
              </ul>
              {season && (
                <p className="mt-3 text-xs text-stone-500">
                  Normal season rainfall from your planting date: {season.season_rain_mm} mm (need ~{season.water_need_mm} mm) ·
                  first 30 days: {season.establishment_rain_mm} mm · mean temperature {season.mean_temp_c}°C · flowering
                  {' '}{season.flowering_start} to {season.flowering_end}.
                </p>
              )}
            </section>
          )}

          <section className="card">
            <SectionTitle>Recommendations</SectionTitle>
            <ul className="divide-y divide-stone-100">
              {report.recommendations.map((r, i) => (
                <li key={i} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-leaf-600">{r.category}</p>
                  <p className="text-sm font-medium text-stone-900">{r.text}</p>
                  <p className="text-xs text-stone-500">{r.why}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-6">
          <section className="card">
            <SectionTitle>Risks to watch</SectionTitle>
            <ul className="space-y-3">
              {report.risks.map((r) => (
                <li key={r.id} className="text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium text-stone-900">{r.title}</span>
                    <Badge level={r.level} />
                  </div>
                  <p className="text-xs text-stone-600">{r.detail}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <SectionTitle hint="Answers come from your own farm data. No paid AI service.">Farm advisor</SectionTitle>
            <Advisor farmId={id} />
          </section>

          <section className="card">
            <SectionTitle hint="Where every number comes from.">Data sources</SectionTitle>
            <ul className="space-y-3 text-xs">
              {report.data_sources.map((s) => (
                <li key={s.name}>
                  <div className="flex justify-between gap-2">
                    <span className="font-medium text-stone-800">{s.name}</span>
                    <span className={`font-semibold capitalize ${STATUS_STYLE[s.status] ?? 'text-stone-600'}`}>{s.status}</span>
                  </div>
                  <p className="text-stone-500">{s.licence}</p>
                  {s.error && <p className="text-red-700">Error: {s.error}</p>}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
