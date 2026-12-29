import { useMemo, useState } from 'react'
import { SHOPIFY_BUY_BUTTON_CONFIG } from './config/shopify'
import useLights from './hooks/useLights'
import SiteControls from './components/SiteControls'
import SiteFooter from './components/SiteFooter'
import useReducedEffects from './hooks/useReducedEffects'
import { getConceptSlides, sortConcepts } from './shop/catalog'
import useShopifyPricing from './shop/useShopifyPricing'
import ProductCard from './shop/ProductCard'
import ShopGallery from './shop/ShopGallery'
import SortMenu from './shop/SortMenu'

const shopifyConceptMap = new Map(
  (SHOPIFY_BUY_BUTTON_CONFIG.productMounts || [])
    .filter((entry) => entry?.conceptId && entry?.nodeId && entry?.productId)
    .map((entry) => [entry.conceptId, entry])
)

const Shop = () => {
  const { lightsOff, toggleLights } = useLights()
  const [gallery, setGallery] = useState(null)
  const [activeSort, setActiveSort] = useState('relevant')
  const prices = useShopifyPricing()
  const sortedConcepts = useMemo(() => sortConcepts(activeSort, prices), [activeSort, prices])
  const [motionPaused, setMotionPaused] = useState(false)
  const reduceEffects = useReducedEffects()
  const logo = lightsOff ? '/previews/shop-dark' : '/previews/shop'

  const openGallery = (concept, startIndex = 0) => {
    if (getConceptSlides(concept).length > 0) setGallery({ concept, startIndex })
  }

  return (
    <div className="wt-page wt-shop" id="top" tabIndex={-1}>
      <SiteControls
        shop
        isDark={lightsOff}
        onToggleLights={toggleLights}
        paused={motionPaused}
        onPause={() => setMotionPaused((paused) => !paused)}
        reduceEffects={reduceEffects}
      />
      <main className="wt-container">
        <header className="wt-hero">
          <img
            src={`${logo}-800.webp`}
            srcSet={`${logo}-480.webp 480w, ${logo}-800.webp 800w, ${logo}-1200.webp 1200w`}
            sizes="(max-width: 540px) 61vw, 330px"
            width="2760"
            height="1005"
            fetchPriority="high"
            alt="WavyThought logo"
            className="wt-wordmark"
          />
          <h1 className="wt-title">Shop Experiments</h1>
          <p className="wt-description">
            A rotating selection of generative objects, lighting concepts, and limited drops. Reach
            out for commissions or special runs anytime via the form.
          </p>
        </header>
        <div className="wt-shop-toolbar">
          <a href="/#contact" className="wt-text-link">
            Custom inquiries <span aria-hidden="true">↗</span>
          </a>
          <SortMenu value={activeSort} onChange={setActiveSort} isDark={lightsOff} />
        </div>
        <section className="wt-grid" aria-label="Products">
          {sortedConcepts.map((concept) => (
            <ProductCard
              key={concept.id}
              concept={concept}
              isDark={lightsOff}
              pricing={prices[concept.id]}
              shopifyMount={shopifyConceptMap.get(concept.id)}
              onOpenGallery={openGallery}
            />
          ))}
        </section>
        <img
          src="/previews/smile-480.webp"
          alt=""
          loading="lazy"
          width="1314"
          height="1308"
          className="wt-shop-smile"
        />
      </main>
      <SiteFooter />
      {gallery && (
        <ShopGallery
          key={gallery.concept.id}
          concept={gallery.concept}
          startIndex={gallery.startIndex}
          isDark={lightsOff}
          onClose={() => setGallery(null)}
        />
      )}
    </div>
  )
}

export default Shop
