import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import Site from './Site'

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
