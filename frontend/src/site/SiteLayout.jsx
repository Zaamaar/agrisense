import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Logo } from './Brand.jsx'
import { IconMenu, IconX } from './Icons.jsx'

const YEAR = new Date().getFullYear()

const NAV = [
  { to: '/#features', label: 'Product' },
  { to: '/#how-it-works', label: 'How it works' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

function Header() {
  const [open, setOpen] = useState(false)
  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-soil-100 text-forest-900' : 'text-stone-600 hover:text-forest-900'}`
  return (
    <header className="sticky top-0 z-40 border-b border-soil-200/70 bg-soil-50/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" aria-label="Farm with Plotly home" onClick={() => setOpen(false)}><Logo /></Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV.map((n) => n.to.includes('#')
            ? <Link key={n.to} to={n.to} className={linkClass({ isActive: false })}>{n.label}</Link>
            : <NavLink key={n.to} to={n.to} end className={linkClass}>{n.label}</NavLink>)}
        </nav>
        <div className="hidden md:block">
          <Link to="/app" className="btn-primary">Open dashboard</Link>
        </div>
        <button type="button" className="rounded-lg p-2 text-forest-900 md:hidden" aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? <IconX /> : <IconMenu />}
        </button>
      </div>
      {open && (
        <nav className="container-page flex flex-col gap-1 border-t border-soil-200 pb-4 pt-2 md:hidden" aria-label="Mobile">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-base font-medium text-stone-700 hover:bg-soil-100">{n.label}</Link>
          ))}
          <Link to="/app" onClick={() => setOpen(false)} className="btn-primary mt-2 py-3">Open dashboard</Link>
        </nav>
      )}
    </header>
  )
}

function Footer() {
  const col = 'flex flex-col gap-2 text-sm'
  const a = 'text-leaf-200 hover:text-white'
  return (
    <footer className="bg-forest-900 text-soil-100">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-leaf-200">
            Farm intelligence for planting decisions. Climate, weather and soil data turned into clear advice for farmers,
            cooperatives and agricultural lenders.
          </p>
          <p className="eyebrow mt-6 text-sprout-400">Built in Nigeria · for Africa</p>
        </div>
        <div className={col}>
          <p className="font-display font-semibold text-white">Product</p>
          <Link className={a} to="/#features">Features</Link>
          <Link className={a} to="/#how-it-works">How it works</Link>
          <Link className={a} to="/pricing">Pricing</Link>
          <Link className={a} to="/app">Dashboard</Link>
        </div>
        <div className={col}>
          <p className="font-display font-semibold text-white">Company</p>
          <Link className={a} to="/about">About</Link>
          <Link className={a} to="/contact">Contact</Link>
          <a className={a} href="mailto:contact@farmwithplotly.com">contact@farmwithplotly.com</a>
        </div>
        <div className={col}>
          <p className="font-display font-semibold text-white">Legal</p>
          <Link className={a} to="/privacy">Privacy policy</Link>
          <Link className={a} to="/terms">Terms &amp; conditions</Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-leaf-200 sm:flex-row sm:justify-between">
          <p suppressHydrationWarning>© {YEAR} Farm with Plotly. All rights reserved.</p>
          <p>Climate data courtesy of NASA POWER · Forecasts by Open-Meteo · Maps © OpenStreetMap contributors</p>
        </div>
      </div>
    </footer>
  )
}

export default function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  )
}
