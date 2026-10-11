import { useState } from 'react'
import AssetStatus from '../components/AssetStatus'

const GalleryImage = ({ src, alt, className, isDark }) => {
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  const retry = () => {
    setStatus('loading')
    setAttempt((previous) => previous + 1)
  }

  return (
    <div className="relative h-full w-full">
      <img
        key={attempt}
        src={src}
        alt={alt}
        className={`${className} ${status === 'loaded' ? '' : 'invisible'}`}
        decoding="async"
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
      />
      {status !== 'loaded' && (
        <div className="absolute inset-0">
          <AssetStatus
            isDark={isDark}
            error={status === 'error'}
            onRetry={status === 'error' ? retry : undefined}
          >
            {status === 'error' ? 'This photo could not load.' : 'Loading photo…'}
          </AssetStatus>
        </div>
      )}
    </div>
  )
}

export default GalleryImage
