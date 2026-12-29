import { useRef, useState } from 'react'
import Hero from './components/Hero'
import ShopifyCartGhost from './components/ShopifyCartGhost'
import SiteControls from './components/SiteControls'
import SiteFooter from './components/SiteFooter'
import AssetErrorBoundary from './components/AssetErrorBoundary'
import useLights from './hooks/useLights'
import useReducedEffects from './hooks/useReducedEffects'

import WorkSamples from './components/WorkSamples'
import ContactForm from './components/ContactForm'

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
  return (
    <>
      <ShopifyCartGhost />
      <div
        className="wt-page"
        id="top"
        tabIndex={-1}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        onPointerLeave={resetPointer}
        onPointerUp={resetPointer}
        onTouchStart={handleTouchMove}
        onTouchMove={handleTouchMove}
        onTouchEnd={resetPointer}
        onTouchCancel={resetPointer}
      >
        <SiteControls
          isDark={lightsOff}
          onToggleLights={toggleLights}
          paused={motionPaused}
          onPause={() => setMotionPaused((paused) => !paused)}
          reduceEffects={reduceEffects}
        />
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
        <SiteFooter />
      </div>
    </>
  )
}

export default App
