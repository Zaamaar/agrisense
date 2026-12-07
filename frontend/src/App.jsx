import { useEffect } from 'react'
import { Link, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import FarmsPage from './pages/FarmsPage.jsx'
import FarmFormPage from './pages/FarmFormPage.jsx'
import FarmReportPage from './pages/FarmReportPage.jsx'
import SiteLayout from './site/SiteLayout.jsx'
import HomePage from './site/pages/HomePage.jsx'
import AboutPage from './site/pages/AboutPage.jsx'
import PricingPage from './site/pages/PricingPage.jsx'
import ContactPage from './site/pages/ContactPage.jsx'
import { PrivacyPage, TermsPage } from './site/pages/LegalPages.jsx'
import { Logo } from './site/Brand.jsx'
import { useSeo } from './site/seo.js'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
  return null
}

const navClass = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-leaf-700 text-white' : 'text-leaf-100 hover:bg-leaf-700/60'}`

function AppLayout() {
  const { pathname } = useLocation()
  useSeo({ title: 'Dashboard', path: pathname, noindex: true })
  return (
    <div className="min-h-screen">
      <header className="bg-forest-900 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/app" aria-label="Farm with Plotly dashboard"><Logo dark /></Link>
          <nav className="flex items-center gap-1">
            <NavLink to="/app" end className={navClass}>Farms</NavLink>
            <NavLink to="/app/farms/new" className={navClass}>Add farm</NavLink>
            <Link to="/" className="ml-2 hidden text-sm text-leaf-200 hover:text-white sm:inline">Website ↗</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-8 text-xs text-stone-500">
        Climate data: NASA POWER. Forecast: Open-Meteo. Map © OpenStreetMap contributors. Estimates are for planning
        and are not guaranteed outcomes. <Link className="underline" to="/terms">Terms</Link> ·{' '}
        <Link className="underline" to="/privacy">Privacy</Link>
      </footer>
    </div>
  )
}

function NotFound() {
  const { pathname } = useLocation()
  useSeo({ title: 'Page not found', path: pathname, noindex: true })
  return (
    <div className="container-page py-24 text-center">
      <p className="eyebrow text-leaf-600">404</p>
      <h1 className="mt-2 text-3xl font-bold text-forest-900">This field is empty</h1>
      <p className="mt-2 text-stone-600">We couldn't find that page.</p>
      <Link to="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  )
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<FarmsPage />} />
          <Route path="farms/new" element={<FarmFormPage />} />
          <Route path="farms/:id/edit" element={<FarmFormPage />} />
          <Route path="farms/:id" element={<FarmReportPage />} />
        </Route>
      </Routes>
    </>
  )
}
