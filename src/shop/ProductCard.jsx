import { getConceptSlides } from './catalog'
import ProductBuyButton from './ProductBuyButton'

const previewSizes =
  '(min-width: 1024px) 266px, (min-width: 640px) calc(50vw - 78px), calc(100vw - 114px)'

const ProductCard = ({ concept, isDark, pricing, shopifyMount, onOpenGallery }) => {
  const slides = getConceptSlides(concept)
  const primaryImage = slides.find((slide) => slide.type === 'image')
  const hasGallery = slides.length > 0
  const hasModel = slides.some((slide) => slide.type === 'model')
  const shellClass = isDark
    ? 'border-white/15 bg-white/5 text-white/80'
    : 'border-[#1f1b1f]/20 bg-white/95 text-[#1f1b1f]/85 shadow-[0_18px_45px_rgba(31,27,31,0.08)]'
  const subtleText = isDark ? 'text-white/60' : 'text-[#615167]'
  const previewClass =
    concept.id === 'concept-01'
      ? 'object-contain p-2 scale-[1.2] transform transition-transform duration-500 group-hover:scale-[1.28]'
      : 'object-cover'
  const priceDisplay = shopifyMount ? pricing?.display : `$${concept.price.toLocaleString('en-US')}`

  const openGallery = (event) => {
    event.currentTarget.focus({ preventScroll: true })
    onOpenGallery(concept)
  }

  return (
    <article
      id={concept.id}
      className={`flex h-full scroll-mt-20 flex-col rounded-[32px] p-6 backdrop-blur ${shellClass}`}
    >
      <button
        type="button"
        onClick={hasGallery ? openGallery : undefined}
        disabled={!hasGallery}
        className={`group relative mb-4 flex aspect-square w-full items-center justify-center overflow-hidden rounded-[28px] border transition ${
          isDark ? 'border-white/15 bg-white/5' : 'border-[#1f1b1f]/10 bg-white/70'
        } ${
          hasGallery
            ? 'cursor-pointer hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff7bd5]'
            : 'cursor-not-allowed opacity-70'
        }`}
        aria-label={hasGallery ? `View ${concept.title} gallery` : undefined}
      >
        {primaryImage ? (
          <img
            src={primaryImage.previewSrc || primaryImage.src}
            srcSet={primaryImage.previewSrcSet}
            sizes={primaryImage.previewSrcSet ? previewSizes : undefined}
            alt={primaryImage.alt || `${concept.title} preview`}
            className={`h-full w-full ${previewClass}`}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div
            className={`h-full w-full bg-gradient-to-br ${
              isDark
                ? 'from-white/15 via-[#ff7bd5]/15 to-transparent'
                : 'from-[#f4e7ff]/80 via-[#ffe3f6]/60 to-transparent'
            }`}
          />
        )}
        {hasModel && !primaryImage && (
          <span
            className={`pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-semibold uppercase tracking-[0.4em] ${isDark ? 'text-white' : 'text-[#1f1b1f]'}`}
          >
            3D View
          </span>
        )}
        {hasGallery && (
          <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/40 px-4 py-1 text-[0.55rem] uppercase tracking-[0.35em] text-white opacity-0 transition group-hover:opacity-100">
            View
          </span>
        )}
      </button>
      <div className="flex flex-1 flex-col">
        <p className={`text-[0.6rem] uppercase tracking-[0.38em] ${subtleText}`}>{concept.label}</p>
        <h2 className={`mt-2 text-xl font-semibold ${isDark ? 'text-white' : 'text-[#1f1b1f]'}`}>
          {concept.title}
        </h2>
        <p className={`mt-3 text-sm ${subtleText}`}>{concept.blurb}</p>
        <div className="mt-4 flex flex-1 flex-col">
          <div className="flex min-h-7 items-center gap-2" role="status">
            {priceDisplay ? (
              <span className="text-lg font-semibold tracking-[0.1em]">{priceDisplay}</span>
            ) : pricing?.status === 'error' ? (
              <>
                <span className="text-sm">Price unavailable.</span>
                <button
                  type="button"
                  className="min-h-8 text-sm underline underline-offset-4"
                  onClick={pricing.retry}
                  aria-label={`Retry price for ${concept.title}`}
                >
                  Retry
                </button>
              </>
            ) : (
              <span className="text-sm">
                <span className="js-price-loading">Loading price…</span>
                <noscript>Enable JavaScript for live prices and ordering.</noscript>
              </span>
            )}
          </div>
          <div className="mt-auto flex flex-col gap-3 pt-4">
            {shopifyMount ? (
              <ProductBuyButton
                productId={shopifyMount.productId}
                nodeId={shopifyMount.nodeId}
                isDark={isDark}
              />
            ) : (
              <a
                href="/#contact"
                className={`text-xs uppercase tracking-[0.35em] underline underline-offset-4 ${subtleText}`}
              >
                Reach out via the main form to start an order.
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
