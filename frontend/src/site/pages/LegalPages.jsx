// Have a qualified Nigerian lawyer review both documents before public launch.
// Sections are [heading, body] pairs, not rendered lists, so jsx-key does not apply.
/* oxlint-disable react/jsx-key */
import { Link } from 'react-router-dom'
import PageHeader from '../PageHeader.jsx'
import { COMPANY } from '../company.js'
import { useSeo } from '../seo.js'

function LegalDoc({ eyebrow, title, sections }) {
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title}>
        <p className="text-base">Last updated: {COMPANY.lastUpdated}</p>
      </PageHeader>
      <div className="container-page grid gap-10 py-16 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Contents" className="hidden lg:block">
          <div className="sticky top-24">
            <p className="eyebrow mb-3 text-stone-500">Contents</p>
            <ol className="space-y-2 text-sm">
              {sections.map(([h], i) => (
                <li key={h}><a href={`#${slug(h)}`} className="text-stone-600 hover:text-leaf-700">{i + 1}. {h}</a></li>
              ))}
            </ol>
          </div>
        </nav>
        <article className="max-w-3xl space-y-10">
          {sections.map(([h, body], i) => (
            <section key={h} id={slug(h)} className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-forest-900">{i + 1}. {h}</h2>
              <div className="mt-3 space-y-3 leading-relaxed text-stone-700 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">{body}</div>
            </section>
          ))}
        </article>
      </div>
    </>
  )
}

export function PrivacyPage() {
  useSeo({ title: 'Privacy policy', path: '/privacy', description: 'How Farm with Plotly collects, uses and protects personal data, in line with the Nigeria Data Protection Act 2023.' })
  return (
    <LegalDoc eyebrow="Legal" title="Privacy policy" sections={[
      ['About this policy', <p>This policy explains how Farm with Plotly ("we", "us") collects and uses your personal data
        when you use our website and dashboard. We handle personal data in line with the Nigeria Data Protection Act 2023.</p>],
      ['What we collect', <>
        <ul>
          <li><b>Farm information</b> you enter: farm name, owner or manager name, location coordinates, size, crop, planting date,
            irrigation, soil test results, fertiliser plans and notes.</li>
          <li><b>Contact form details</b>: your name, email address, organisation and message.</li>
          <li><b>Technical data</b>: basic server logs (such as IP address, browser type and time of request) needed to run and secure the service.</li>
        </ul>
        <p>We do not ask for passwords, bank details or identity documents through this website.</p>
      </>],
      ['How we use it', <ul>
        <li>To generate farm reports: planting windows, yield estimates, risks and recommendations.</li>
        <li>To reply to your enquiries and run our pilot programme.</li>
        <li>To improve our models, for example by comparing estimates with actual harvests that pilot partners choose to share.</li>
        <li>To keep the service secure and working.</li>
      </ul>],
      ['Legal basis', <p>We rely on your consent (for example when you submit the contact form), on performing our service at your request,
        and on our legitimate interest in running, securing and improving Farm with Plotly. You can withdraw consent at any time.</p>],
      ['Who we share it with', <>
        <p>We do not sell personal data. To build a report we send the farm's coordinates (never your name) to our weather data providers
          (NASA POWER and Open-Meteo). Our hosting providers process data on our behalf under contract.</p>
        <p>We may disclose data where required by law or to protect our rights and users.</p>
      </>],
      ['International transfers', <p>Some providers may process data outside Nigeria. Where they do, we take steps required by
        the Nigeria Data Protection Act to make sure your data stays protected.</p>],
      ['How long we keep it', <p>Farm records are kept while you use the service and deleted on request. Contact messages are kept for up to
        24 months. Logs are kept for a short period for security.</p>],
      ['Your rights', <>
        <p>You have the right to access, correct, delete or move your personal data, to object to or restrict processing, and to withdraw
          consent. To use these rights, email <a className="text-leaf-600 underline" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> or use our <Link className="text-leaf-600 underline" to="/contact">contact page</Link>. You may also complain to the Nigeria Data Protection Commission.</p>
      </>],
      ['Security', <p>We use reasonable technical and organisational measures to protect your data. No system is perfectly secure, so please
        do not put sensitive personal information in farm notes.</p>],
      ['Children', <p>Farm with Plotly is not intended for children under 18, and we do not knowingly collect their data.</p>],
      ['Changes', <p>We may update this policy. We will change the date at the top and, for significant changes, tell users on the website.</p>],
      ['Contact', <p>Questions about privacy? Email <a className="text-leaf-600 underline" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> or use our <Link className="text-leaf-600 underline" to="/contact">contact page</Link>.</p>],
    ]} />
  )
}

export function TermsPage() {
  const C = COMPANY
  useSeo({ title: 'Terms and conditions', path: '/terms', description: 'The terms for using the Farm with Plotly website and farm dashboard.' })
  return (
    <LegalDoc eyebrow="Legal" title="Terms & conditions" sections={[
      ['About these terms', <p>These terms govern your use of the {C.brand} website and dashboard.
        By using {C.brand} you agree to them. If you do not agree, please do not use the service.</p>],
      ['The service', <p>{C.brand} provides agricultural decision support information, such as planting windows, soil suitability,
        weather summaries, yield estimates, risks and recommendations. It is generated from public data sources and the information you enter.
        During the pilot phase the service is provided free of charge and features may change.</p>],
      ['Estimates are not guarantees', <>
        <p><b>Please read this section carefully.</b> Weather forecasts, climate data, soil information and yield estimates are uncertain.
          {` ${C.brand}`}'s outputs are planning estimates from a model that is still being validated. They are not guarantees of any
          weather, yield, price or financial result.</p>
        <p>You remain responsible for your farming, lending and business decisions. Where appropriate, confirm advice with a qualified
          agronomist or agricultural extension officer.</p>
      </>],
      ['Your responsibilities', <ul>
        <li>Give accurate information about your farms, as far as you know it.</li>
        <li>Only enter information you have the right to share.</li>
        <li>Do not misuse the service: no attempts to break, overload, scrape at scale or gain unauthorised access to it.</li>
      </ul>],
      ['Data sources', <p>The service uses third-party data, including NASA POWER, Open-Meteo and OpenStreetMap. We are not responsible
        for errors in, or interruptions to, those sources. Attribution is shown where required.</p>],
      ['Intellectual property', <p>The {C.brand} name, logo, design and software belong to {C.brand} or its licensors. You keep ownership
        of the farm data you enter and give us a licence to use it to provide and improve the service, as described in our
        <Link className="text-leaf-600 underline" to="/privacy"> privacy policy</Link>.</p>],
      ['Availability', <p>We aim to keep {C.brand} available but do not promise uninterrupted service. We may change, suspend or end
        features, especially during the pilot.</p>],
      ['Limitation of liability', <p>To the extent permitted by law, {C.brand} is not liable for indirect or consequential losses,
        or for losses from crop failure, weather, yields, prices or decisions made using the service. Nothing in these terms limits
        liability that cannot be limited under Nigerian law.</p>],
      ['Governing law', <p>These terms are governed by the laws of the Federal Republic of Nigeria. Disputes will be handled by the
        courts of Nigeria.</p>],
      ['Changes', <p>We may update these terms. The date at the top shows the latest version. Continuing to use the service after a
        change means you accept the updated terms.</p>],
      ['Contact', <p>Questions about these terms? Email <a className="text-leaf-600 underline" href={`mailto:${C.email}`}>{C.email}</a> or use our <Link className="text-leaf-600 underline" to="/contact">contact page</Link>.</p>],
    ]} />
  )
}
