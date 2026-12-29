import { useEffect, useState } from 'react'
import ProductBuyButton from '../shop/ProductBuyButton'
import { SHOPIFY_BUY_BUTTON_CONFIG } from '../config/shopify'

const ShopifyCartGhost = () => {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    // Restore returning shoppers' carts after the studio page has painted.
    const activate = () => setReady(true)
    if (window.requestIdleCallback) {
      const handle = window.requestIdleCallback(activate, { timeout: 2000 })
      return () => window.cancelIdleCallback(handle)
    }
    const handle = setTimeout(activate, 500)
    return () => clearTimeout(handle)
  }, [])
  if (!ready) return null
  return (
    <div style={{ display: 'none' }} aria-hidden="true">
      <ProductBuyButton
        productId={SHOPIFY_BUY_BUTTON_CONFIG.productId}
        nodeId={SHOPIFY_BUY_BUTTON_CONFIG.hostIds?.ghost}
      />
    </div>
  )
}

export default ShopifyCartGhost
