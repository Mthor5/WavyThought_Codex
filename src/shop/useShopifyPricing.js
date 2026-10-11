import { useEffect, useState } from 'react'
import { SHOPIFY_BUY_BUTTON_CONFIG } from '../config/shopify'

const productMounts = SHOPIFY_BUY_BUTTON_CONFIG.productMounts || []
const pricedProducts = productMounts
  .filter((entry) => entry?.conceptId && entry?.productId)
  .map(({ conceptId, productId }) => ({
    conceptId,
    productGid: productId.startsWith('gid://') ? productId : `gid://shopify/Product/${productId}`,
  }))
const productIds = [...new Set(pricedProducts.map(({ productGid }) => productGid))]

const formatPriceRange = (min, max, currencyCode) => {
  const formatValue = (value) => {
    const hasDecimals = Math.abs(value % 1) > Number.EPSILON
    return value.toLocaleString(undefined, {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: hasDecimals ? 2 : 0,
    })
  }
  const prefix = currencyCode === 'USD' ? '$' : `${currencyCode} `
  const minimum = `${prefix}${formatValue(min)}`
  return max > min + Number.EPSILON ? `${minimum} - ${prefix}${formatValue(max)}` : minimum
}

const useShopifyPricing = () => {
  const [prices, setPrices] = useState({})

  useEffect(() => {
    const { domain, storefrontAccessToken } = SHOPIFY_BUY_BUTTON_CONFIG
    if (!domain || !storefrontAccessToken || productIds.length === 0) return undefined
    const controller = new AbortController()

    const loadPricing = async () => {
      try {
        const response = await fetch(`https://${domain}/api/2023-04/graphql.json`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Storefront-Access-Token': storefrontAccessToken,
          },
          body: JSON.stringify({
            query: `
              query GetProductPrices($ids: [ID!]!) {
                nodes(ids: $ids) {
                  ... on Product {
                    id
                    priceRange {
                      minVariantPrice { amount currencyCode }
                      maxVariantPrice { amount currencyCode }
                    }
                  }
                }
              }
            `,
            variables: { ids: productIds },
          }),
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(`Shopify pricing returned ${response.status}`)
        const result = await response.json()
        if (result.errors?.length) throw new Error('Shopify pricing is unavailable')

        const byProduct = new Map()
        for (const product of result.data?.nodes || []) {
          const minimum = product?.priceRange?.minVariantPrice
          const maximum = product?.priceRange?.maxVariantPrice
          const min = Number.parseFloat(minimum?.amount)
          const max = Number.parseFloat(maximum?.amount ?? minimum?.amount)
          if (!product?.id || !Number.isFinite(min)) continue
          const currencyCode = minimum.currencyCode || maximum?.currencyCode || 'USD'
          const boundedMax = Number.isFinite(max) ? max : min
          byProduct.set(product.id, {
            min,
            max: boundedMax,
            currencyCode,
            display: formatPriceRange(min, boundedMax, currencyCode),
          })
        }
        if (controller.signal.aborted) return
        const nextPrices = {}
        for (const { conceptId, productGid } of pricedProducts) {
          if (byProduct.has(productGid)) nextPrices[conceptId] = byProduct.get(productGid)
        }
        setPrices(nextPrices)
      } catch (error) {
        if (!controller.signal.aborted) console.error('Unable to load Shopify pricing', error)
      }
    }

    loadPricing()
    return () => controller.abort()
  }, [])

  return prices
}

export default useShopifyPricing
