import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import AssetStatus from './AssetStatus'
import AssetErrorBoundary from './AssetErrorBoundary'

const MODEL_PATH = '/models/egg-crete-ball.glb'
let canvasModuleFailed = false

const EggCanvas = lazy(() =>
  import('./EggCanvas').catch((error) => {
    canvasModuleFailed = true
    throw error
  })
)

const retrySculpture = async () => {
  if (canvasModuleFailed) {
    window.location.reload()
    return
  }
  const { useGLTF } = await import('@react-three/drei')
  useGLTF.clear(MODEL_PATH)
}

const Hero = ({ pointerRef, isDark = false, reduceEffects = false }) => {
  const eggAreaRef = useRef(null)
  const [loadSculpture, setLoadSculpture] = useState(false)
  useEffect(() => {
    const area = eggAreaRef.current
    const pointer = pointerRef.current
    if (!window.IntersectionObserver) {
      pointer.visible = true
      const frame = requestAnimationFrame(() => setLoadSculpture(true))
      return () => cancelAnimationFrame(frame)
    }
    const observer = new IntersectionObserver(([entry]) => {
      pointer.visible = entry.isIntersecting
      if (entry.isIntersecting) {
        setLoadSculpture(true)
        pointer.invalidate?.()
      }
    })
    observer.observe(area)
    return () => observer.disconnect()
  }, [pointerRef])

  return (
    <section className="wt-container">
      <header className="wt-hero">
        <img
          src={`/previews/studio${isDark ? '-dark' : ''}-960.webp`}
          srcSet={[480, 960, 1640]
            .map((width) => `/previews/studio${isDark ? '-dark' : ''}-${width}.webp ${width}w`)
            .join(', ')}
          sizes="(max-width: 660px) calc(100vw - 40px), 620px"
          width="2728"
          height="1392"
          fetchPriority="high"
          alt="WavyThought primary wordmark"
          className="wt-wordmark"
        />
        <h1 className="wt-title">WavyThought Creative Studio</h1>
        <p className="wt-description wt-tagline">
          Playful minds · wavy ideas <span>dancing shadows</span>
        </p>
      </header>

      <div className="wt-studio">
        <figure>
          <div ref={eggAreaRef} className="wt-sculpture">
            {loadSculpture && (
              <AssetErrorBoundary isDark={isDark} label="sculpture" onRetry={retrySculpture}>
                <Suspense fallback={<AssetStatus isDark={isDark}>Loading sculpture</AssetStatus>}>
                  <EggCanvas pointerRef={pointerRef} isDark={isDark} />
                </Suspense>
              </AssetErrorBoundary>
            )}
          </div>
          <figcaption className="wt-label">
            Sample of generative texture
            {!reduceEffects && <span className="block mt-2 sm:hidden">↔ Move to explore</span>}
          </figcaption>
        </figure>
        <div className="wt-story">
          <p>
            WavyThought is a creative studio built on curiosity, play, and the joy of making. We
            blend digital techniques with machines and materials to pull hidden patterns to the
            surface, revealing more than meets the eye. Every piece carries layers, texture, and a
            bit of the wobbling ideas that live in our heads until we carve, print, cut, or build
            them into the world.
          </p>
          <p>
            We create one-of-a-kind custom work, from small personal pieces to full room
            installations, lighting, wall art, furniture, and beyond. You can commission something
            entirely new or{' '}
            <a className="wt-text-link" href="/shop">
              explore our existing Waves
            </a>
            , already captured and ready for a new home. Whatever form it takes, if it bends
            technology, craft, and imagination, it lives here at WavyThought.
          </p>
        </div>
      </div>
    </section>
  )
}

export default Hero
