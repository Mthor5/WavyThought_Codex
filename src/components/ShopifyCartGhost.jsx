import ProductBuyButton from '../shop/ProductBuyButton'
import { SHOPIFY_BUY_BUTTON_CONFIG } from '../config/shopify'

const ShopifyCartGhost = () => (
  <div style={{ display: 'none' }} aria-hidden="true">
    <ProductBuyButton
      productId={SHOPIFY_BUY_BUTTON_CONFIG.productId}
      nodeId={SHOPIFY_BUY_BUTTON_CONFIG.hostIds?.ghost}
    />
  </div>
)

export default ShopifyCartGhost
