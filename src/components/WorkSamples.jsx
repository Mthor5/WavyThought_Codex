import { useCallback, useEffect, useId, useRef, useState } from 'react'
import AssetStatus from './AssetStatus'
import GalleryControl from './GalleryControl'
import GalleryDialog from './GalleryDialog'
import { galleryPhotoVersion, workSamples } from '../lib/workSamples'

const getWorkPreview = ({ previewBase }, attempt = 0) => {
  const query = attempt ? `?retry=${attempt}` : ''
  return {
    src: `${previewBase}-480.webp${query}`,
    srcSet: `${previewBase}-480.webp${query} 480w, ${previewBase}-960.webp${query} 960w`,
  }
}

const carouselImageSizes =
  '(max-width: 639px) calc(100vw - 36px), (max-width: 1023px) calc(50vw - 32px), 268px'
const gridImageSizes =
  '(max-width: 639px) calc(50vw - 40px), (max-width: 1023px) calc(33.333vw - 42px), 255px'

const useImageLoading = () => {
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  // A server-rendered preview may have completed before React hydrated its event handlers.
  const checkImage = useCallback((image) => {
    if (image?.complete) setStatus(image.naturalWidth ? 'ready' : 'error')
  }, [])
  return {
    status,
    attempt,
    checkImage,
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
  isDark,
  onOpen,
  tabIndex,
  onDragStart,
  deferred = false,
}) => {
  const openerRef = useRef(null)
  const { status, attempt, onLoad, onError, retry, checkImage } = useImageLoading()
  const retryPreview = () => {
    if (!openerRef.current?.closest('dialog')) openerRef.current?.focus({ preventScroll: true })
    retry()
  }
  return (
    <div className="work-preview relative aspect-square w-full">
      <button
        ref={openerRef}
        type="button"
        className="block h-full w-full overflow-hidden rounded-[inherit] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        aria-label={`View ${sample.alt}`}
        tabIndex={tabIndex}
        onDragStart={onDragStart}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true })
          onOpen(sample, event)
        }}
      >
        <img
          ref={checkImage}
          {...getWorkPreview(sample, attempt)}
          sizes={sizes}
          alt={sample.alt}
          className={`h-full w-full object-cover ${deferred ? 'hidden' : ''} ${status === 'ready' ? '' : 'invisible'}`}
          draggable={false}
          loading="lazy"
          decoding="async"
          onLoad={onLoad}
          onError={onError}
        />
      </button>
      {!deferred && status !== 'ready' && (
        <div
          aria-hidden={status === 'loading'}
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
    <div className="gallery-photo relative flex items-center justify-center">
      <img
        src={`/Work Samples/${encodeURIComponent(sample.file)}?v=${galleryPhotoVersion}${attempt ? `&retry=${attempt}` : ''}`}
        alt={sample.alt}
        className={`max-h-full object-contain ${status === 'ready' ? '' : 'invisible'}`}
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

// The four trailing cards let the widest layout wrap seamlessly. Server markup contains
// only the original photos, with their size reserved by CSS at every breakpoint.
const loopingSamples = [...workSamples, ...workSamples.slice(0, 4)]

const WorkSamples = ({ isDark = false, reduceEffects = false, motionPaused = false }) => {
  const galleryTitleId = useId()
  const lightboxTitleId = useId()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [activeSampleIndex, setActiveSampleIndex] = useState(null)
  const [inView, setInView] = useState(false)
  const [loadPreviews, setLoadPreviews] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [focused, setFocused] = useState(false)
  const [touching, setTouching] = useState(false)
  const carouselViewportRef = useRef(null)
  const dragRef = useRef(null)
  const dragMovedRef = useRef(false)
  const canLoop = loadPreviews && !motionPaused && !reduceEffects
  const shouldAnimate =
    canLoop &&
    inView &&
    !hovering &&
    !focused &&
    !touching &&
    !isModalOpen &&
    activeSampleIndex === null

  useEffect(() => {
    const viewport = carouselViewportRef.current
    let visible = !window.IntersectionObserver
    const updateVisibility = () => {
      setInView(visible && !document.hidden)
      if (visible && !document.hidden) setLoadPreviews(true)
    }
    const observer =
      window.IntersectionObserver &&
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        updateVisibility()
      })
    observer?.observe(viewport)
    if (!observer) updateVisibility()
    document.addEventListener('visibilitychange', updateVisibility)
    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', updateVisibility)
    }
  }, [])

  useEffect(() => {
    if (!shouldAnimate) return
    const viewport = carouselViewportRef.current
    const track = viewport.firstElementChild
    let previousTime
    let frame
    let remainder = 0
    let cardWidth
    const measure = () => {
      cardWidth = track.firstElementChild.getBoundingClientRect().width
    }
    measure()
    window.addEventListener('resize', measure)

    const animate = (time) => {
      const elapsed = Math.min(100, time - (previousTime ?? time))
      previousTime = time
      // Retain subpixel movement, since scrollLeft rounds on some devices.
      const advance = remainder + (elapsed * cardWidth) / 6000
      const distance = Math.floor(advance)
      remainder = advance - distance
      if (distance && cardWidth) {
        const loopWidth = cardWidth * workSamples.length
        const next = viewport.scrollLeft + distance
        viewport.scrollLeft = next >= loopWidth - 0.5 ? Math.max(0, next - loopWidth) : next
      }
      frame = requestAnimationFrame(animate)
    }

    frame = requestAnimationFrame(animate)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
    }
  }, [shouldAnimate])

  const moveCarousel = (event, direction) => {
    event.currentTarget.focus({ preventScroll: true })
    const viewport = carouselViewportRef.current
    const width = viewport.firstElementChild.firstElementChild.getBoundingClientRect().width
    if (!width) return
    const last = Math.round((viewport.scrollWidth - viewport.clientWidth) / width)
    // Skip the duplicate previews when wrapping around manually.
    const end = Math.min(last, workSamples.length - 1)
    const current = Math.round(viewport.scrollLeft / width)
    const target = (current + direction + end + 1) % (end + 1)
    viewport.scrollTo({
      left: target * width,
      behavior:
        reduceEffects || motionPaused || Math.abs(target - current) > 1 ? 'instant' : 'smooth',
    })
  }

  // Native scrolling keeps the carousel usable with touch, trackpad and keyboard
  // even when autoplay is paused. Add click-and-drag only for a mouse.
  const handleDragStart = (event) => {
    dragMovedRef.current = false
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    dragRef.current = { x: event.clientX, start: event.currentTarget.scrollLeft }
  }

  const handleDragMove = (event) => {
    const drag = dragRef.current
    if (!drag) return
    const delta = event.clientX - drag.x
    if (!dragMovedRef.current && Math.abs(delta) <= 5) return
    dragMovedRef.current = true
    event.currentTarget.scrollLeft = drag.start - delta
  }

  const handleDragEnd = () => {
    dragRef.current = null
  }

  const handleSampleClick = (sample, event) => {
    if (
      dragMovedRef.current &&
      event.detail !== 0 &&
      carouselViewportRef.current?.contains(event.currentTarget)
    ) {
      dragMovedRef.current = false
      return
    }
    dragMovedRef.current = false
    const index = workSamples.indexOf(sample)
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
  const preventClickAfterSwipeRef = useRef(false)

  const handleTouchStart = (event) => {
    if (event.touches.length !== 1) {
      touchStartXRef.current = null
      return
    }
    const touch = event.touches[0]
    touchStartXRef.current = touch.clientX
    touchStartYRef.current = touch.clientY
  }

  const handleTouchEnd = (event) => {
    if (touchStartXRef.current === null) return
    const touch = event.changedTouches[0]
    if (!touch) return
    const deltaX = touch.clientX - touchStartXRef.current
    const deltaY = Math.abs(touch.clientY - (touchStartYRef.current || 0))
    touchStartXRef.current = null
    touchStartYRef.current = null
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

  return (
    <section className="wt-section">
      <div className="wt-work mx-auto max-w-[var(--content-width)] text-center">
        <h2 id="work" className="section-heading scroll-mt-24">
          Work from us
        </h2>
        <p className="wt-description">
          A few Waves we&apos;ve already carved, printed, and coaxed into reality.
        </p>
        <div
          role="region"
          aria-label="Work samples"
          aria-roledescription="carousel"
          className="mt-6 sm:mt-8"
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') setHovering(true)
          }}
          onPointerLeave={() => setHovering(false)}
          onFocus={() => {
            setLoadPreviews(true)
            setFocused(true)
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
          }}
        >
          <div
            ref={carouselViewportRef}
            className="work-carousel -mx-2 overflow-x-auto"
            onPointerLeave={handleDragEnd}
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            onTouchStart={() => setTouching(true)}
            onTouchEnd={() => setTouching(false)}
            onTouchCancel={() => setTouching(false)}
          >
            <div className="flex py-2 cursor-grab active:cursor-grabbing select-none">
              {(canLoop ? loopingSamples : workSamples).map((sample, index) => (
                <div
                  key={sample.file + '-' + index}
                  className="w-full flex-none px-2 sm:w-1/2 lg:w-1/4"
                  aria-hidden={index >= workSamples.length}
                >
                  <PreviewButton
                    sample={sample}
                    sizes={carouselImageSizes}
                    isDark={isDark}
                    tabIndex={index >= workSamples.length ? -1 : 0}
                    deferred={!loadPreviews && index > 0}
                    onOpen={handleSampleClick}
                    onDragStart={(event) => event.preventDefault()}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 flex items-center justify-center gap-4 sm:mt-6">
            <GalleryControl
              action="previous"
              label="Previous work sample"
              onClick={(event) => moveCarousel(event, -1)}
            />
            <button
              type="button"
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true })
                setIsModalOpen(true)
              }}
              className="wt-button wt-button--outline"
            >
              See all
            </button>
            <GalleryControl
              action="next"
              label="Next work sample"
              onClick={(event) => moveCarousel(event, 1)}
            />
          </div>
        </div>
      </div>
      <GalleryDialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        labelledBy={galleryTitleId}
        className="flex h-full max-w-[var(--content-width)] flex-col"
      >
        <div className="gallery-heading">
          <h3 id={galleryTitleId} className="text-xl font-bold sm:text-2xl">
            WavyThoughts
          </h3>
          <GalleryControl action="close" onClick={() => setIsModalOpen(false)} />
        </div>
        <p className="text-center text-sm text-[var(--muted)]">A glimpse at the latest pieces.</p>
        <div className="glass-scroll mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 sm:mt-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {workSamples.map((sample) => (
              <PreviewButton
                key={sample.file}
                sample={sample}
                sizes={gridImageSizes}
                isDark={isDark}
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
        className="max-w-5xl overflow-y-auto"
      >
        <div onKeyDown={handleLightboxKeyDown}>
          <div className="gallery-heading">
            <h3 id={lightboxTitleId} className="wt-label">
              WavyThought<span className="sr-only"> work image</span>
            </h3>
            <GalleryControl action="close" label="Close image" onClick={closeActiveImage} />
          </div>
          <div className="gallery-stage">
            <div
              className="gallery-media"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={() => {
                touchStartXRef.current = null
              }}
              onClick={handleModalImageClick}
              style={{ touchAction: 'pan-y pinch-zoom' }}
            >
              {activeSampleIndex !== null && (
                <LightboxImage
                  key={workSamples[activeSampleIndex].file}
                  sample={workSamples[activeSampleIndex]}
                  isDark={isDark}
                />
              )}
            </div>

            <GalleryControl action="previous" onClick={showPrevImage} />
            <span className="wt-label gallery-count" aria-live="polite" aria-atomic="true">
              {activeSampleIndex !== null && (
                <>
                  {activeSampleIndex + 1} of {workSamples.length}
                  <span className="sr-only">, {workSamples[activeSampleIndex].alt}</span>
                </>
              )}
            </span>
            <GalleryControl action="next" onClick={showNextImage} />
          </div>
        </div>
      </GalleryDialog>
    </section>
  )
}

export default WorkSamples
