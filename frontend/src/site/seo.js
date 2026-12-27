import { useEffect } from 'react'

export const SITE_URL = 'https://farmwithplotly.com'
export const SITE_NAME = 'Farm with Plotly'
const DEFAULT_DESCRIPTION =
  'Know when to plant and plan what you will harvest. Farm with Plotly turns climate records, weather forecasts and soil data into planting plans and yield estimates for farms in Nigeria.'

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function buildSeo({ title, description = DEFAULT_DESCRIPTION, path = '/', noindex = false }) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | Know when to plant, plan what you'll harvest`
  const url = SITE_URL + path
  return {
    title: fullTitle,
    canonical: url,
    metas: [
      ['name', 'description', description],
      ['name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'],
      ['property', 'og:title', fullTitle],
      ['property', 'og:description', description],
      ['property', 'og:url', url],
      ['name', 'twitter:title', fullTitle],
      ['name', 'twitter:description', description],
    ],
  }
}

// Effects don't run while prerendering, so the page's tags are kept here for entry-server.jsx to collect.
let serverSeo = null
function recordServerSeo(options) {
  serverSeo = buildSeo(options)
}
export function takeServerSeo() {
  const seo = serverSeo
  serverSeo = null
  return seo
}

/** Per-page title, description, canonical URL and social tags, in the browser and in the prerendered HTML. */
export function useSeo({ title, description, path, noindex }) {
  if (import.meta.env.SSR) recordServerSeo({ title, description, path, noindex })
  useEffect(() => {
    const seo = buildSeo({ title, description, path, noindex })
    document.title = seo.title
    seo.metas.forEach((meta) => setMeta(...meta))
    setCanonical(seo.canonical)
  }, [title, description, path, noindex])
}
