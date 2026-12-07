import { Link } from 'react-router-dom'
import { useSeo } from '../seo.js'
import { CropRows, DashboardPreview, FieldContours, MiniCalendar } from '../Visuals.jsx'
import {
  IconArrow, IconBank, IconCalendar, IconChart, IconChat, IconCheck, IconCloudRain, IconDatabase,
  IconLayers, IconMapPin, IconShield, IconSprout, IconUsers, IconX,
} from '../Icons.jsx'

const QUESTIONS = [
  'Is this a good time to plant?',
  'Will the rains support this crop?',
  'Is my soil suitable?',
  'What yield can I reasonably expect?',
  'What risks should I prepare for?',
]

const FEATURES = [
  { icon: IconMapPin, title: 'Farm profiles', text: 'Pin each farm on a map with its size, variety, planting date, irrigation and soil test results.' },
  { icon: IconCloudRain, title: 'Weather intelligence', text: '25 years of climate data for the exact location, the last 30 days of observed rain, and a 16-day forecast.' },
  { icon: IconLayers, title: 'Soil intelligence', text: 'pH, texture and organic carbon scored for the crop, with clear notes on what each value means.' },
  { icon: IconCalendar, title: 'Planting calendar', text: 'See the expected outcome for planting in every month of the year, and the best window for your land.' },
  { icon: IconChart, title: 'Yield estimates', text: 'A likely range in tonnes per hectare and in total tonnes, with every factor that raised or lowered it.' },
  { icon: IconChat, title: 'Farm advisor', text: 'Ask questions in plain language. Answers come only from your farm data, and each one says where it came from.' },
]

const STEPS = [
  { n: '01', title: 'Add your farm', text: 'Drop a pin, enter hectares and planting date. If you have a soil test, add it too. It’s optional.' },
  { n: '02', title: 'We gather the data', text: 'Farm with Plotly pulls climate history, recent rainfall and the forecast for that exact spot, then scores soil and season.' },
  { n: '03', title: 'Get your plan', text: 'Your planting window, yield range, risks and practical advice, all on one page that works on any phone.' },
]

const AUDIENCES = [
  { icon: IconSprout, title: 'Commercial farms', text: 'Plan planting across fields, compare plots and prepare for weather risks before they hit.' },
  { icon: IconUsers, title: 'Cooperatives', text: 'Give every member farm the same quality of advice and see risks across the whole group.' },
  { icon: IconBank, title: 'Agricultural lenders', text: 'Understand the expected production and the climate risk behind each loan, with the method shown.' },
]

const FAQ = [
  ['Is Farm with Plotly free?', 'Yes, during our pilot phase. Farmers in the pilot use it at no cost. See the pricing page for our plans for cooperatives and lenders.'],
  ['Which crops do you support?', 'Maize today. Cassava, rice and soybeans are next. We add a crop only once its rules have been written up and reviewed.'],
  ['How accurate are the yield estimates?', 'They are planning estimates from a transparent model, not guarantees. We show a likely range and a confidence level, and we are calibrating the model against real harvests from pilot farms.'],
  ['Do I need a soil test?', 'No, but it helps. Without one we use typical values, mark them as assumed and widen the range.'],
  ['Where does the weather data come from?', 'Climate history and recent observations from NASA POWER; short-term forecasts from Open-Meteo. Every report lists its sources and whether each was live, cached or unavailable.'],
  ['Does it work outside Nigeria?', 'The data covers the whole world, but our crop settings are tuned for Nigerian conditions first.'],
]

export default function HomePage() {
  useSeo({ path: '/' })
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-forest-900 text-white">
        <FieldContours className="absolute inset-0 h-full w-full" />
        <div className="container-page relative grid items-center gap-14 py-16 sm:py-24 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="eyebrow text-sprout-400">Farm intelligence · Maize · Nigeria</p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.05] sm:text-6xl">
              Know when to plant. <span className="text-sprout-400">Plan what you'll harvest.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-leaf-100">
              Farm with Plotly turns climate records, weather forecasts and soil data into a clear planting plan for every farm,
              with a yield estimate you can actually check.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/app/farms/new" className="btn bg-sprout-400 px-5 py-3 text-base text-forest-900 hover:bg-[#c6ec7a]">
                Analyse a farm for free <IconArrow className="h-5 w-5" />
              </Link>
              <Link to="/#how-it-works" className="btn border border-white/30 px-5 py-3 text-base text-white hover:bg-white/10">
                See how it works
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-leaf-100">
              {['No sign-up needed', 'Works on any phone', 'Every number explained'].map((t) => (
                <li key={t} className="flex items-center gap-2"><IconCheck className="h-4 w-4 text-sprout-400" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="mx-auto w-full max-w-md lg:max-w-none">
            <DashboardPreview />
          </div>
        </div>
        <CropRows className="relative block h-16 w-full sm:h-24" />
      </section>

      {/* Data sources strip */}
      <section className="border-b border-soil-200 bg-white">
        <div className="container-page flex flex-col items-center gap-4 py-6 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="eyebrow text-stone-500">Built on open, trusted data</p>
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-2 font-display text-sm font-semibold text-stone-600">
            <li>NASA POWER</li><li>Open-Meteo</li><li>OpenStreetMap</li><li>Your soil tests</li>
          </ul>
        </div>
      </section>

      {/* Problem */}
      <section className="container-page grid gap-12 py-20 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="eyebrow text-leaf-600">The problem</p>
          <h2 className="mt-3 text-3xl font-bold text-forest-900 sm:text-4xl">Five questions every farmer asks before planting</h2>
          <p className="mt-4 text-lg leading-relaxed text-stone-600">
            Getting these wrong costs a season: seed that fails in a false start to the rains, fertiliser washed away,
            a harvest smaller than the loan assumed. The data to answer them exists, but it is scattered and hard to read.
            Farm with Plotly brings it together for one farm at a time.
          </p>
        </div>
        <ol className="space-y-3">
          {QUESTIONS.map((q, i) => (
            <li key={q} className="flex items-center gap-4 rounded-2xl border border-soil-200 bg-white p-4 shadow-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-soil-100 font-mono text-sm font-medium text-soil-700">0{i + 1}</span>
              <span className="font-display text-lg font-semibold text-forest-900">{q}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 bg-white py-20">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow text-leaf-600">What you get</p>
            <h2 className="mt-3 text-3xl font-bold text-forest-900 sm:text-4xl">Everything you need to plan the season, on one page</h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-stone-200 bg-soil-50 p-6 transition hover:border-leaf-500 hover:bg-white hover:shadow-md">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-leaf-600 text-white"><Icon /></span>
                <h3 className="mt-4 text-lg font-semibold text-forest-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 py-20">
        <div className="container-page">
          <p className="eyebrow text-leaf-600">How it works</p>
          <h2 className="mt-3 text-3xl font-bold text-forest-900 sm:text-4xl">From a pin on the map to a planting plan in under a minute</h2>
          <div className="relative mt-12 grid gap-6 md:grid-cols-3">
            <div className="absolute left-0 right-0 top-7 hidden border-t-2 border-dashed border-leaf-200 md:block" aria-hidden="true" />
            {STEPS.map((s) => (
              <div key={s.n} className="relative">
                <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-900 font-mono text-lg font-medium text-sprout-400">{s.n}</span>
                <h3 className="mt-5 text-xl font-semibold text-forest-900">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-stone-600">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample insight */}
      <section className="bg-soil-700 py-20 text-white">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow text-sun-400">A real example</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">When to plant maize near Ibadan</h2>
            <p className="mt-4 text-lg leading-relaxed text-soil-100">
              This chart comes from a real Farm with Plotly report using 25 years of NASA climate data for one location. Plant
              between mid-March and mid-August and the rains carry the crop; plant in the dry season and the expected
              outcome drops below a fifth.
            </p>
            <ul className="mt-6 space-y-3 text-soil-100">
              {['Rainfall over the whole season compared with what maize needs',
                'Rain in the first 30 days, so seedlings establish',
                'Heat during flowering, when pollination is most at risk'].map((t) => (
                <li key={t} className="flex gap-3"><IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-sun-400" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-forest-900 p-6 shadow-xl sm:p-8">
            <div className="flex items-baseline justify-between">
              <p className="font-display text-lg font-semibold">Expected outcome by planting month</p>
              <p className="font-mono text-xs text-leaf-200">7.4°N 3.9°E</p>
            </div>
            <div className="mt-6"><MiniCalendar dark planned="" /></div>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-leaf-200">
              <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-sprout-400" /> Recommended</span>
              <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-leaf-700" /> Less suitable</span>
            </div>
          </div>
        </div>
      </section>

      {/* Audiences */}
      <section className="container-page py-20">
        <p className="eyebrow text-leaf-600">Who it's for</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-bold text-forest-900 sm:text-4xl">Built for the people who put money and work into the land</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {AUDIENCES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-soil-200 bg-white p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-soil-100 text-soil-700"><Icon /></span>
              <h3 className="mt-4 text-lg font-semibold text-forest-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Honesty */}
      <section className="bg-white py-20">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow text-leaf-600">Our promise</p>
            <h2 className="mt-3 text-3xl font-bold text-forest-900 sm:text-4xl">Honest numbers, shown with their working</h2>
            <p className="mt-4 text-lg text-stone-600">Farm decisions are too important for a black box.</p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-leaf-200 bg-leaf-50 p-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-forest-900"><IconShield className="h-6 w-6 text-leaf-600" /> What we do</h3>
              <ul className="mt-4 space-y-3 text-sm text-stone-700">
                {['Show a likely range, not a single magic number', 'Name the data source behind every figure',
                  'Mark any value we had to assume', 'Keep working when a data service goes down, and tell you when it happens'].map((t) => (
                  <li key={t} className="flex gap-3"><IconCheck className="h-5 w-5 shrink-0 text-leaf-600" />{t}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-soil-200 bg-soil-50 p-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-forest-900"><IconDatabase className="h-6 w-6 text-soil-700" /> What we won't claim</h3>
              <ul className="mt-4 space-y-3 text-sm text-stone-700">
                {['That any forecast or yield estimate is guaranteed', 'That our model is validated before it has been tested on real harvests',
                  'That AI replaces your agronomist or extension officer', 'That free data is perfect. Every source has its limits'].map((t) => (
                  <li key={t} className="flex gap-3"><IconX className="h-5 w-5 shrink-0 text-soil-500" />{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-page py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="eyebrow text-leaf-600">FAQ</p>
            <h2 className="mt-3 text-3xl font-bold text-forest-900">Questions farmers ask us</h2>
            <p className="mt-3 text-stone-600">Something else? <Link to="/contact" className="font-semibold text-leaf-600 underline">Get in touch</Link>.</p>
          </div>
          <div className="divide-y divide-soil-200 rounded-2xl border border-soil-200 bg-white">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display font-semibold text-forest-900">
                  {q}
                  <span className="text-xl text-leaf-600 transition group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-forest-900 px-6 py-14 text-center text-white sm:px-12">
          <FieldContours className="absolute inset-0 h-full w-full opacity-60" />
          <div className="relative">
            <h2 className="text-3xl font-bold sm:text-4xl">Plan your next season with data</h2>
            <p className="mx-auto mt-3 max-w-xl text-leaf-100">Add your first farm in a minute. Free during the pilot.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/app/farms/new" className="btn bg-sprout-400 px-5 py-3 text-base text-forest-900 hover:bg-[#c6ec7a]">Analyse a farm</Link>
              <Link to="/contact" className="btn border border-white/30 px-5 py-3 text-base text-white hover:bg-white/10">Talk to us about a pilot</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
