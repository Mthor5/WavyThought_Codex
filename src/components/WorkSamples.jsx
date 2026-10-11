import { useEffect, useId, useMemo, useRef, useState } from 'react'
import AssetStatus from './AssetStatus'
import GalleryControl from './GalleryControl'
import GalleryDialog from './GalleryDialog'

const workSamples = [
  'airtag keychain.JPEG',
  'blazers 00.JPEG',
  'blazers 01.JPEG',
  'blazers 02.JPEG',
  'blazers 03.JPG',
  'blazers cutting.JPEG',
  'blazers wave 1.JPEG',
  'blazers wave 2.JPEG',
  'blazers wave 3.JPEG',
  'card holder.JPEG',
  'disk 1.JPEG',
  'disk 1a.JPEG',
  'disk 2.JPEG',
  'disk 3.JPEG',
  'disk 4.JPEG',
  'facet tray.JPEG',
  'Gengar 01.JPG',
  'Gengar 02.JPG',
  'Gengar 03.JPEG',
  'isla 0.JPEG',
  'isla 2.JPEG',
  'isla 3.JPEG',
  'lamp 01.JPEG',
  'mountain 01.JPEG',
  'mountain 03.JPEG',
  'plank 01.JPEG',
  'Plank 04.JPEG',
  'Plank 05.JPEG',
  'shoe 01.JPEG',
  'shoe 02.JPEG',
  'shoe 03.JPEG',
]

const getWorkPreview = (sample, attempt = 0) => {
  const name = sample
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/\s+/g, '-')
  const query = attempt ? `?retry=${attempt}` : ''
  return {
    src: `/work-previews/${name}-480.webp${query}`,
    srcSet: `/work-previews/${name}-480.webp${query} 480w, /work-previews/${name}-960.webp${query} 960w`,
  }
}

const carouselImageSizes =
  '(max-width: 639px) calc(100vw - 32px), (max-width: 1023px) calc(50vw - 28px), 240px'
const gridImageSizes =
  '(max-width: 639px) calc(50vw - 52px), (max-width: 1023px) calc(33.333vw - 64px), 242px'

const useImageLoading = () => {
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  return {
    status,
    attempt,
    onLoad: () => setStatus('ready'),
    onError: () => setStatus('error'),
    retry: () => {
      setStatus('loading')
      setAttempt((previous) => previous + 1)
    },
  }
}

const PreviewButton = ({
  sample,
  sizes,
  className,
  imageClassName = '',
  isDark,
  onOpen,
  onFocus,
  tabIndex,
  onDragStart,
}) => {
  const openerRef = useRef(null)
  const { status, attempt, onLoad, onError, retry } = useImageLoading()
  const retryPreview = () => {
    if (!openerRef.current?.closest('dialog')) openerRef.current?.focus({ preventScroll: true })
    retry()
  }
  return (
    <div className={`relative aspect-square ${className}`}>
      <button
        ref={openerRef}
        type="button"
        className="block h-full w-full overflow-hidden rounded-[inherit] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff7bd5]"
        aria-label={`View ${sample.replace(/\.[^.]+$/, '')}`}
        tabIndex={tabIndex}
        onFocus={onFocus}
        onDragStart={onDragStart}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true })
          onOpen(sample, event)
        }}
      >
        <img
          {...getWorkPreview(sample, attempt)}
          sizes={sizes}
          alt={`Work sample ${sample}`}
          className={`h-full w-full object-cover ${imageClassName} ${status === 'ready' ? '' : 'invisible'}`}
          draggable={false}
          loading="lazy"
          decoding="async"
          onLoad={onLoad}
          onError={onError}
        />
      </button>
      {status !== 'ready' && (
        <div
          className={`absolute inset-0 flex items-center justify-center ${status === 'loading' ? 'pointer-events-none' : ''}`}
        >
          <AssetStatus
            isDark={isDark}
            error={status === 'error'}
            onRetry={status === 'error' ? retryPreview : undefined}
            retryTabIndex={tabIndex ?? 0}
          >
            {status === 'error' ? 'This preview could not load.' : 'Loading preview…'}
          </AssetStatus>
        </div>
      )}
    </div>
  )
}

const LightboxImage = ({ sample, isDark }) => {
  const { status, attempt, onLoad, onError, retry } = useImageLoading()
  return (
    <div className={`relative w-full ${status === 'ready' ? '' : 'min-h-[40vh]'}`}>
      <img
        src={`/Work Samples/${sample}${attempt ? `?retry=${attempt}` : ''}`}
        alt={`Work sample ${sample}`}
        className={`max-h-[75vh] w-full rounded-[32px] object-cover ${status === 'ready' ? '' : 'invisible'}`}
        decoding="async"
        onLoad={onLoad}
        onError={onError}
      />
      {status !== 'ready' && (
        <div className="absolute inset-0 flex items-center justify-center">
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

const getVisibleCount = () => {
  if (typeof window === 'undefined') return 4
  if (window.innerWidth < 640) return 1
  if (window.innerWidth < 1024) return 2
  return 4
}

const WorkSamples = ({ isDark = false, reduceEffects = false }) => {
  const galleryTitleId = useId()
  const lightboxTitleId = useId()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [activeSampleIndex, setActiveSampleIndex] = useState(null)
  const [visibleCount, setVisibleCount] = useState(getVisibleCount)
  const totalSamples = workSamples.length
  const shouldAnimate = totalSamples > visibleCount && !reduceEffects

  const sliderRef = useRef(null)
  const carouselViewportRef = useRef(null)
  const isFocusedRef = useRef(false)
  const isHoveredRef = useRef(false)
  const isDraggingRef = useRef(false)
  const targetDriftRef = useRef(0)
  const currentDriftRef = useRef(0)
  const dragStartXRef = useRef(0)
  const dragStartOffsetRef = useRef(0)
  const manualOffsetRef = useRef(0)
  const offsetRef = useRef(0)
  const loopDistanceRef = useRef(0)
  const dragMovedRef = useRef(false)

  const sliderSamples = useMemo(
    () => (shouldAnimate ? [...workSamples, ...workSamples] : workSamples),
    [shouldAnimate]
  )

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const handleResize = () => {
      setVisibleCount(getVisibleCount())
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (!shouldAnimate && sliderRef.current) {
      sliderRef.current.style.transform = 'translateX(0%)'
    }
  }, [shouldAnimate])

  useEffect(() => {
    if (!shouldAnimate) return
    const slider = sliderRef.current
    if (!slider) return

    let lastTime
    let animationFrame

    const percentPerCard = 100 / visibleCount
    const loopDistance = totalSamples * percentPerCard
    loopDistanceRef.current = loopDistance
    const baseSpeedPerMs = percentPerCard / 3000
    const hoverSpeedPerMs = baseSpeedPerMs * 0.2

    const animate = (time) => {
      if (lastTime == null) {
        lastTime = time
      }

      const delta = time - lastTime
      lastTime = time

      if (isDraggingRef.current || isFocusedRef.current) {
        animationFrame = requestAnimationFrame(animate)
        return
      }

      const speedPerMs = isHoveredRef.current ? hoverSpeedPerMs : baseSpeedPerMs
      let offset = offsetRef.current || 0
      offset += delta * speedPerMs
      if (offset >= loopDistance) {
        offset -= loopDistance
      }

      currentDriftRef.current += (targetDriftRef.current - currentDriftRef.current) * 0.08
      const displayOffset = offset + currentDriftRef.current
      slider.style.transform = `translateX(-${displayOffset}%)`
      offsetRef.current = offset

      animationFrame = requestAnimationFrame(animate)
    }

    animationFrame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrame)
  }, [shouldAnimate, totalSamples, visibleCount])

  const handlePointerEnter = () => {
    if (!shouldAnimate) return
    isHoveredRef.current = true
  }

  const handlePointerLeave = () => {
    if (!shouldAnimate) return
    isHoveredRef.current = false
    targetDriftRef.current = 0
    currentDriftRef.current = 0
    if (isDraggingRef.current) {
      handleDragEnd()
    }
  }

  const handlePointerMove = (event) => {
    if (!shouldAnimate || isDraggingRef.current) return
    const slider = sliderRef.current
    if (!slider) return
    const rect = slider.getBoundingClientRect()
    if (!rect.width) return
    const relativeX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
    const driftRange = (100 / visibleCount) * 0.12
    targetDriftRef.current = (relativeX - 0.5) * driftRange
  }

  const handleDragStart = (event) => {
    if (!shouldAnimate) return
    const slider = sliderRef.current
    if (!slider) return
    isDraggingRef.current = true
    isHoveredRef.current = true
    dragMovedRef.current = false
    const startOffset = offsetRef.current + currentDriftRef.current
    targetDriftRef.current = 0
    currentDriftRef.current = 0
    dragStartXRef.current = event.clientX
    dragStartOffsetRef.current = startOffset
    manualOffsetRef.current = dragStartOffsetRef.current
    slider.style.cursor = 'grabbing'
    event.stopPropagation()
  }

  const handleDragMove = (event) => {
    if (!shouldAnimate || !isDraggingRef.current) return
    let slider = sliderRef.current
    if (!slider) return
    const rect = slider.getBoundingClientRect()
    if (rect.width === 0) return
    const deltaPx = event.clientX - dragStartXRef.current
    if (!dragMovedRef.current && Math.abs(deltaPx) > 5) {
      dragMovedRef.current = true
    }
    const percentDelta = (deltaPx / rect.width) * 100
    const manualOffset = dragStartOffsetRef.current - percentDelta
    manualOffsetRef.current = manualOffset
    slider.style.transform = `translateX(-${manualOffset}%)`
    event.preventDefault()
  }

  const handleDragEnd = () => {
    if (!isDraggingRef.current) return
    const slider = sliderRef.current
    if (slider) {
      slider.style.cursor = ''
      slider.style.removeProperty('transform')
    }
    isDraggingRef.current = false
    isHoveredRef.current = false
    targetDriftRef.current = 0
    currentDriftRef.current = 0
    let normalizedOffset = manualOffsetRef.current
    const loopDistance = loopDistanceRef.current || 0
    if (loopDistance > 0) {
      normalizedOffset %= loopDistance
      if (normalizedOffset < 0) normalizedOffset += loopDistance
    } else {
      normalizedOffset = 0
    }
    offsetRef.current = normalizedOffset
    if (slider) {
      slider.style.transform = `translateX(-${normalizedOffset}%)`
    }
  }

  const handleSampleClick = (sample, event) => {
    if (dragMovedRef.current && event?.detail !== 0) {
      dragMovedRef.current = false
      return
    }
    dragMovedRef.current = false
    const index = workSamples.findIndex((item) => item === sample)
    if (index !== -1) {
      setActiveSampleIndex(index)
    }
  }

  const closeActiveImage = () => setActiveSampleIndex(null)
  const showNextImage = () => {
    if (activeSampleIndex === null) return
    setActiveSampleIndex((prev) => (prev + 1) % workSamples.length)
  }
  const showPrevImage = () => {
    if (activeSampleIndex === null) return
    setActiveSampleIndex((prev) => (prev - 1 + workSamples.length) % workSamples.length)
  }

  const handleCarouselFocus = (index, event) => {
    isFocusedRef.current = event.currentTarget.matches(':focus-visible')
    if (!isFocusedRef.current || isDraggingRef.current) return
    const lastStart = shouldAnimate ? totalSamples - 1 : Math.max(0, totalSamples - visibleCount)
    const offset = Math.min(index % totalSamples, lastStart) * (100 / visibleCount)
    offsetRef.current = offset
    targetDriftRef.current = 0
    currentDriftRef.current = 0
    if (sliderRef.current) sliderRef.current.style.transform = `translateX(-${offset}%)`
    if (carouselViewportRef.current) carouselViewportRef.current.scrollLeft = 0
  }

  const handleLightboxKeyDown = (event) => {
    if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    event.stopPropagation()
    if (event.key === 'ArrowLeft') showPrevImage()
    else showNextImage()
  }

  const touchStartXRef = useRef(null)
  const touchStartYRef = useRef(null)
  const isTouchSwipingRef = useRef(false)
  const preventClickAfterSwipeRef = useRef(false)

  const handleTouchStart = (event) => {
    const touch = event.touches[0]
    if (!touch) return
    touchStartXRef.current = touch.clientX
    touchStartYRef.current = touch.clientY
    isTouchSwipingRef.current = false
  }

  const handleTouchMove = (event) => {
    if (touchStartXRef.current === null) return
    const touch = event.touches[0]
    if (!touch) return
    const deltaX = Math.abs(touch.clientX - touchStartXRef.current)
    const deltaY = Math.abs((touchStartYRef.current || 0) - touch.clientY)
    if (deltaX > 10 && deltaX > deltaY) {
      isTouchSwipingRef.current = true
      event.preventDefault()
    }
  }

  const handleTouchEnd = (event) => {
    if (touchStartXRef.current === null) return
    const touch = event.changedTouches[0]
    if (!touch) return
    const deltaX = touch.clientX - touchStartXRef.current
    const deltaY = Math.abs(touch.clientY - (touchStartYRef.current || 0))
    touchStartXRef.current = null
    touchStartYRef.current = null
    isTouchSwipingRef.current = false
    if (Math.abs(deltaX) < 40 || deltaY > 80) return
    preventClickAfterSwipeRef.current = true
    setTimeout(() => {
      preventClickAfterSwipeRef.current = false
    }, 0)
    if (deltaX > 0) {
      showPrevImage()
    } else {
      showNextImage()
    }
  }

  const handleModalImageClick = (event) => {
    if (event.target.closest('button')) return
    if (typeof window !== 'undefined' && window.innerWidth >= 640) return
    if (preventClickAfterSwipeRef.current) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const clickX = event.clientX - bounds.left
    if (clickX <= bounds.width / 2) {
      showPrevImage()
    } else {
      showNextImage()
    }
  }

  const modalPanelClasses = isDark
    ? reduceEffects
      ? 'bg-[#1c1a25] text-white border border-white/15'
      : 'bg-white/5 text-white shadow-[0_50px_140px_rgba(0,0,0,0.65)] border border-white/20 backdrop-blur-2xl'
    : reduceEffects
      ? 'bg-white text-[#1b1a1e] border border-[#1b1a1e]/15'
      : 'bg-white/50 text-[#1b1a1e] shadow-[0_40px_120px_rgba(31,27,31,0.2)] border border-white/40 backdrop-blur-2xl'
  const modalCloseButtonClasses = isDark
    ? reduceEffects
      ? 'border-white/30 text-white hover:bg-white/10 bg-transparent'
      : 'border-white/40 text-white hover:bg-white/10 bg-black/30'
    : reduceEffects
      ? 'border-[#1b1a1e]/30 text-[#1b1a1e] bg-transparent hover:bg-black/5'
      : 'border-white/60 text-[#1b1a1e] hover:bg-white/40 bg-white/30'
  const modalGalleryWrapperClasses = isDark
    ? reduceEffects
      ? 'bg-transparent'
      : 'bg-white/5'
    : reduceEffects
      ? 'bg-white'
      : 'bg-white/40'
  const modalGridCardClasses = isDark
    ? reduceEffects
      ? 'border-white/10 bg-black/40'
      : 'border-white/15 bg-white/5 shadow-[0_25px_60px_rgba(0,0,0,0.4)] hover:shadow-[0_35px_80px_rgba(0,0,0,0.55)]'
    : reduceEffects
      ? 'border-[#1b1a1e]/15 bg-white'
      : 'border-white/60 bg-white/20 shadow-[0_25px_60px_rgba(31,27,31,0.12)] hover:shadow-[0_35px_80px_rgba(31,27,31,0.2)]'

  return (
    <section className="px-4 py-16">
      <div className={`mx-auto max-w-5xl text-center ${isDark ? 'text-white' : 'text-[#1f1b1f]'}`}>
        <h2 className="section-heading">Work from us</h2>
        <p className={`mt-3 text-base ${isDark ? 'text-white/70' : 'text-[#5c5a60]'}`}>
          A few Waves we&apos;ve already carved, printed, and coaxed into reality.
        </p>
        <div
          ref={carouselViewportRef}
          className="mt-6 overflow-hidden"
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onPointerMove={handlePointerMove}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) isFocusedRef.current = false
          }}
        >
          <div
            className="flex -mx-2 py-4 sm:-mx-3 sm:py-5 cursor-grab active:cursor-grabbing select-none"
            ref={sliderRef}
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            onPointerLeave={handleDragEnd}
            style={{ touchAction: 'pan-y' }}
          >
            {sliderSamples.map((sample, index) => (
              <div
                key={`${sample}-${index}`}
                className="w-full flex-shrink-0 px-2 sm:px-3"
                style={{ flex: `0 0 ${100 / visibleCount}%` }}
              >
                <div className="group flex h-full flex-col items-center justify-center rounded-[32px] bg-transparent transition hover:-translate-y-1">
                  <PreviewButton
                    sample={sample}
                    sizes={carouselImageSizes}
                    isDark={isDark}
                    tabIndex={index >= totalSamples ? -1 : 0}
                    onFocus={(event) => handleCarouselFocus(index, event)}
                    className={`w-full rounded-[26px] border transition cursor-pointer ${
                      reduceEffects
                        ? 'border-white/50 bg-white'
                        : 'border-white/60 bg-white/20 backdrop-blur-sm hover:border-white'
                    }`}
                    onOpen={handleSampleClick}
                    onDragStart={(event) => event.preventDefault()}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true })
              setIsModalOpen(true)
            }}
            className={`rounded-full border px-8 py-3 text-sm font-semibold uppercase tracking-[0.3em] transition ${
              isDark
                ? 'border-white/70 text-white hover:bg-white/10'
                : 'border-[#1f1b1f] text-[#1f1b1f] hover:bg-[#1f1b1f] hover:text-white'
            }`}
          >
            See all
          </button>
        </div>
      </div>
      <GalleryDialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        labelledBy={galleryTitleId}
        isDark={isDark}
        className={`mx-auto flex h-[calc(100dvh-120px)] w-full max-w-6xl flex-col rounded-[28px] p-4 transition-colors sm:h-full sm:rounded-[42px] sm:p-8 ${modalPanelClasses}`}
      >
        <GalleryControl
          action="close"
          onClick={() => setIsModalOpen(false)}
          isDark={isDark}
          className={`absolute right-4 top-4 z-30 h-10 w-10 rounded-full text-xl font-semibold transition sm:right-6 sm:top-6 ${modalCloseButtonClasses}`}
        />
        <h3
          id={galleryTitleId}
          className={`text-center font-rounded text-xl uppercase tracking-[0.3em] ${
            isDark ? 'text-white' : 'text-[#1b1a1e]'
          }`}
        >
          WavyThoughts
        </h3>
        <p className={`mt-2 text-center text-sm ${isDark ? 'text-white/70' : 'text-[#5c5a60]'}`}>
          A glimpse at the latest pieces.
        </p>
        <div
          className={`glass-scroll mt-6 min-h-0 flex-1 overflow-y-auto rounded-[28px] p-4 sm:mt-8 sm:rounded-[32px] sm:p-6 ${
            isDark ? 'text-white' : 'text-[#1f1b1f]'
          } ${modalGalleryWrapperClasses}`}
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
            {workSamples.map((sample) => (
              <PreviewButton
                key={`grid-${sample}`}
                sample={sample}
                sizes={gridImageSizes}
                isDark={isDark}
                imageClassName="transition duration-300 group-hover:scale-105"
                className={`group rounded-[24px] cursor-pointer transition duration-300 hover:-translate-y-2 ${
                  reduceEffects ? '' : 'backdrop-blur-sm'
                } ${modalGridCardClasses}`}
                onOpen={handleSampleClick}
              />
            ))}
          </div>
        </div>
      </GalleryDialog>
      <GalleryDialog
        open={activeSampleIndex !== null}
        onClose={closeActiveImage}
        labelledBy={lightboxTitleId}
        isDark={isDark}
        className={`w-full max-w-4xl rounded-[36px] border p-2 ${
          reduceEffects
            ? 'bg-white text-[#1b1a1e] border-white/60'
            : 'bg-white/10 shadow-[0_40px_120px_rgba(0,0,0,0.3)] backdrop-blur-lg border-white/30'
        }`}
      >
        <div onKeyDown={handleLightboxKeyDown}>
          <h3 id={lightboxTitleId} className="sr-only">
            WavyThought work image
          </h3>
          <GalleryControl
            action="close"
            label="Close image"
            onClick={closeActiveImage}
            isDark={isDark}
            className="absolute right-4 top-4 z-20 flex h-9 w-9 text-lg font-semibold"
          />
          <GalleryControl
            action="previous"
            onClick={showPrevImage}
            isDark={isDark}
            className={`absolute left-0 top-1/2 hidden -translate-x-[calc(100%+0.75rem)] -translate-y-1/2 rounded-full border px-3 py-2 text-2xl transition sm:flex ${
              reduceEffects
                ? 'border-white/50 bg-white/70 text-[#1f1b1f]'
                : 'border-white/40 bg-black/30 text-white shadow-[0_6px_25px_rgba(0,0,0,0.35)] hover:bg-black/45'
            }`}
          />
          <GalleryControl
            action="next"
            onClick={showNextImage}
            isDark={isDark}
            className={`absolute right-0 top-1/2 hidden translate-x-[calc(100%+0.75rem)] -translate-y-1/2 rounded-full border px-3 py-2 text-2xl transition sm:flex ${
              reduceEffects
                ? 'border-white/50 bg-white/70 text-[#1f1b1f]'
                : 'border-white/40 bg-black/30 text-white shadow-[0_6px_25px_rgba(0,0,0,0.35)] hover:bg-black/45'
            }`}
          />
          <div
            className="flex items-center justify-center rounded-[28px] bg-transparent p-2"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            onClick={handleModalImageClick}
            style={{ touchAction: 'pan-y' }}
          >
            {activeSampleIndex !== null && (
              <LightboxImage
                key={workSamples[activeSampleIndex]}
                sample={workSamples[activeSampleIndex]}
                isDark={isDark}
              />
            )}
          </div>
        </div>
      </GalleryDialog>
    </section>
  )
}

export default WorkSamples
