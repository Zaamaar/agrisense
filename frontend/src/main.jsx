import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

const container = document.getElementById('root')
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// Public pages are prerendered at build time (scripts/prerender.mjs). Reuse that HTML only when it
// belongs to this URL; the dashboard, unknown URLs and `npm run dev` render from scratch.
const path = window.location.pathname.replace(/\/+$/, '') || '/'
if (container.dataset.prerendered === path) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
