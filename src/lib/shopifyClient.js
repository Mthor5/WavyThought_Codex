import { SHOPIFY_BUY_BUTTON_CONFIG, SHOPIFY_PRODUCT_OPTIONS } from '../config/shopify.js'

const scriptId = 'wavythought-shopify-buy-sdk'
let uiPromise

const loadShopifySdk = () => {
  if (window.ShopifyBuy?.UI) return Promise.resolve(window.ShopifyBuy)

  return new Promise((resolve, reject) => {
    let script = document.getElementById(scriptId)
    const isNewScript = !script
    if (!script) {
      script = document.createElement('script')
      script.id = scriptId
      script.async = true
      script.src = SHOPIFY_BUY_BUTTON_CONFIG.scriptUrl
    }

    const cleanup = () => {
      clearTimeout(timeout)
      script.removeEventListener('load', handleLoad)
      script.removeEventListener('error', handleError)
    }
    const handleError = () => {
      cleanup()
      script.remove()
      reject(new Error('The shop could not connect to Shopify'))
    }
    const handleLoad = () => {
      if (!window.ShopifyBuy?.UI) {
        handleError()
        return
      }
      cleanup()
      resolve(window.ShopifyBuy)
    }
    const timeout = setTimeout(handleError, 20000)
    script.addEventListener('load', handleLoad)
    script.addEventListener('error', handleError)
    if (isNewScript) document.head.appendChild(script)
  })
}

const initializeUi = async (ShopifyBuy) => {
  const { domain, storefrontAccessToken } = SHOPIFY_BUY_BUTTON_CONFIG
  const client = ShopifyBuy.buildClient({ domain, storefrontAccessToken })
  let timeout
  try {
    const ui = await Promise.race([
      ShopifyBuy.UI.onReady(client),
      new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error('Shopify initialization timed out')), 20000)
      }),
    ])
    if (!ui?.createComponent) throw new Error('Shopify is unavailable')
    return ui
  } finally {
    clearTimeout(timeout)
  }
}

// One UI instance shares the cart between cards and gallery buttons.
export const getShopifyUi = () => {
  if (!uiPromise) {
    uiPromise = loadShopifySdk()
      .then(initializeUi)
      .catch((error) => {
        uiPromise = undefined
        throw error
      })
  }
  return uiPromise
}

export const mountShopifyProduct = (host, productId, onError) => {
  const node = document.createElement('div')
  host.appendChild(node)
  let active = true
  let ui
  let component
  let timeout

  const removeProduct = (product) => {
    if (product?.node?.parentNode) product.destroy()
    // Match only this embed. The gallery and the card can show the same product.
    const products = ui?.components?.product
    const index = products?.findIndex((entry) => entry === product || entry.node === node) ?? -1
    if (index !== -1) products.splice(index, 1)
  }
  const dispose = () => {
    if (!active) return
    active = false
    clearTimeout(timeout)
    if (!component) {
      // Let pending SDK work finish off-screen, even when the user immediately retries.
      document.createDocumentFragment().appendChild(node)
    }
    removeProduct(component)
  }
  const fail = (error) => {
    if (!active || component) return
    dispose()
    onError(error)
  }
  // SDK versions may deliver the product through the event, the promise, or both.
  const onReady = (product) => {
    if (!product) return
    if (!active) {
      removeProduct(product)
      return
    }
    clearTimeout(timeout)
    component = product
  }

  const mount = async () => {
    ui = await getShopifyUi()
    if (!active) return
    timeout = setTimeout(() => fail(new Error('Shopify purchase controls timed out')), 30000)
    const { product } = SHOPIFY_PRODUCT_OPTIONS
    const created = await ui.createComponent('product', {
      id: productId,
      node,
      moneyFormat: SHOPIFY_BUY_BUTTON_CONFIG.moneyFormat,
      options: {
        ...SHOPIFY_PRODUCT_OPTIONS,
        product: {
          ...product,
          events: {
            ...product.events,
            beforeInit(loading) {
              // Sorting can reinitialize the iframe. Keep the shopper's chosen variant.
              if (loading.selectedVariant?.id) {
                loading.defaultStorefrontVariantId = loading.selectedVariant.id
              }
              product.events?.beforeInit?.call(this, loading)
            },
            afterInit(loaded) {
              onReady(loaded)
              product.events?.afterInit?.call(this, loaded)
            },
          },
        },
      },
    })
    onReady(created)
  }
  mount().catch(fail)
  return dispose
}
