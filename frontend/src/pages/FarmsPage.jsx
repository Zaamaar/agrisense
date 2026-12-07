import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { ErrorBox, Spinner } from '../components/ui.jsx'

export default function FarmsPage() {
  const [farms, setFarms] = useState(null)
  const [error, setError] = useState(null)

  const fetchFarms = () => api.listFarms().then(setFarms).catch((e) => setError(e.message))
  const load = () => {
    setError(null)
    fetchFarms()
  }
  useEffect(() => {
    fetchFarms()
  }, [])

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-leaf-900">Your farms</h1>
          <p className="text-sm text-stone-600">Planting windows, weather risks and yield estimates for each farm.</p>
        </div>
        <Link to="/app/farms/new" className="btn-primary">+ Add farm</Link>
      </div>

      {error && <ErrorBox message={error} onRetry={load} />}
      {!farms && !error && <Spinner />}

      {farms?.length === 0 && (
        <div className="card flex flex-col items-center py-14 text-center">
          <span className="text-5xl" aria-hidden>🌱</span>
          <h2 className="mt-3 text-lg font-semibold">No farms yet</h2>
          <p className="mt-1 max-w-md text-sm text-stone-600">
            Add your first farm: pin it on the map, enter the size, planting date and any soil test results you have.
          </p>
          <Link to="/app/farms/new" className="btn-primary mt-5">Add your first farm</Link>
        </div>
      )}

      {farms?.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {farms.map((f) => (
            <li key={f.id}>
              <Link to={`/app/farms/${f.id}`} className="card block transition hover:border-leaf-500 hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold text-stone-900">{f.name}</h2>
                  <span className="rounded-full bg-leaf-50 px-2 py-0.5 text-xs font-medium capitalize text-leaf-700">{f.crop}</span>
                </div>
                {f.owner_name && <p className="text-sm text-stone-500">{f.owner_name}</p>}
                <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                  <div><dt className="text-xs text-stone-500">Size</dt><dd className="font-medium">{f.hectares} ha</dd></div>
                  <div><dt className="text-xs text-stone-500">Planting</dt><dd className="font-medium">{f.planting_date}</dd></div>
                  <div><dt className="text-xs text-stone-500">Variety</dt><dd className="font-medium capitalize">{f.maturity_class} maturity</dd></div>
                  <div><dt className="text-xs text-stone-500">Location</dt><dd className="font-medium">{f.latitude.toFixed(2)}, {f.longitude.toFixed(2)}</dd></div>
                </dl>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
