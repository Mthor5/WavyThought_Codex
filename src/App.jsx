import { useRef, useState } from 'react'
import Hero from './components/Hero'
import ShopifyCartGhost from './components/ShopifyCartGhost'
import SiteControls from './components/SiteControls'
import SiteFooter from './components/SiteFooter'
import ScrollToTop from './components/ScrollToTop'
import AssetErrorBoundary from './components/AssetErrorBoundary'
import useLights from './hooks/useLights'
import useReducedEffects from './hooks/useReducedEffects'

import WorkSamples from './components/WorkSamples'
import ContactForm from './components/ContactForm'

const bannerMessage =
  'New work and limited drops coming soon. Custom project requests are open via the form below.'
const bannerTracks = [0, 1]
const bannerSegments = [0, 1]

const App = () => {
  const pointerRef = useRef({ x: 0, y: 0 })
  const [motionPaused, setMotionPaused] = useState(false)
  const { lightsOff, toggleLights } = useLights()
  const reduceEffects = useReducedEffects()

  const updatePointer = (clientX, clientY) => {
    pointerRef.current.x = (clientX / window.innerWidth) * 2 - 1
    pointerRef.current.y = (clientY / window.innerHeight) * 2 - 1
    if (pointerRef.current.visible) pointerRef.current.invalidate?.()
  }

  const handlePointerMove = (event) => updatePointer(event.clientX, event.clientY)
  const handleTouchMove = (event) => {
    const touch = event.touches[0] || event.changedTouches[0]
    if (touch) updatePointer(touch.clientX, touch.clientY)
  }
  const resetPointer = () => {
    pointerRef.current.x = 0
    pointerRef.current.y = 0
    if (pointerRef.current.visible) pointerRef.current.invalidate?.()
  }
  const scrollToContact = (event) => {
    event.preventDefault()
    const contact = document.getElementById('contact')
    contact?.focus({ preventScroll: true })
    contact?.scrollIntoView({ behavior: reduceEffects ? 'instant' : 'smooth', block: 'start' })
  }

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
        <div
          className={`site-top-banner flex fixed left-0 right-0 top-0 z-[60] w-full overflow-hidden text-xs uppercase tracking-[0.3em] transition ${lightsOff ? 'glass-panel-dark text-white' : 'glass-panel-light text-[#1f1b1f]'}`}
        >
          <a href="#contact" onClick={scrollToContact} className="flex-1 min-w-0">
            <div className="banner-marquee" data-paused={motionPaused || reduceEffects}>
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
          </a>
          {!reduceEffects && (
            <button
              type="button"
              className="flex w-11 shrink-0 items-center justify-center motion-reduce:hidden"
              aria-label={
                motionPaused ? 'Play banner and work carousel' : 'Pause banner and work carousel'
              }
              onClick={() => setMotionPaused((paused) => !paused)}
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="currentColor"
              >
                <path d={motionPaused ? 'M4 2L14 8L4 14Z' : 'M3 2H6V14H3ZM10 2H13V14H10Z'} />
              </svg>
            </button>
          )}
        </div>
        <main>
          <Hero pointerRef={pointerRef} isDark={lightsOff} reduceEffects={reduceEffects} />
          <AssetErrorBoundary isDark={lightsOff} label="work gallery">
            <WorkSamples
              isDark={lightsOff}
              reduceEffects={reduceEffects}
              motionPaused={motionPaused}
            />
          </AssetErrorBoundary>
          <AssetErrorBoundary isDark={lightsOff} label="contact form">
            <ContactForm isDark={lightsOff} reduceEffects={reduceEffects} />
          </AssetErrorBoundary>
        </main>
        <SiteFooter isDark={lightsOff} />
        <ScrollToTop isDark={lightsOff} reduceMotion={reduceEffects} />
      </div>
    </>
  )
}

export default App
