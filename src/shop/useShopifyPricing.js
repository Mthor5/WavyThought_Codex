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
const loadingPrices = Object.fromEntries(
  pricedProducts.map(({ conceptId }) => [conceptId, { status: 'loading' }])
)

const formatPriceRange = (min, max, currencyCode) => {
  const formatValue = (value) => {
    const hasDecimals = Math.abs(value % 1) > Number.EPSILON
    return value.toLocaleString('en-US', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: hasDecimals ? 2 : 0,
    })
  }
  const prefix = currencyCode === 'USD' ? '$' : `${currencyCode} `
  const minimum = `${prefix}${formatValue(min)}`
  return max > min + Number.EPSILON ? `${minimum} - ${prefix}${formatValue(max)}` : minimum
}

const useShopifyPricing = () => {
  const [prices, setPrices] = useState(loadingPrices)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const { domain, storefrontAccessToken } = SHOPIFY_BUY_BUTTON_CONFIG
    if (productIds.length === 0) return
    const controller = new AbortController()
    let cancelled = false
    const timeout = setTimeout(() => controller.abort(), 15000)
    const retry = () => {
      setPrices(loadingPrices)
      setAttempt((count) => count + 1)
    }

    const loadPricing = async () => {
      const byProduct = new Map()
      try {
        if (!domain || !storefrontAccessToken) throw new Error('Shopify is not configured')
        const response = await fetch(`https://${domain}/api/2026-10/graphql.json`, {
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
        if (!Array.isArray(result.data?.nodes)) throw new Error('Shopify pricing is unavailable')

        for (const product of result.data.nodes) {
          const minimum = product?.priceRange?.minVariantPrice
          const maximum = product?.priceRange?.maxVariantPrice
          if (!product?.id || !minimum?.amount || !maximum?.amount) continue
          const min = Number(minimum.amount)
          const max = Number(maximum.amount)
          const currencyCode = minimum.currencyCode
          if (
            !Number.isFinite(min) ||
            !Number.isFinite(max) ||
            min < 0 ||
            max < min ||
            !currencyCode ||
            currencyCode !== maximum.currencyCode
          )
            continue
          byProduct.set(product.id, {
            status: 'ready',
            min,
            max,
            currencyCode,
            display: formatPriceRange(min, max, currencyCode),
          })
        }
      } catch (error) {
        if (!cancelled) console.error('Unable to load Shopify pricing', error)
      } finally {
        clearTimeout(timeout)
      }
      if (cancelled) return
      const nextPrices = {}
      for (const { conceptId, productGid } of pricedProducts) {
        nextPrices[conceptId] = byProduct.get(productGid) ?? { status: 'error', retry }
      }
      setPrices(nextPrices)
    }

    loadPricing()
    return () => {
      cancelled = true
      clearTimeout(timeout)
      controller.abort()
    }
  }, [attempt])

  return prices
}

export default useShopifyPricing
