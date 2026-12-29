import { StrictMode } from 'react'
import AssetErrorBoundary from './components/AssetErrorBoundary'
import { LightsContext, useSiteLights } from './hooks/useLights'

const Site = ({ children }) => {
  const lights = useSiteLights()
  return (
    <StrictMode>
      <AssetErrorBoundary label="page" onRetry={() => window.location.reload()}>
        <LightsContext.Provider value={lights}>{children}</LightsContext.Provider>
      </AssetErrorBoundary>
    </StrictMode>
  )
}

export default Site
