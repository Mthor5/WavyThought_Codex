import { StrictMode } from 'react'
import AssetErrorBoundary from './components/AssetErrorBoundary'

const Site = ({ children }) => (
  <StrictMode>
    <AssetErrorBoundary label="page" onRetry={() => window.location.reload()}>
      {children}
    </AssetErrorBoundary>
  </StrictMode>
)

export default Site
