import { renderToString } from 'react-dom/server'
import { Routes, StaticRouter } from 'react-router-dom'
import { siteRoutes } from './site/routes.jsx'
import { takeServerSeo } from './site/seo.js'

/** Renders one public page to HTML at build time. Used by scripts/prerender.mjs. */
export function render(path) {
  const html = renderToString(
    <StaticRouter location={path}>
      <Routes>{siteRoutes}</Routes>
    </StaticRouter>,
  )
  return { html, seo: takeServerSeo() }
}
