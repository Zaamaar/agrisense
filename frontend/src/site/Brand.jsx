export function LogoMark({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#3B712C" />
      <path d="M16 25V13" stroke="#FAF6F0" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 17c-4.5 0-7-2.6-7-7 4.5 0 7 2.6 7 7Z" fill="#B5E35A" />
      <path d="M16 15c0-4.4 2.5-7 7-7 0 4.4-2.5 7-7 7Z" fill="#E9B949" />
      <circle cx="9" cy="24" r="1.4" fill="#B5E35A" />
      <circle cx="23" cy="24" r="1.4" fill="#B5E35A" />
      <path d="M9 24h14" stroke="#B5E35A" strokeWidth="1" strokeDasharray="1.5 2" />
    </svg>
  )
}

export function Logo({ dark = false }) {
  return (
    <span className={`flex items-center gap-2 font-display text-lg font-bold tracking-tight ${dark ? 'text-white' : 'text-forest-900'}`}>
      <LogoMark /> Farm with Plotly
    </span>
  )
}
