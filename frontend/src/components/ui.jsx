export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex items-center gap-3 py-10 text-stone-500" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-leaf-200 border-t-leaf-600" />
      {label}
    </div>
  )
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
      {message}
      {onRetry && (
        <button onClick={onRetry} className="ml-3 font-semibold underline">Try again</button>
      )}
    </div>
  )
}

const LEVEL = {
  high: 'bg-red-100 text-red-800 ring-red-200',
  medium: 'bg-amber-100 text-amber-800 ring-amber-200',
  low: 'bg-sky-100 text-sky-800 ring-sky-200',
  info: 'bg-stone-100 text-stone-700 ring-stone-200',
}

export function Badge({ level, children }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-semibold capitalize ring-1 ${LEVEL[level] ?? LEVEL.info}`}>
      {children ?? level}
    </span>
  )
}

export function SectionTitle({ children, hint }) {
  return (
    <div className="mb-3">
      <h2 className="text-base font-semibold text-stone-900">{children}</h2>
      {hint && <p className="text-xs text-stone-500">{hint}</p>}
    </div>
  )
}

export function Stat({ label, value, sub }) {
  return (
    <div className="card">
      <p className="text-xs font-medium uppercase tracking-wide text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-leaf-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-stone-500">{sub}</p>}
    </div>
  )
}
