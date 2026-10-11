import { SHOPIFY_BUY_BUTTON_CONFIG } from '../config/shopify'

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

// One UI instance shares the cart between cards and gallery buttons.
export const getShopifyUi = () => {
  if (!uiPromise) {
    uiPromise = loadShopifySdk()
      .then((ShopifyBuy) => {
        const { domain, storefrontAccessToken } = SHOPIFY_BUY_BUTTON_CONFIG
        return ShopifyBuy.UI.onReady(ShopifyBuy.buildClient({ domain, storefrontAccessToken }))
      })
      .catch((error) => {
        uiPromise = undefined
        throw error
      })
  }
  return uiPromise
}

export const destroyShopifyProduct = (ui, component) => {
  if (!component) return
  if (component.node?.parentNode) component.destroy()
  // Removing by identity leaves other embeds for the same product intact.
  const products = ui.components?.product
  const index = products?.indexOf(component) ?? -1
  if (index !== -1) products.splice(index, 1)
}
