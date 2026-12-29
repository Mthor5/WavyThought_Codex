import { createFeedReader } from '../server/productFeed.js'

const readFeed = createFeedReader()

// Read only. Never accept a Shopify query, product ID, token or host from a visitor.
export default async function products(request, response) {
  const head = request.method === 'HEAD'
  const fail = (status, message) => {
    response.writeHead(status, {
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
    })
    response.end(head ? undefined : JSON.stringify({ error: message }))
  }
  if (!head && request.method !== 'GET') {
    response.setHeader('Allow', 'GET, HEAD')
    return fail(405, 'Use GET or HEAD.')
  }
  if (request.url.includes('?')) return fail(400, 'Use /api/products without parameters.')

  const snapshot = await readFeed().catch(() => null)
  if (!snapshot) {
    response.setHeader('Retry-After', '30')
    return fail(
      503,
      'Prices and availability are temporarily unavailable. Check the shop for updates.'
    )
  }
  response.writeHead(200, {
    'Content-Type': 'application/ld+json; charset=utf-8',
    'Cache-Control': `public, max-age=0, s-maxage=${snapshot.remaining}, must-revalidate`,
  })
  response.end(head ? undefined : JSON.stringify(snapshot.feed))
}
