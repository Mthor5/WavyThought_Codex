import { getConceptSlides } from './catalog'
import ProductBuyButton from './ProductBuyButton'

const previewSizes =
  '(min-width: 1184px) 318px, (min-width: 1008px) calc(33.33vw - 74px), (min-width: 640px) calc(50vw - 76px), calc(100vw - 70px)'

const ProductCard = ({ concept, isDark, pricing, shopifyMount, onOpenGallery }) => {
  const slides = getConceptSlides(concept)
  const primaryImage = slides.find((slide) => slide.type === 'image')
  const hasGallery = slides.length > 0
  const hasModel = slides.some((slide) => slide.type === 'model')
  const previewClass =
    concept.id === 'concept-01'
      ? 'object-contain p-2 scale-[1.18] motion-safe:group-hover:scale-[1.23]'
      : 'object-cover motion-safe:group-hover:scale-[1.04]'
  const priceDisplay = shopifyMount ? pricing?.display : `$${concept.price.toLocaleString('en-US')}`

  const openGallery = (event) => {
    event.currentTarget.focus({ preventScroll: true })
    onOpenGallery(concept)
  }

  return (
    <article
      id={concept.id}
      className="wt-panel flex h-full min-w-0 scroll-mt-24 flex-col p-4 sm:p-5"
    >
      <button
        type="button"
        onClick={hasGallery ? openGallery : undefined}
        disabled={!hasGallery}
        className="group relative flex aspect-square w-full shrink-0 items-center justify-center overflow-hidden rounded-[var(--media-radius)] border border-[color:var(--line)] bg-[var(--field)] disabled:cursor-not-allowed disabled:opacity-70"
        aria-label={hasGallery ? `View ${concept.title} gallery` : undefined}
      >
        {primaryImage ? (
          <img
            src={primaryImage.previewSrc || primaryImage.src}
            srcSet={primaryImage.previewSrcSet}
            sizes={primaryImage.previewSrcSet ? previewSizes : undefined}
            alt={primaryImage.alt || `${concept.title} preview`}
            className={`absolute inset-0 h-full w-full motion-safe:transition-transform motion-safe:duration-500 ${previewClass}`}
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
          <span className="wt-label pointer-events-none absolute">3D View</span>
        )}
        {hasGallery && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 inline-flex h-8 items-center gap-2 rounded-full border border-white/25 bg-[#1b1521c9] px-2 text-xs font-bold tracking-wider text-white backdrop-blur-sm"
          >
            {hasModel && primaryImage && <span className="pl-1">3D</span>}
            <svg
              width="15"
              height="15"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3h5v5m0-5-5.5 5.5M8 17H3v-5m0 5 5.5-5.5" />
            </svg>
          </span>
        )}
      </button>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="wt-label text-[color:var(--muted)]">{concept.label}</p>
        <div className="flex min-h-7 items-center gap-2" role="status">
          {priceDisplay ? (
            <span className="text-lg font-bold tabular-nums">{priceDisplay}</span>
          ) : pricing?.status === 'error' ? (
            <>
              <span className="text-sm">Price unavailable.</span>
              <button
                type="button"
                className="min-h-11 text-sm font-bold underline underline-offset-4"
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
      </div>
      <h2 className="mt-1 text-pretty text-[1.3125rem] font-bold leading-tight">{concept.title}</h2>
      <p className="mt-2 text-pretty text-[0.9375rem] leading-relaxed text-[color:var(--muted)]">
        {concept.blurb}
      </p>
      <div className="mt-auto pt-5">
        {shopifyMount ? (
          <ProductBuyButton productId={shopifyMount.productId} nodeId={shopifyMount.nodeId} />
        ) : (
          <a
            href="/#contact"
            className="wt-button wt-button--outline w-full"
            aria-label={`Inquire to order ${concept.title} via the contact form`}
          >
            Inquire to order
          </a>
        )}
      </div>
    </article>
  )
}

export default ProductCard
