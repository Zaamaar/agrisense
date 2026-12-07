import { Link } from 'react-router-dom'
import { useSeo } from '../seo.js'
import PageHeader from '../PageHeader.jsx'
import { IconCheck } from '../Icons.jsx'

const PLANS = [
  {
    name: 'Farmer', price: 'Free', note: 'during the pilot', cta: 'Start now', to: '/app/farms/new', featured: false,
    features: ['Unlimited farm reports', 'Planting calendar & yield range', 'Risks & recommendations', 'Farm advisor'],
  },
  {
    name: 'Cooperative', price: 'Pilot partner', note: 'free while we validate together', cta: 'Apply for the pilot', to: '/contact', featured: true,
    features: ['Everything in Farmer', 'Manage many member farms', 'Help capturing harvest records', 'Direct support from our team'],
  },
  {
    name: 'Lender & enterprise', price: 'Custom', note: 'priced on portfolio size', cta: 'Talk to us', to: '/contact', featured: false,
    features: ['Portfolio-level risk view', 'Exportable reports', 'Data integration', 'Service-level agreement'],
  },
]

export default function PricingPage() {
  useSeo({ title: 'Pricing', path: '/pricing', description: 'Farm with Plotly is free for farmers during our pilot. Pilot partnerships for cooperatives and custom plans for agricultural lenders.' })
  return (
    <>
      <PageHeader eyebrow="Pricing" title="Free for farmers while we prove it works">
        We are in our pilot phase. Farmers use Farm with Plotly at no cost while we validate our estimates against real harvests.
      </PageHeader>
      <section className="container-page py-20">
        <div className="grid gap-6 lg:grid-cols-3">
          {PLANS.map((p) => (
            <div key={p.name} className={`flex flex-col rounded-3xl p-8 ${p.featured ? 'bg-forest-900 text-white shadow-xl ring-2 ring-sprout-400' : 'border border-soil-200 bg-white'}`}>
              {p.featured && <span className="eyebrow mb-3 w-fit rounded-full bg-sprout-400 px-3 py-1 text-forest-900">Now recruiting</span>}
              <h2 className={`text-xl font-semibold ${p.featured ? '' : 'text-forest-900'}`}>{p.name}</h2>
              <p className={`mt-4 font-display text-4xl font-bold ${p.featured ? 'text-sprout-400' : 'text-forest-900'}`}>{p.price}</p>
              <p className={`mt-1 text-sm ${p.featured ? 'text-leaf-100' : 'text-stone-500'}`}>{p.note}</p>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <IconCheck className={`h-5 w-5 shrink-0 ${p.featured ? 'text-sprout-400' : 'text-leaf-600'}`} />{f}
                  </li>
                ))}
              </ul>
              <Link to={p.to} className={`btn mt-8 py-3 ${p.featured ? 'bg-sprout-400 text-forest-900 hover:bg-[#c6ec7a]' : 'bg-leaf-600 text-white hover:bg-leaf-700'}`}>{p.cta}</Link>
            </div>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-stone-500">
          Paid plans will be announced before the pilot ends. Pilot partners get advance notice and preferential terms.
        </p>
      </section>
    </>
  )
}
