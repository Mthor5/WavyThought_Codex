import { Suspense, lazy, useRef } from 'react'
import Hero from './components/Hero'
import ShopifyCartGhost from './components/ShopifyCartGhost'
import SiteControls from './components/SiteControls'
import SiteFooter from './components/SiteFooter'
import ScrollToTop from './components/ScrollToTop'
import AssetErrorBoundary from './components/AssetErrorBoundary'
import useLights from './hooks/useLights'
import useReducedEffects from './hooks/useReducedEffects'

const WorkSamples = lazy(() => import('./components/WorkSamples'))
const ContactForm = lazy(() => import('./components/ContactForm'))
const bannerMessage =
  'New work and limited drops coming soon. Custom project requests are open via the form below.'
const bannerTracks = [0, 1]
const bannerSegments = [0, 1]

const App = () => {
  const pointerRef = useRef({ x: 0, y: 0 })
  const contactSectionRef = useRef(null)
  const { lightsOff, toggleLights } = useLights()
  const reduceEffects = useReducedEffects()

  const updatePointer = (clientX, clientY) => {
    pointerRef.current.x = (clientX / window.innerWidth) * 2 - 1
    pointerRef.current.y = (clientY / window.innerHeight) * 2 - 1
  }

  const handlePointerMove = (event) => updatePointer(event.clientX, event.clientY)
  const handleTouchMove = (event) => {
    const touch = event.touches[0] || event.changedTouches[0]
    if (touch) updatePointer(touch.clientX, touch.clientY)
  }
  const resetPointer = () => {
    pointerRef.current.x = 0
    pointerRef.current.y = 0
  }
  const scrollToContact = () => {
    contactSectionRef.current?.scrollIntoView({
      behavior: reduceEffects ? 'instant' : 'smooth',
      block: 'center',
    })
  }
  const renderSectionFallback = (heightClass) => (
    <section className="px-4 py-16" aria-hidden="true">
      <div
        className={`mx-auto max-w-5xl rounded-[32px] ${heightClass} ${reduceEffects ? '' : 'animate-pulse'} ${lightsOff ? 'bg-white/10' : 'bg-[#1f1b1f]/10'}`}
      />
    </section>
  )

  return (
    <>
      <ShopifyCartGhost />
      <div
        className={`min-h-screen pt-24 sm:pt-20 ${lightsOff ? 'bg-[#1b1a20] text-white' : 'bg-[#fdfcfc] text-[#1f1b1f]'} transition-colors`}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        onPointerLeave={resetPointer}
        onPointerUp={resetPointer}
        onTouchStart={handleTouchMove}
        onTouchMove={handleTouchMove}
        onTouchEnd={resetPointer}
        onTouchCancel={resetPointer}
      >
        <SiteControls isDark={lightsOff} onToggleLights={toggleLights} />
        <button
          type="button"
          onClick={scrollToContact}
          className={`site-top-banner fixed left-0 right-0 top-0 z-[60] w-full overflow-hidden text-xs uppercase tracking-[0.3em] transition ${lightsOff ? 'glass-panel-dark text-white' : 'glass-panel-light text-[#1f1b1f]'}`}
        >
          <div className="banner-marquee">
            {bannerTracks.map((trackIndex) => (
              <div
                key={`banner-track-${trackIndex}`}
                className={`banner-track ${trackIndex === 0 ? 'banner-track--lead' : 'banner-track--shadow'}`}
                aria-hidden={trackIndex !== 0}
              >
                {bannerSegments.map((segmentIndex) => (
                  <span
                    key={`banner-segment-${trackIndex}-${segmentIndex}`}
                    aria-hidden={trackIndex !== 0 || segmentIndex !== 0}
                  >
                    {bannerMessage}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </button>
        <Hero pointerRef={pointerRef} isDark={lightsOff} reduceEffects={reduceEffects} />
        <AssetErrorBoundary isDark={lightsOff} label="work gallery">
          <Suspense fallback={renderSectionFallback('h-[360px]')}>
            <WorkSamples isDark={lightsOff} reduceEffects={reduceEffects} />
          </Suspense>
        </AssetErrorBoundary>
        <div ref={contactSectionRef}>
          <AssetErrorBoundary isDark={lightsOff} label="contact form">
            <Suspense fallback={renderSectionFallback('h-[520px]')}>
              <ContactForm isDark={lightsOff} reduceEffects={reduceEffects} />
            </Suspense>
          </AssetErrorBoundary>
        </div>
        <SiteFooter isDark={lightsOff} />
        <ScrollToTop isDark={lightsOff} reduceMotion={reduceEffects} />
      </div>
    </>
  )
}

export default App
