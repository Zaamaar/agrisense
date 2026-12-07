import { Link, NavLink, Route, Routes } from 'react-router-dom'
import FarmsPage from './pages/FarmsPage.jsx'
import FarmFormPage from './pages/FarmFormPage.jsx'
import FarmReportPage from './pages/FarmReportPage.jsx'

const navClass = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-leaf-700 text-white' : 'text-leaf-100 hover:bg-leaf-700/60'}`

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="bg-leaf-900 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <span aria-hidden>🌽</span> AgriSense
          </Link>
          <nav className="flex gap-1">
            <NavLink to="/" end className={navClass}>Farms</NavLink>
            <NavLink to="/farms/new" className={navClass}>Add farm</NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          <Route path="/" element={<FarmsPage />} />
          <Route path="/farms/new" element={<FarmFormPage />} />
          <Route path="/farms/:id/edit" element={<FarmFormPage />} />
          <Route path="/farms/:id" element={<FarmReportPage />} />
          <Route path="*" element={<p className="text-stone-600">Page not found. <Link className="text-leaf-600 underline" to="/">Go to farms</Link></p>} />
        </Routes>
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-8 text-xs text-stone-500">
        Climate data: NASA POWER. Forecast: Open-Meteo. Map © OpenStreetMap contributors. Estimates are for planning
        and are not guaranteed outcomes.
      </footer>
    </div>
  )
}
