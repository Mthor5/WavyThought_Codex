import { Suspense, lazy, useState } from 'react'
import GalleryDialog from '../components/GalleryDialog'
import GalleryControl from '../components/GalleryControl'
import AssetStatus from '../components/AssetStatus'
import AssetErrorBoundary from '../components/AssetErrorBoundary'
import { getConceptSlides } from './catalog'
import GalleryImage from './GalleryImage'

const ModelViewerSlide = lazy(() => import('../components/ModelViewerSlide'))

const GallerySlide = ({ slide, concept, index, count, isDark }) => {
  if (slide.type === 'image') {
    return (
      <GalleryImage
        key={slide.src}
        src={slide.src}
        alt={slide.alt || `${concept.title} slide ${index + 1} of ${count}`}
        className={
          concept.id === 'concept-01'
            ? 'h-full w-full object-contain p-6'
            : 'h-full w-full object-cover'
        }
        isDark={isDark}
      />
    )
  }
  if (['glb', 'gltf'].includes(slide.format)) {
    return (
      <AssetErrorBoundary isDark={isDark} label="3D viewer" resetKey={slide.src}>
        <Suspense fallback={<AssetStatus isDark={isDark}>Loading 3D</AssetStatus>}>
          <ModelViewerSlide src={slide.src} pivot={concept.modelPivot} isDark={isDark} />
        </Suspense>
      </AssetErrorBoundary>
    )
  }
  const buttonClass = `rounded-full border px-6 py-2 text-[0.6rem] font-semibold uppercase tracking-[0.35em] transition ${
    isDark
      ? 'border-white/25 text-white hover:bg-white/10'
      : 'border-[#1f1b1f]/20 text-[#1f1b1f] hover:bg-white'
  }`
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center ${isDark ? 'text-white' : 'text-[#1f1b1f]'}`}
    >
      {slide.format === 'usdz' ? (
        <>
          <p className="text-xs uppercase tracking-[0.4em]">3D asset available</p>
          <p className="text-sm opacity-80">
            Open this view on an iPhone/iPad to launch the USDZ model in AR.
          </p>
          <a href={slide.src} rel="ar" className={buttonClass}>
            Open in AR
          </a>
        </>
      ) : (
        <>
          <p className="text-xs uppercase tracking-[0.4em]">Download 3D asset</p>
          <p className="text-sm opacity-80">
            This format isn&apos;t supported inline yet, but you can download it below.
          </p>
          <a href={slide.src} download className={buttonClass}>
            Download File
          </a>
        </>
      )}
    </div>
  )
}

const ShopGallery = ({ concept, startIndex = 0, isDark, onClose }) => {
  const slides = getConceptSlides(concept)
  const [index, setIndex] = useState(() => Math.max(0, Math.min(startIndex, slides.length - 1)))
  const slide = slides[index]
  const subtleText = isDark ? 'text-white/60' : 'text-[#615167]'
  const panelClass = isDark
    ? 'border border-white/20 bg-white/5 text-white shadow-[0_55px_160px_rgba(0,0,0,0.7)] backdrop-blur-[22px]'
    : 'border border-white/60 bg-white/30 text-[#1f1b1f] shadow-[0_45px_140px_rgba(31,27,31,0.18)] backdrop-blur-[22px]'
  const imageShellClass = isDark
    ? 'border-white/20 bg-black/25 shadow-[0_35px_90px_rgba(0,0,0,0.55)]'
    : 'border-white/70 bg-white shadow-[0_35px_90px_rgba(31,27,31,0.18)]'
  const thumbClass = isDark ? 'border-white/20 bg-white/5' : 'border-[#1f1b1f]/15 bg-white'
  const thumbActive = isDark ? 'ring-2 ring-white/90' : 'ring-2 ring-[#1f1b1f]'

  const moveSlide = (direction) => {
    if (slides.length > 1)
      setIndex((previous) => (previous + direction + slides.length) % slides.length)
  }
  const handleKey = (event) => {
    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.target.closest('input, select, textarea, [contenteditable="true"]')
    )
      return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      moveSlide(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  return (
    <GalleryDialog
      open
      onClose={onClose}
      labelledBy="shop-gallery-title"
      isDark={isDark}
      className={`relative w-full max-w-4xl overflow-y-auto rounded-[36px] p-5 sm:p-8 ${panelClass}`}
    >
      <div onKeyDown={handleKey}>
        <GalleryControl
          action="close"
          onClick={onClose}
          isDark={isDark}
          className="sticky top-0 z-20 ml-auto flex h-9 w-9 text-lg font-semibold"
        />
        <div className="space-y-5 pt-6 sm:space-y-6 sm:pt-2">
          <div className="text-center">
            <p className={`text-[0.6rem] uppercase tracking-[0.35em] ${subtleText}`}>
              {concept.label}
            </p>
            <h2 id="shop-gallery-title" className="mt-2 text-2xl font-semibold">
              {concept.title}
            </h2>
            <p className={`mt-2 text-sm ${isDark ? 'text-white/70' : 'text-[#4f4656]'}`}>
              {concept.blurb}
            </p>
          </div>
          <div className="relative">
            <div
              className={`relative mx-auto w-full max-w-3xl overflow-hidden rounded-[32px] border ${imageShellClass}`}
              style={{ width: 'min(100%, 70vh)' }}
            >
              <div className="aspect-square w-full">
                {slide && (
                  <GallerySlide
                    slide={slide}
                    concept={concept}
                    index={index}
                    count={slides.length}
                    isDark={isDark}
                  />
                )}
              </div>
            </div>
            {slides.length > 1 && (
              <>
                <GalleryControl
                  action="previous"
                  label="View previous slide"
                  onClick={() => moveSlide(-1)}
                  isDark={isDark}
                  className="absolute left-2 top-1/2 hidden h-16 w-11 -translate-y-1/2 text-3xl sm:flex"
                />
                <GalleryControl
                  action="next"
                  label="View next slide"
                  onClick={() => moveSlide(1)}
                  isDark={isDark}
                  className="absolute right-2 top-1/2 hidden h-16 w-11 -translate-y-1/2 text-3xl sm:flex"
                />
              </>
            )}
          </div>
          <p
            className={`text-center text-[0.65rem] uppercase tracking-[0.35em] ${subtleText}`}
            aria-live="polite"
          >
            View {index + 1} of {slides.length || 1}
          </p>
          {slides.length > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {slides.map((item, itemIndex) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setIndex(itemIndex)}
                  className={`h-16 w-16 overflow-hidden rounded-2xl border transition ${thumbClass} ${itemIndex === index ? thumbActive : 'opacity-70 hover:opacity-100'}`}
                  aria-label={`View ${concept.title} slide ${itemIndex + 1}`}
                  aria-pressed={itemIndex === index}
                >
                  {item.type === 'image' ? (
                    <img
                      src={item.previewSrc || item.src}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div
                      className={`flex h-full w-full items-center justify-center text-[0.55rem] font-semibold uppercase tracking-[0.35em] ${isDark ? 'text-white' : 'text-[#1f1b1f]'}`}
                    >
                      3D
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </GalleryDialog>
  )
}

export default ShopGallery
