import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import AssetErrorBoundary from './components/AssetErrorBoundary'

const App = lazy(() => import('./App.jsx'))
const Shop = lazy(() => import('./Shop.jsx'))

const normalizePath = (path) => {
  if (!path) return '/'
  const trimmed = path.replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

const pathname = normalizePath(window.location.pathname)
const isShopRoute = pathname === '/shop'
document.title = 'WavyThought_Codex'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AssetErrorBoundary label="page" onRetry={() => window.location.reload()}>
      <Suspense
        fallback={
          <div
            className="flex min-h-screen items-center justify-center px-6 text-center text-sm uppercase tracking-[0.3em]"
            role="status"
          >
            Loading WavyThought...
          </div>
        }
      >
        {isShopRoute ? <Shop /> : <App />}
      </Suspense>
    </AssetErrorBoundary>
  </StrictMode>
)
