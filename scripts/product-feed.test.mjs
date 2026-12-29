import assert from 'node:assert/strict'
import { test } from 'node:test'
import products from '../api/products.js'
import { createFeedReader, origin } from '../server/productFeed.js'
import { pricedProducts } from '../src/lib/storefrontProducts.js'

function productData() {
  const nodes = pricedProducts.map(({ productGid }) => ({
    id: productGid,
    variants: {
      pageInfo: { hasNextPage: false },
      nodes: [
        {
          title: 'Sample',
          availableForSale: true,
          currentlyNotInStock: false,
          price: { amount: '12.00', currencyCode: 'USD' },
        },
      ],
    },
  }))
  return { data: { nodes } }
}

test('only Shopify listings have variant prices and stock, matched by ID', async (t) => {
  const payload = productData()
  const variants = payload.data.nodes[1].variants.nodes
  variants[0].availableForSale = false
  variants.push({
    ...variants[0],
    title: 'Alternate',
    availableForSale: true,
    currentlyNotInStock: true,
  })
  payload.data.nodes.reverse()
  t.mock.method(globalThis, 'fetch', async () => Response.json(payload))
  const { feed } = await createFeedReader()()
  const items = feed.dataFeedElement
  assert.deepEqual(
    items.map((item) => item.url),
    [origin + '/shop#concept-01', origin + '/shop#concept-03']
  )
  assert.ok(
    items.every((item) => item.name && item.description && item.image.endsWith('-960.webp'))
  )
  assert.equal(items[0].offers[0].price, '12.00')
  assert.equal(items[0].offers[0].priceCurrency, 'USD')
  assert.deepEqual(
    items.flatMap((item) => item.offers.map((offer) => offer.availability)),
    ['https://schema.org/InStock', 'https://schema.org/OutOfStock', 'https://schema.org/BackOrder']
  )
})

test('simultaneous requests share a fetch and expired prices never survive a failed refresh', async (t) => {
  let now = Date.now()
  t.mock.method(Date, 'now', () => now)
  const fetchShop = t.mock.method(globalThis, 'fetch', async () => Response.json(productData()))
  const read = createFeedReader()
  const [first, second] = await Promise.all([read(), read()])
  assert.equal(first.feed, second.feed)
  assert.equal(fetchShop.mock.callCount(), 1)
  assert.equal(Date.parse(first.feed.expires) - Date.parse(first.feed.dateModified), 300000)
  now += 299500
  assert.equal((await read()).remaining, 0)
  now += 500
  fetchShop.mock.mockImplementationOnce(async () => new Response(null, { status: 503 }))
  await assert.rejects(read(), /Shopify returned 503/)
  await assert.rejects(read(), /temporarily unavailable/)
  assert.equal(fetchShop.mock.callCount(), 2)
  now += 30000
  assert.notEqual((await read()).feed, first.feed)
})

test('ignore partial responses, unknown stock and truncated variant lists', async (t) => {
  const payload = productData()
  t.mock.method(globalThis, 'fetch', async () => Response.json(payload))
  payload.errors = [{ message: 'Can’t fetch all products' }]
  await assert.rejects(createFeedReader()())
  delete payload.errors
  const { variants } = payload.data.nodes[0]
  variants.pageInfo.hasNextPage = true
  await assert.rejects(createFeedReader()())
  variants.pageInfo.hasNextPage = false
  variants.nodes[0].availableForSale = null
  await assert.rejects(createFeedReader()())
  variants.nodes[0].availableForSale = true
  variants.nodes[0].price.amount = '-1'
  await assert.rejects(createFeedReader()())
})

test('feed rejects arbitrary inputs and hides Shopify errors', async (t) => {
  const shop = t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('upstream detail')
  })
  const response = {
    setHeader() {},
    writeHead(status, headers) {
      this.status = status
      this.headers = headers
    },
    end(body) {
      this.body = body
    },
  }
  await products({ method: 'POST', url: '/api/products' }, response)
  assert.equal(response.status, 405)
  await products({ method: 'GET', url: '/api/products?id=other' }, response)
  assert.equal(response.status, 400)
  assert.equal(shop.mock.callCount(), 0)
  await products({ method: 'GET', url: '/api/products' }, response)
  assert.equal(response.status, 503)
  assert.equal(response.headers['Cache-Control'], 'no-store')
  assert.ok(!response.body.includes('upstream detail'))
})
