import { Link } from 'react-router-dom'
import PageHeader from '../PageHeader.jsx'
import { IconDatabase, IconShield, IconSprout, IconUsers } from '../Icons.jsx'

const VALUES = [
  { icon: IconShield, title: 'Honest by default', text: 'We show ranges, sources and assumptions. If we do not know, we say so.' },
  { icon: IconSprout, title: 'Farmers first', text: 'Built for the phone in a farmer\'s pocket: plain language, fast pages, no jargon.' },
  { icon: IconDatabase, title: 'Open data, owned insight', text: 'We build on open public data and keep our methods documented and reviewable.' },
  { icon: IconUsers, title: 'Proven in the field', text: 'A model is only good if it matches real harvests. We validate with pilot farms before we claim accuracy.' },
]

const ROADMAP = [
  { stage: 'Now', title: 'Working MVP', text: 'Maize intelligence for Nigeria: planting windows, soil scoring, yield ranges, risks and an advisor.' },
  { stage: 'Next', title: 'Field validation', text: 'Collect planting and harvest records from pilot farms, calibrate the model, add cassava, rice and soybeans.' },
  { stage: 'Later', title: 'Platform', text: 'Satellite crop-health monitoring, multi-farm dashboards for cooperatives and portfolio views for lenders.' },
]

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About us" title="Helping African agriculture plan with data, not guesswork">
        AgriSense is an agricultural technology company starting in Nigeria. We turn climate, weather and soil data into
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
            We started with maize in Nigeria — an important food and commercial crop with a clear planting decision —
            and we are building outwards from there, one crop and one region at a time.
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

      <section id="methodology" className="container-page scroll-mt-20 py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow text-leaf-600">Methodology</p>
            <h2 className="mt-3 text-3xl font-bold text-forest-900">How the numbers are made</h2>
            <p className="mt-4 text-stone-600">
              Our full methodology is public, so agronomists can review it and partners can trust it.
            </p>
            <a href="https://github.com/Zaamaar/agrisense/blob/main/docs/METHODOLOGY.md" target="_blank" rel="noreferrer"
              className="btn-ghost mt-6">Read the methodology ↗</a>
          </div>
          <div className="rounded-2xl bg-forest-900 p-6 font-mono text-sm leading-7 text-leaf-100 sm:p-8">
            <p className="text-sprout-400">yield =</p>
            <p className="pl-4">attainable yield for the variety</p>
            <p className="pl-4">× soil suitability <span className="text-leaf-200/60">(pH, texture, organic carbon)</span></p>
            <p className="pl-4">× season rainfall <span className="text-leaf-200/60">(vs. crop water need)</span></p>
            <p className="pl-4">× establishment rain <span className="text-leaf-200/60">(first 30 days)</span></p>
            <p className="pl-4">× temperature &amp; heat at flowering</p>
            <p className="pl-4">× nitrogen fertiliser</p>
            <p className="pl-4">× typical field losses</p>
            <p className="mt-3 text-sun-400">→ shown as a likely range with a confidence level</p>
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
        <h2 className="text-3xl font-bold text-forest-900">Want to pilot AgriSense on your farms?</h2>
        <p className="mx-auto mt-3 max-w-xl text-stone-600">We are looking for farms, cooperatives and lenders to help validate the model with real harvest data.</p>
        <Link to="/contact" className="btn-primary mt-6 px-5 py-3 text-base">Become a pilot partner</Link>
      </section>
    </>
  )
}
