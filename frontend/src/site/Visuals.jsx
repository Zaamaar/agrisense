import { IBADAN_CALENDAR } from './sampleData.js'

// Illustrations drawn in SVG/CSS so they stay sharp, light and on-brand.

export function FieldContours({ className = '' }) {
  const lines = Array.from({ length: 9 }, (_, i) => i)
  return (
    <svg viewBox="0 0 800 400" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <g fill="none" stroke="#3B712C" strokeWidth="1.4" opacity="0.55">
        {lines.map((i) => (
          <path key={i} d={`M-20 ${360 - i * 34} C 180 ${300 - i * 34}, 380 ${400 - i * 34}, 820 ${250 - i * 34}`} />
        ))}
      </g>
      <g stroke="#B5E35A" strokeWidth="1.2" strokeDasharray="3 5" fill="none">
        <path d="M430 262 L560 214 L690 150" />
      </g>
      <g fill="#B5E35A">
        <circle cx="430" cy="262" r="5" /><circle cx="560" cy="214" r="5" /><circle cx="690" cy="150" r="5" />
      </g>
    </svg>
  )
}

export function CropRows({ className = '' }) {
  // Perspective crop rows converging to a horizon: a ploughed field.
  const rows = Array.from({ length: 15 }, (_, i) => i)
  return (
    <svg viewBox="0 0 600 200" className={className} aria-hidden="true" preserveAspectRatio="none">
      <rect width="600" height="200" fill="#6B4626" />
      {rows.map((i) => {
        const x = (i / 14) * 600
        return <path key={i} d={`M300 0 L${x * 1.8 - 240} 200`} stroke="#9A6B3F" strokeWidth="6" />
      })}
      {rows.map((i) => {
        const x = (i / 14) * 600
        return <path key={`g${i}`} d={`M300 0 L${x * 1.8 - 240} 200`} stroke="#4D8A3A" strokeWidth="2.5" strokeDasharray="2 9" />
      })}
    </svg>
  )
}


export function MiniCalendar({ dark = false, planned = 'Apr' }) {
  return (
    <div className="flex h-28 items-end gap-1.5" role="img"
      aria-label="Planting calendar: best months mid-March to mid-August, poor from October to February">
      {IBADAN_CALENDAR.map(([m, v]) => (
        <div key={m} className="flex flex-1 flex-col items-center gap-1">
          <div className={`w-full rounded-t ${m === planned ? 'bg-sun-400' : v >= 90 ? (dark ? 'bg-sprout-400' : 'bg-leaf-600') : dark ? 'bg-leaf-700' : 'bg-leaf-200'}`}
            style={{ height: `${Math.max(6, v * 0.85)}px` }} />
          <span className={`font-mono text-[10px] ${dark ? 'text-leaf-200' : 'text-stone-500'}`}>{m[0]}</span>
        </div>
      ))}
    </div>
  )
}

export function DashboardPreview() {
  return (
    <div className="relative">
      <div className="rounded-2xl border border-white/10 bg-white p-4 shadow-2xl shadow-black/30 sm:p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-display text-sm font-semibold text-forest-900">Oyo North Plot</p>
            <p className="text-xs text-stone-500">20 ha · Maize · 7.85°N 3.93°E</p>
          </div>
          <span className="rounded-full bg-leaf-50 px-2 py-0.5 text-[11px] font-semibold text-leaf-700">Live data</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-forest-900 p-3">
            <p className="text-[11px] text-leaf-200">Estimated yield</p>
            <p className="font-display text-2xl font-bold text-sprout-400">3.88 <span className="text-sm">t/ha</span></p>
            <p className="font-mono text-[10px] text-leaf-200">range 2.6 to 5.0</p>
          </div>
          <div className="rounded-xl bg-soil-100 p-3">
            <p className="text-[11px] text-soil-700">Best planting window</p>
            <p className="font-display text-base font-bold leading-tight text-soil-900">mid-Mar → mid-Aug</p>
            <p className="font-mono text-[10px] text-soil-700">25 yrs climate data</p>
          </div>
        </div>
        <div className="mt-4">
          <p className="mb-2 text-[11px] font-medium text-stone-600">Expected outcome by planting month</p>
          <MiniCalendar />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3 text-xs">
          <span className="font-semibold text-stone-500">Risks:</span>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">Acidic soil</span>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">Fall armyworm</span>
        </div>
      </div>
      <div className="absolute -right-3 -top-5 hidden rounded-xl bg-sun-400 px-3 py-2 shadow-lg sm:block">
        <p className="font-mono text-[10px] font-medium text-soil-900">ADVISOR</p>
        <p className="text-xs font-semibold text-soil-900">“Plant after 20 to 25 mm of rain.”</p>
      </div>
    </div>
  )
}
