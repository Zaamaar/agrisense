import { Link } from 'react-router-dom'
import { useSeo } from '../seo.js'
import PageHeader from '../PageHeader.jsx'
import { IconDatabase, IconShield, IconSprout, IconUsers } from '../Icons.jsx'

const VALUES = [
  { icon: IconShield, title: 'Honest by default', text: 'We show ranges, sources and assumptions. If we do not know, we say so.' },
  { icon: IconSprout, title: 'Farmers first', text: 'Built for the phone in a farmer\'s pocket: plain language, fast pages, no jargon.' },
  { icon: IconDatabase, title: 'Open data, clear answers', text: 'We build on trusted public climate and weather data and turn it into plain advice.' },
  { icon: IconUsers, title: 'Proven in the field', text: 'A model is only good if it matches real harvests. We validate with pilot farms before we claim accuracy.' },
]

const ROADMAP = [
  { stage: 'Now', title: 'Working MVP', text: 'Maize intelligence for Nigeria: planting windows, soil scoring, yield ranges, risks and an advisor.' },
  { stage: 'Next', title: 'Field validation', text: 'Collect planting and harvest records from pilot farms, calibrate the model, add cassava, rice and soybeans.' },
  { stage: 'Later', title: 'Platform', text: 'Satellite crop-health monitoring, multi-farm dashboards for cooperatives and portfolio views for lenders.' },
]

export default function AboutPage() {
  useSeo({ title: 'About us', path: '/about', description: 'Farm with Plotly helps African agriculture plan with data. Our mission, values and roadmap, starting with maize in Nigeria.' })
  return (
    <>
      <PageHeader eyebrow="About us" title="Helping African agriculture plan with data, not guesswork">
        Farm with Plotly is an agricultural technology company starting in Nigeria. We turn climate, weather and soil data into
        decisions a farmer can act on.
      </PageHeader>

      <section className="container-page grid gap-12 py-20 lg:grid-cols-2">
        <div>
          <p className="eyebrow text-leaf-600">Our mission</p>
          <h2 className="mt-3 text-3xl font-bold text-forest-900">Every farm deserves the same quality of information as the biggest commercial estate</h2>
        </div>
        <div className="space-y-4 text-lg leading-relaxed text-stone-600">
          <p>
            Rain-fed farming depends on decisions made weeks before the crop is in the ground: when to plant, which
            variety, how much fertiliser, and how much to borrow. Those decisions are often made on instinct, because
            the data that could inform them is scattered, technical or expensive.
          </p>
          <p>
            We started with maize in Nigeria because it matters as both food and income, and the planting decision is clear.
            We are building outwards from there, one crop and one region at a time.
          </p>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="container-page">
          <p className="eyebrow text-leaf-600">What we believe</p>
          <h2 className="mt-3 text-3xl font-bold text-forest-900">Our values</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-stone-200 bg-soil-50 p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-leaf-600 text-white"><Icon /></span>
                <h3 className="mt-4 text-lg font-semibold text-forest-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-soil-100 py-20">
        <div className="container-page">
          <p className="eyebrow text-soil-700">Roadmap</p>
          <h2 className="mt-3 text-3xl font-bold text-forest-900">Where we are going</h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {ROADMAP.map((r, i) => (
              <li key={r.stage} className={`rounded-2xl p-6 ${i === 0 ? 'bg-forest-900 text-white' : 'border border-soil-200 bg-white'}`}>
                <p className={`eyebrow ${i === 0 ? 'text-sprout-400' : 'text-soil-700'}`}>{r.stage}</p>
                <h3 className={`mt-2 text-xl font-semibold ${i === 0 ? '' : 'text-forest-900'}`}>{r.title}</h3>
                <p className={`mt-2 text-sm leading-relaxed ${i === 0 ? 'text-leaf-100' : 'text-stone-600'}`}>{r.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page py-20 text-center">
        <h2 className="text-3xl font-bold text-forest-900">Want to pilot Farm with Plotly on your farms?</h2>
        <p className="mx-auto mt-3 max-w-xl text-stone-600">We are looking for farms, cooperatives and lenders to help validate the model with real harvest data.</p>
        <Link to="/contact" className="btn-primary mt-6 px-5 py-3 text-base">Become a pilot partner</Link>
      </section>
    </>
  )
}
