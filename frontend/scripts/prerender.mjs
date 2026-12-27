// Runs after `vite build`. Writes the real content of each public page into its own HTML file, so
// crawlers, link previews and visitors without JavaScript see the page instead of an empty shell.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const SSR = join(ROOT, 'dist-ssr')

const PAGES = {
  '/': 'index.html',
  '/about': 'about/index.html',
  '/pricing': 'pricing/index.html',
  '/contact': 'contact/index.html',
  '/privacy': 'privacy/index.html',
  '/terms': 'terms/index.html',
  '/404': '404.html', // Vercel serves this, with a 404 status, for unknown URLs
}

const escapeHtml = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

/** Replaces exactly one match, and fails the build if index.html no longer has it. */
function replaceOne(html, pattern, replacement) {
  const count = html.match(new RegExp(pattern, 'g'))?.length ?? 0
  if (count !== 1) throw new Error(`prerender: expected one match for ${pattern} in index.html, found ${count}`)
  return html.replace(pattern, () => replacement)
}

function applySeo(html, { title, canonical, metas }) {
  let out = replaceOne(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
  out = replaceOne(out, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${escapeHtml(canonical)}" />`)
  for (const [attr, key, content] of metas) {
    out = replaceOne(out, new RegExp(`<meta ${attr}="${key}"[^>]*>`), `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`)
  }
  return out
}

async function write(file, html) {
  const target = join(DIST, file)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, html)
  console.log(`prerendered ${file} (${(html.length / 1024).toFixed(1)} kB)`)
}

const template = await readFile(join(DIST, 'index.html'), 'utf8')
const { render } = await import(new URL('../dist-ssr/entry-server.js', import.meta.url))

// The dashboard needs JavaScript, so it keeps the empty shell and its <noscript> message.
await write('app/index.html', replaceOne(template, /<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex, nofollow" />'))

for (const [path, file] of Object.entries(PAGES)) {
  const { html, seo } = render(path)
  let page = applySeo(template, seo)
  page = replaceOne(page, /<noscript>[\s\S]*?<\/noscript>\s*/, '')
  page = replaceOne(page, /<div id="root"><\/div>/, `<div id="root" data-prerendered="${path}">${html}</div>`)
  await write(file, page)
}

await rm(SSR, { recursive: true })
