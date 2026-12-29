import { SHOPIFY_BUY_BUTTON_CONFIG } from '../config/shopify.js'

const { domain, storefrontAccessToken, productMounts } = SHOPIFY_BUY_BUTTON_CONFIG
export const pricedProducts = (productMounts || [])
  .filter((entry) => entry?.conceptId && entry?.productId)
  .map(({ conceptId, productId }) => ({
    conceptId,
    productGid: productId.startsWith('gid://') ? productId : `gid://shopify/Product/${productId}`,
  }))
const ids = [...new Set(pricedProducts.map(({ productGid }) => productGid))]

// The shop and its public feed use the same API version and fixed product IDs.
export async function queryStorefrontProducts(query, signal) {
  if (!domain || !storefrontAccessToken || !ids.length) throw new Error('Shopify is not configured')
  const response = await fetch(`https://${domain}/api/2026-10/graphql.json`, {
    method: 'POST',
    redirect: 'error',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': storefrontAccessToken,
    },
    body: JSON.stringify({ query, variables: { ids } }),
    signal,
  })
  if (!response.ok) throw new Error(`Shopify returned ${response.status}`)
  const result = await response.json()
  if (result.errors?.length || !Array.isArray(result.data?.nodes)) {
    throw new Error('Shopify product data is unavailable')
  }
  return result.data.nodes
}
