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
  '(max-width: 639px) calc(100vw - 32px), (max-width: 1023px) calc(50vw - 28px), 240px'
const gridImageSizes =
  '(max-width: 639px) calc(50vw - 52px), (max-width: 1023px) calc(33.333vw - 64px), 242px'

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
  className,
  imageClassName = '',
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
    <div className={`relative aspect-square ${className}`}>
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
          className={`h-full w-full object-cover ${imageClassName} ${deferred ? 'hidden' : ''} ${status === 'ready' ? '' : 'invisible'}`}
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
    <div
      className={`relative w-full ${status === 'ready' ? '' : 'min-h-[min(40vh,calc(100dvh-176px))]'}`}
    >
      <img
        src={`/Work Samples/${encodeURIComponent(sample.file)}?v=${galleryPhotoVersion}${attempt ? `&retry=${attempt}` : ''}`}
        alt={sample.alt}
        className={`mx-auto max-h-[min(75vh,calc(100dvh-176px))] rounded-[24px] object-contain ${status === 'ready' ? '' : 'invisible'}`}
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
      const advance = remainder + (elapsed * cardWidth) / 3000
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
  const lightboxControlClass = 'flex h-11 w-11 text-2xl lg:absolute lg:top-1/2 lg:-translate-y-1/2'

  return (
    <section className="px-4 py-16">
      <div className={`mx-auto max-w-5xl text-center ${isDark ? 'text-white' : 'text-[#1f1b1f]'}`}>
        <h2 id="work" className="section-heading scroll-mt-24">
          Work from us
        </h2>
        <p className={`mt-3 text-base ${isDark ? 'text-white/70' : 'text-[#5c5a60]'}`}>
          A few Waves we&apos;ve already carved, printed, and coaxed into reality.
        </p>
        <div
          ref={carouselViewportRef}
          role="region"
          aria-label="Work samples"
          aria-roledescription="carousel"
          className="mt-6 -mx-2 overflow-x-auto sm:-mx-3"
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') setHovering(true)
          }}
          onPointerLeave={() => {
            setHovering(false)
            handleDragEnd()
          }}
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          onTouchStart={() => setTouching(true)}
          onTouchEnd={() => setTouching(false)}
          onTouchCancel={() => setTouching(false)}
          onFocus={(event) => {
            setLoadPreviews(true)
            setFocused(event.target.matches(':focus-visible'))
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
          }}
        >
          <div className="flex py-4 sm:py-5 cursor-grab active:cursor-grabbing select-none">
            {(canLoop ? loopingSamples : workSamples).map((sample, index) => (
              <div
                key={`${sample.file}-${index}`}
                className="w-full flex-none px-2 sm:w-1/2 sm:px-3 lg:w-1/4"
                aria-hidden={index >= workSamples.length}
              >
                <div className="group flex h-full flex-col items-center justify-center rounded-[32px] bg-transparent transition hover:-translate-y-1">
                  <PreviewButton
                    sample={sample}
                    sizes={carouselImageSizes}
                    isDark={isDark}
                    tabIndex={index >= workSamples.length ? -1 : 0}
                    deferred={!loadPreviews && index > 0}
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
          className={`text-center font-rounded text-xl uppercase tracking-[0.3em] max-[400px]:text-base max-[400px]:tracking-[0.16em] ${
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
                key={sample.file}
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
        className={`w-full max-w-4xl rounded-[36px] border p-2 ${modalPanelClasses}`}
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
            className="absolute right-4 top-4 z-20 flex h-11 w-11 text-lg font-semibold"
          />
          <div
            className="flex items-center justify-center rounded-[28px] bg-transparent p-2"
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
          <div className="flex items-center justify-center gap-6 pb-2 lg:p-0">
            <GalleryControl
              action="previous"
              onClick={showPrevImage}
              isDark={isDark}
              className={`${lightboxControlClass} lg:left-0 lg:-translate-x-[calc(100%+0.75rem)]`}
            />
            <span className="text-sm lg:sr-only" aria-live="polite" aria-atomic="true">
              {activeSampleIndex !== null && (
                <>
                  {activeSampleIndex + 1} of {workSamples.length}
                  <span className="sr-only">, {workSamples[activeSampleIndex].alt}</span>
                </>
              )}
            </span>
            <GalleryControl
              action="next"
              onClick={showNextImage}
              isDark={isDark}
              className={`${lightboxControlClass} lg:right-0 lg:translate-x-[calc(100%+0.75rem)]`}
            />
          </div>
        </div>
      </GalleryDialog>
    </section>
  )
}

export default WorkSamples
