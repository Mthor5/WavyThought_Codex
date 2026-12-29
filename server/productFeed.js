import { pricedProducts, queryStorefrontProducts } from '../src/lib/storefrontProducts.js'
import { conceptCatalog } from '../src/shop/concepts.js'

export const origin = 'https://www.wavythought.com'
export const feedUrl = origin + '/api/products'
export const feedName = 'WavyThought shop prices and availability'
const ttl = 300
const query = `
  query ProductOffers($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on Product {
        id
        variants(first: 50) {
          pageInfo { hasNextPage }
          nodes {
            title
            availableForSale
            currentlyNotInStock
            price { amount currencyCode }
          }
        }
      }
    }
  }
`

function offerFor(variant, url) {
  const { title, availableForSale, currentlyNotInStock, price } = variant
  if (
    typeof title !== 'string' ||
    !title.trim() ||
    typeof availableForSale !== 'boolean' ||
    typeof currentlyNotInStock !== 'boolean' ||
    typeof price?.amount !== 'string' ||
    !/^\d+(\.\d+)?$/.test(price.amount) ||
    typeof price.currencyCode !== 'string' ||
    !/^[A-Z]{3}$/.test(price.currencyCode)
  ) {
    throw new Error('Incomplete variant data')
  }
  const status = !availableForSale ? 'OutOfStock' : currentlyNotInStock ? 'BackOrder' : 'InStock'
  return {
    '@type': 'Offer',
    name: title,
    url,
    price: price.amount,
    priceCurrency: price.currencyCode,
    availability: 'https://schema.org/' + status,
  }
}

async function fetchFeed() {
  const products = await queryStorefrontProducts(query, AbortSignal.timeout(6000))
  const dataFeedElement = pricedProducts.map(({ conceptId, productGid }) => {
    const { title, blurb, feedImage } = conceptCatalog.find(({ id }) => id === conceptId)
    const variants = products.find((product) => product?.id === productGid)?.variants
    if (!variants?.nodes?.length || variants.pageInfo?.hasNextPage !== false) {
      throw new Error('Missing product or incomplete variant list')
    }
    const url = origin + '/shop#' + conceptId
    return {
      '@type': 'Product',
      '@id': url,
      url,
      name: title,
      description: blurb,
      image: origin + feedImage,
      offers: variants.nodes.map((variant) => offerFor(variant, url)),
    }
  })
  const now = Date.now()
  return {
    '@context': 'https://schema.org',
    '@type': 'DataFeed',
    '@id': feedUrl,
    name: feedName,
    dateModified: new Date(now).toISOString(),
    expires: new Date(now + ttl * 1000).toISOString(),
    dataFeedElement,
  }
}

// Coalesce simultaneous misses. Give the CDN only the remaining lifetime of the
// snapshot, so a warm function and the CDN cannot double the age of a price.
export function createFeedReader() {
  let feed
  let pending
  let retryAfter = 0
  return async () => {
    if (Date.now() < retryAfter) throw new Error('Shopify temporarily unavailable')
    if (!feed || Date.parse(feed.expires) <= Date.now()) {
      pending ??= fetchFeed()
        .catch((error) => {
          retryAfter = Date.now() + 30000
          throw error
        })
        .finally(() => {
          pending = undefined
        })
      feed = await pending
    }
    const remaining = Math.max(0, Math.floor((Date.parse(feed.expires) - Date.now()) / 1000))
    return { feed, remaining }
  }
}
