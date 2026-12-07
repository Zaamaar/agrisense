import { FieldContours } from './Visuals.jsx'

export default function PageHeader({ eyebrow, title, children }) {
  return (
    <section className="relative overflow-hidden bg-forest-900 text-white">
      <FieldContours className="absolute inset-0 h-full w-full opacity-70" />
      <div className="container-page relative py-16 sm:py-20">
        <p className="eyebrow text-sprout-400">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">{title}</h1>
        {children && <div className="mt-4 max-w-2xl text-lg leading-relaxed text-leaf-100">{children}</div>}
      </div>
    </section>
  )
}
