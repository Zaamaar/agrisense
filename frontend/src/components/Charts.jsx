import { Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export function PlantingCalendarChart({ calendar, plannedMonth }) {
  const data = calendar.map((r) => ({ ...r, pct: Math.round(r.score * 100) }))
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#e7e5e4" />
        <XAxis dataKey="label" tick={{ fontSize: 12 }} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} unit="%" />
        <Tooltip
          cursor={{ fill: '#f2f7ef' }}
          formatter={(v, _n, p) => [`${v}% of best (${p.payload.season_rain_mm} mm normal season rain)`, 'Expected outcome']}
          labelFormatter={(l) => `Planting mid-${l}`}
        />
        <Bar dataKey="pct" radius={[4, 4, 0, 0]}>
          {data.map((r) => (
            <Cell key={r.month}
              fill={r.month === plannedMonth ? '#e9b949' : r.recommended ? '#3b712c' : '#c3dcb4'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function ForecastChart({ forecast }) {
  const data = forecast.map((d) => ({ ...d, day: new Date(d.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) }))
  return (
    <ResponsiveContainer width="100%" height={220}>
      <ComposedChart data={data} margin={{ top: 8, right: 0, left: 4, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#e7e5e4" />
        <XAxis dataKey="day" tick={{ fontSize: 11 }} tickLine={false} interval={1} />
        <YAxis yAxisId="rain" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} unit="mm" />
        <YAxis yAxisId="temp" orientation="right" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} unit="°" domain={[(d) => Math.floor(d - 3), (d) => Math.ceil(d + 2)]} />
        <Tooltip formatter={(v, name) => (name === 'Rain' ? [`${v} mm`, name] : [`${v}°C`, name])} />
        <Bar yAxisId="rain" dataKey="rain_mm" name="Rain" fill="#4d8a3a" radius={[3, 3, 0, 0]} />
        <Line yAxisId="temp" dataKey="t_max" name="Max temp" stroke="#c2410c" strokeWidth={2} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function ClimateChart({ climatology }) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  const data = months.map((m, i) => ({
    m, rain: Math.round(climatology.rain_mm_day[i] * days[i]), tmax: climatology.t_max[i],
  }))
  return (
    <ResponsiveContainer width="100%" height={200}>
      <ComposedChart data={data} margin={{ top: 8, right: 0, left: 4, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#e7e5e4" />
        <XAxis dataKey="m" tick={{ fontSize: 12 }} tickLine={false} />
        <YAxis yAxisId="rain" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} unit="mm" />
        <YAxis yAxisId="temp" orientation="right" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} unit="°" domain={[(d) => Math.floor(d - 3), (d) => Math.ceil(d + 2)]} />
        <Tooltip formatter={(v, name) => (name === 'Rain' ? [`${v} mm/month`, name] : [`${v}°C`, name])} />
        <Bar yAxisId="rain" dataKey="rain" name="Rain" fill="#9a6b3f" radius={[3, 3, 0, 0]} />
        <Line yAxisId="temp" dataKey="tmax" name="Avg daily max" stroke="#c2410c" strokeWidth={2} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
