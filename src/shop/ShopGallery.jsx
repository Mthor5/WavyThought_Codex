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
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
      {slide.format === 'usdz' ? (
        <>
          <p className="wt-label">3D asset available</p>
          <p className="text-sm opacity-80">
            Open this view on an iPhone/iPad to launch the USDZ model in AR.
          </p>
          <a href={slide.src} rel="ar" className="wt-button wt-button--outline">
            Open in AR
          </a>
        </>
      ) : (
        <>
          <p className="wt-label">Download 3D asset</p>
          <p className="text-sm opacity-80">
            This format isn&apos;t supported inline yet, but you can download it below.
          </p>
          <a href={slide.src} download className="wt-button wt-button--outline">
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
      className="glass-scroll max-w-4xl overflow-y-auto overscroll-contain"
    >
      <div onKeyDown={handleKey} className="text-center">
        <div className="gallery-heading sticky top-0 z-20">
          <p className="wt-label text-[var(--muted)]">{concept.label}</p>
          <GalleryControl action="close" onClick={onClose} />
        </div>
        <h2 id="shop-gallery-title" className="text-xl font-bold sm:text-2xl">
          {concept.title}
        </h2>
        <p className="mx-auto mt-1 max-w-xl text-sm text-[var(--muted)]">{concept.blurb}</p>
        <div className="gallery-stage">
          <div className="gallery-media shop-gallery-media relative mx-auto aspect-square overflow-hidden">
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
          {slides.length > 1 && (
            <GalleryControl
              action="previous"
              label="View previous slide"
              onClick={() => moveSlide(-1)}
            />
          )}
          <p className="wt-label gallery-count" aria-live="polite">
            View {index + 1} of {slides.length || 1}
          </p>
          {slides.length > 1 && (
            <GalleryControl action="next" label="View next slide" onClick={() => moveSlide(1)} />
          )}
        </div>
        {slides.length > 1 && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {slides.map((item, itemIndex) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setIndex(itemIndex)}
                className="gallery-thumbnail h-12 w-12 overflow-hidden rounded-xl sm:h-14 sm:w-14"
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
                  <span className="wt-label">3D</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </GalleryDialog>
  )
}

export default ShopGallery
