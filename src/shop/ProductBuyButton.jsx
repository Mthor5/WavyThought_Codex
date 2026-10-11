import { useEffect, useRef, useState } from 'react'
import { SHOPIFY_BUY_BUTTON_CONFIG, SHOPIFY_PRODUCT_OPTIONS } from '../config/shopify'
import { destroyShopifyProduct, getShopifyUi } from '../lib/shopifyClient'

const ProductBuyButton = ({ productId, nodeId, isDark = false }) => {
  const hostRef = useRef(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const host = hostRef.current
    if (!host || !productId) return undefined
    let cancelled = false
    let ui
    let component
    let readyTimeout
    let stopWaiting
    const node = document.createElement('div')
    host.appendChild(node)

    const mountProduct = async () => {
      try {
        ui = await getShopifyUi()
        if (cancelled) return
        let resolveReady
        let rejectReady
        const ready = new Promise((resolve, reject) => {
          resolveReady = resolve
          rejectReady = reject
          stopWaiting = () => resolve(undefined)
          readyTimeout = setTimeout(
            () => reject(new Error('Shopify purchase controls timed out')),
            30000
          )
        })
        const creation = ui.createComponent('product', {
          id: productId,
          node,
          moneyFormat: SHOPIFY_BUY_BUTTON_CONFIG.moneyFormat,
          options: {
            ...SHOPIFY_PRODUCT_OPTIONS,
            product: {
              ...SHOPIFY_PRODUCT_OPTIONS.product,
              events: {
                ...SHOPIFY_PRODUCT_OPTIONS.product.events,
                beforeInit(loadingComponent) {
                  // Moving a product iframe during sorting makes the SDK initialize it again.
                  if (loadingComponent.selectedVariant?.id) {
                    loadingComponent.defaultStorefrontVariantId =
                      loadingComponent.selectedVariant.id
                  }
                  SHOPIFY_PRODUCT_OPTIONS.product.events?.beforeInit?.call(this, loadingComponent)
                },
                afterInit(loadedComponent) {
                  component = loadedComponent
                  resolveReady(loadedComponent)
                  SHOPIFY_PRODUCT_OPTIONS.product.events?.afterInit?.call(this, loadedComponent)
                  if (cancelled) destroyShopifyProduct(ui, loadedComponent)
                },
              },
            },
          },
        })
        Promise.resolve(creation).then((createdComponent) => {
          if (createdComponent) {
            component = createdComponent
            resolveReady(createdComponent)
          }
          if (cancelled) {
            component ||= ui.components?.product?.find((entry) => entry.node === node)
            destroyShopifyProduct(ui, component)
          }
        }, rejectReady)
        component = await ready
        clearTimeout(readyTimeout)
        if (cancelled) return
        if (!component) {
          component = ui.components?.product?.find((entry) => entry.node === node)
          throw new Error('Shopify did not load the purchase controls')
        }
      } catch (loadError) {
        clearTimeout(readyTimeout)
        component ||= ui?.components?.product?.find((entry) => entry.node === node)
        destroyShopifyProduct(ui, component)
        if (cancelled) return
        console.error('Unable to load Shopify purchase controls', loadError)
        setError(true)
      }
    }
    mountProduct()

    return () => {
      cancelled = true
      clearTimeout(readyTimeout)
      stopWaiting?.()
      if (component) {
        destroyShopifyProduct(ui, component)
      } else {
        // A pending SDK initialization may still finish after React unmounts.
        // Keep its private node detached until that promise can destroy it.
        document.createDocumentFragment().appendChild(node)
      }
    }
  }, [productId, attempt])

  const retry = () => {
    setError(false)
    setAttempt((previous) => previous + 1)
  }

  return (
    <div className="w-full" aria-live="polite">
      <div
        ref={hostRef}
        id={nodeId}
        className="shopify-buy-button-host"
        style={{ minHeight: '54px', overflow: 'visible', padding: '6px 0' }}
      />
      {error && (
        <div
          className={`space-y-2 text-center text-xs ${isDark ? 'text-white/70' : 'text-[#615167]'}`}
        >
          <p>Purchase controls could not load.</p>
          <button type="button" className="underline underline-offset-4" onClick={retry}>
            Try again
          </button>
          <p>
            <a href="mailto:hello@wavythought.com" className="underline underline-offset-4">
              Contact us for help
            </a>
          </p>
        </div>
      )}
    </div>
  )
}

export default ProductBuyButton
