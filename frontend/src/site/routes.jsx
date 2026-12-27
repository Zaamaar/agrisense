import { Route } from 'react-router-dom'
import SiteLayout from './SiteLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import PricingPage from './pages/PricingPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import { PrivacyPage, TermsPage } from './pages/LegalPages.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

/**
 * Public website routes, shared by the browser app and the build-time prerender (entry-server.jsx).
 * Nothing imported here may touch `window` or `document` while loading or rendering.
 * When you add a page, also add it to PAGES in scripts/prerender.mjs and to public/sitemap.xml.
 */
export const siteRoutes = (
  <Route element={<SiteLayout />}>
    <Route path="/" element={<HomePage />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="/pricing" element={<PricingPage />} />
    <Route path="/contact" element={<ContactPage />} />
    <Route path="/privacy" element={<PrivacyPage />} />
    <Route path="/terms" element={<TermsPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route>
)
