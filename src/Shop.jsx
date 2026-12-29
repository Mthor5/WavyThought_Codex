import { useMemo, useState } from 'react'
import { SHOPIFY_BUY_BUTTON_CONFIG } from './config/shopify'
import useLights from './hooks/useLights'
import SiteControls from './components/SiteControls'
import SiteFooter from './components/SiteFooter'
import ScrollToTop from './components/ScrollToTop'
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
  const bannerCopy =
    'Limited experiments and texture studies. Custom project requests stay open via the main form.'
  const pageBackground = lightsOff ? 'bg-[#1b1a20] text-white' : 'bg-[#fdfcfc] text-[#1f1b1f]'
  const heroMutedText = lightsOff ? 'text-white/70' : 'text-[#3c3c3c]'
  const infoPanelClass = lightsOff
    ? 'border-white/10 bg-white/5 text-white/70'
    : 'border-[#1f1b1f]/10 bg-white/80 text-[#2d2530]'
  const infoPanelBadge = lightsOff ? 'text-white/80' : 'text-[#6f5a82]'
  const smileyFaceSrc = '/previews/smile-480.webp'
  const logo = lightsOff ? '/previews/shop-dark' : '/previews/shop'

  const openGallery = (concept, startIndex = 0) => {
    if (getConceptSlides(concept).length > 0) setGallery({ concept, startIndex })
  }

  return (
    <div className={`relative min-h-screen overflow-hidden ${pageBackground}`}>
      <SiteControls
        isDark={lightsOff}
        onToggleLights={toggleLights}
        homeHref="/"
        topClassName="top-4 sm:top-24"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center sm:hidden">
        <div className="relative h-[260px] w-[420px] max-w-none -translate-y-12 scale-x-[0.92] scale-y-[0.65]">
          <div className="absolute inset-x-[-18%] top-6 mx-auto h-[190px] rotate-[-6deg] rounded-[999px] bg-[radial-gradient(circle_at_26%_35%,rgba(255,205,70,0.55),rgba(255,135,20,0.35),rgba(255,205,70,0))] blur-[65px]" />
          <div className="absolute inset-x-[-6%] top-26 mx-auto h-[185px] rotate-[4deg] rounded-[999px] bg-[radial-gradient(circle_at_52%_72%,rgba(255,115,35,0.55),rgba(255,85,20,0.35),rgba(255,115,35,0))] blur-[60px]" />
          <div className="absolute inset-x-[8%] top-30 mx-auto h-[185px] rotate-[16deg] rounded-[999px] bg-[radial-gradient(circle_at_80%_32%,rgba(255,100,210,0.6),rgba(255,60,160,0.4),rgba(255,100,210,0))] blur-[70px]" />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 hidden justify-center sm:flex">
        <div className="relative h-72 w-[760px] max-w-full -translate-y-6">
          <div className="absolute inset-x-0 top-2 mx-auto h-64 rounded-[999px] bg-[radial-gradient(circle_at_15%_30%,rgba(255,205,133,0.45),rgba(255,205,133,0))] blur-[55px]" />
          <div className="absolute inset-x-[-20%] top-6 mx-auto h-60 rotate-[12deg] rounded-[999px] bg-[radial-gradient(circle_at_80%_30%,rgba(255,115,201,0.6),rgba(255,115,201,0))] blur-[85px]" />
          <div className="absolute inset-x-[-25%] top-0 mx-auto h-64 rotate-[-6deg] rounded-[999px] bg-[radial-gradient(circle_at_30%_70%,rgba(255,165,0,0.35),rgba(255,165,0,0))] blur-[95px]" />
        </div>
      </div>
      <main className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col gap-16 px-4 pb-24 pt-28 sm:pt-32">
        <header className="text-center">
          <img
            src={`${logo}-800.webp`}
            srcSet={`${logo}-480.webp 480w, ${logo}-800.webp 800w, ${logo}-1200.webp 1200w`}
            sizes="(max-width: 464px) calc(100vw - 64px), 400px"
            width="2760"
            height="1005"
            fetchPriority="high"
            alt="WavyThought logo"
            className="mx-auto w-full max-w-[400px] opacity-90"
          />
          <p
            className={`text-xs uppercase tracking-[0.42em] ${heroMutedText}`}
            style={{ marginTop: '30px' }}
          >
            WavyThought Studio
          </p>
          <h1 className="mt-3 text-[clamp(1.25rem,7.3vw,2.25rem)] font-semibold uppercase tracking-[0.26em] max-[360px]:tracking-[0.18em] sm:text-5xl sm:tracking-[0.35em]">
            Shop Experiments
          </h1>
          <p className={`mx-auto mt-5 max-w-2xl text-base sm:text-lg ${heroMutedText}`}>
            A rotating selection of generative objects, lighting concepts, and limited drops. Reach
            out for commissions or special runs anytime via the form.
          </p>
        </header>
        <section
          className={`space-y-5 rounded-[40px] border p-6 text-center text-xs uppercase tracking-[0.38em] backdrop-blur md:flex md:items-center md:justify-between md:space-y-0 md:text-left ${infoPanelClass}`}
        >
          <p className={heroMutedText}>{bannerCopy}</p>
          <a
            href="/#contact"
            className={`inline-block text-[0.55rem] underline underline-offset-4 ${infoPanelBadge}`}
          >
            Custom inquiries
          </a>
        </section>
        <div className="relative">
          <div
            className="pointer-events-none absolute top-6 hidden w-60 sm:block -z-10"
            style={{ left: '-220px' }}
          >
            <img
              src={smileyFaceSrc}
              alt=""
              loading="lazy"
              width="1314"
              height="1308"
              className="w-full rotate-[-16deg] opacity-90 drop-shadow-[0_25px_60px_rgba(0,0,0,0.35)]"
            />
          </div>
          <div className="relative z-10">
            <SortMenu value={activeSort} onChange={setActiveSort} isDark={lightsOff} />
            <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
          </div>
          <div className="pointer-events-none mt-6 flex justify-center sm:hidden -z-10">
            <img
              src={smileyFaceSrc}
              alt=""
              loading="lazy"
              width="1314"
              height="1308"
              className="h-24 w-24 rotate-[-12deg] opacity-80 drop-shadow-[0_15px_35px_rgba(0,0,0,0.25)]"
            />
          </div>
        </div>
        <SiteFooter isDark={lightsOff} />
      </main>
      {gallery && (
        <ShopGallery
          key={gallery.concept.id}
          concept={gallery.concept}
          startIndex={gallery.startIndex}
          isDark={lightsOff}
          onClose={() => setGallery(null)}
        />
      )}
      <ScrollToTop isDark={lightsOff} />
    </div>
  )
}

export default Shop
