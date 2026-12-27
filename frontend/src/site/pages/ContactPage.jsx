import { useState } from 'react'
import { useSeo } from '../seo.js'
import { api } from '../../api.js'
import PageHeader from '../PageHeader.jsx'
import { COMPANY } from '../company.js'
import { IconCheck, IconMail, IconMapPin, IconUsers } from '../Icons.jsx'

const TOPICS = [
  ['demo', 'Book a demo'],
  ['pilot', 'Join the pilot'],
  ['partnership', 'Partnership or investment'],
  ['support', 'Help using Farm with Plotly'],
  ['other', 'Something else'],
]

const EMPTY = { name: '', email: '', organisation: '', topic: 'demo', message: '', website: '' }

export default function ContactPage() {
  useSeo({ title: 'Contact us', path: '/contact', description: 'Book a demo, join the Farm with Plotly pilot or ask us anything. Email contact@farmwithplotly.com.' })
  const [form, setForm] = useState(EMPTY)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    setError(null)
    try {
      await api.contact({ ...form, organisation: form.organisation || null, website: form.website || null })
      setStatus('sent')
      setForm(EMPTY)
    } catch (err) {
      setError(err.message)
      setStatus('idle')
    }
  }

  return (
    <>
      <PageHeader eyebrow="Contact" title="Let's talk about your farms">
        Book a demo, join the pilot or ask us anything. We reply within two working days.
      </PageHeader>
      <section className="container-page grid gap-10 py-16 lg:grid-cols-[1fr_1.5fr]">
        <div className="space-y-6">
          {[
            { icon: IconUsers, title: 'Pilot partners', text: 'Cooperatives, commercial farms and lenders who want to help validate the model with real harvest data.' },
            { icon: IconMapPin, title: 'Where we are', text: `Based in ${COMPANY.city}, working with farms across the country.` },
            COMPANY.email && { icon: IconMail, title: 'Email', text: COMPANY.email, href: `mailto:${COMPANY.email}` },
          ].filter(Boolean).map(({ icon: Icon, title, text, href }) => (
            <div key={title} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-soil-100 text-soil-700"><Icon /></span>
              <div>
                <h2 className="font-semibold text-forest-900">{title}</h2>
                {href ? <a href={href} className="text-sm text-leaf-600 underline">{text}</a> : <p className="text-sm text-stone-600">{text}</p>}
              </div>
            </div>
          ))}
        </div>

        <div className="card p-6 sm:p-8">
          {status === 'sent' ? (
            <div className="py-10 text-center" role="status">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-leaf-50 text-leaf-600"><IconCheck className="h-7 w-7" /></span>
              <h2 className="mt-4 text-2xl font-bold text-forest-900">Message received</h2>
              <p className="mt-2 text-stone-600">Thank you. We'll get back to you within two working days.</p>
              <button className="btn-ghost mt-6" onClick={() => setStatus('idle')}>Send another message</button>
            </div>
          ) : (
            <form method="post" onSubmit={submit} className="space-y-4">
              <noscript>
                <p className="rounded-lg bg-soil-100 p-3 text-sm text-soil-900">
                  This form needs JavaScript. You can email us at {COMPANY.email} instead.
                </p>
              </noscript>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="c-name">Your name *</label>
                  <input id="c-name" className="input" required maxLength={120} value={form.name} onChange={set('name')} autoComplete="name" />
                </div>
                <div>
                  <label className="label" htmlFor="c-email">Email *</label>
                  <input id="c-email" className="input" type="email" required maxLength={200} value={form.email} onChange={set('email')} autoComplete="email" />
                </div>
                <div>
                  <label className="label" htmlFor="c-org">Farm or organisation</label>
                  <input id="c-org" className="input" maxLength={160} value={form.organisation} onChange={set('organisation')} autoComplete="organization" />
                </div>
                <div>
                  <label className="label" htmlFor="c-topic">What's it about?</label>
                  <select id="c-topic" className="input" value={form.topic} onChange={set('topic')}>
                    {TOPICS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label" htmlFor="c-msg">Message *</label>
                <textarea id="c-msg" className="input" rows={6} required minLength={10} maxLength={5000} value={form.message} onChange={set('message')}
                  placeholder="Tell us about your farms: location, crops, hectares…" />
              </div>
              <div className="hidden" aria-hidden="true">
                <label htmlFor="c-web">Website</label>
                <input id="c-web" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
              </div>
              {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
              <p className="text-xs text-stone-500">
                By sending this form you agree that we may use your details to reply. See our <a className="underline" href="/privacy">privacy policy</a>.
              </p>
              <button className="btn-primary w-full py-3 sm:w-auto" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}</button>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
