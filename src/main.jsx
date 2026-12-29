import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
// Prerendered pages need their layout even before the page's JavaScript loads.
import './components/Gallery.css'
import './components/ContactForm.css'
import Site from './Site'
import { canMeasure } from './lib/measurement'

if (import.meta.env.PROD && canMeasure(window.location, navigator)) {
  // Analytics is optional. Loading it must never delay opening the shop or a gallery.
  import('./lib/startMeasurement').catch(() => {})
}

const root = document.getElementById('root')
const path = window.location.pathname.replace(/\/+$/, '')
const page = path === '/shop' || path === '/shop.html' ? import('./Shop.jsx') : import('./App.jsx')

page.then(
  (module) => {
    const Page = module.default
    const site = (
      <Site>
        <Page />
      </Site>
    )
    if (root.hasChildNodes()) hydrateRoot(root, site)
    else createRoot(root).render(site)
  },
  () => {
    // Keep the readable page if an old cached page refers to a retired bundle.
    const retry = document.createElement('button')
    retry.type = 'button'
    retry.textContent = 'Interactive features did not load. Retry'
    retry.onclick = () => window.location.reload()
    root.prepend(retry)
  }
)
