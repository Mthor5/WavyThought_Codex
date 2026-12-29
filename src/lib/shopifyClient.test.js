import assert from 'node:assert/strict'
import { setImmediate as nextTick } from 'node:timers/promises'
import test from 'node:test'

const container = () => ({
  appendChild(node) {
    node.parentNode = this
  },
})

async function mockShopify(t) {
  const ui = { components: { product: [] }, createComponent: t.mock.fn() }
  const onReady = t.mock.fn(() => ui)
  const sdk = { buildClient: () => ({}), UI: { onReady } }
  globalThis.window = { ShopifyBuy: sdk }
  globalThis.document = {
    createElement: () => ({}),
    createDocumentFragment: container,
  }
  t.after(() => {
    delete globalThis.window
    delete globalThis.document
  })
  // Each test gets a new instance of the shared cart initialization promise.
  const client = await import(`./shopifyClient.js?test=${encodeURIComponent(t.name)}`)
  return { ui, onReady, ...client }
}

function makeProduct({ node, options }) {
  return {
    node,
    events: options.product.events,
    destroy() {
      node.parentNode = null
    },
  }
}

test('Shopify initialization times out, then all buttons share the retried cart', async (t) => {
  const { getShopifyUi, onReady, ui } = await mockShopify(t)
  t.mock.timers.enable({ apis: ['setTimeout'] })
  onReady.mock.mockImplementationOnce(() => new Promise(() => {}))
  const pending = getShopifyUi()
  await nextTick()
  t.mock.timers.tick(20000)
  await assert.rejects(pending, /timed out/)
  const retry = getShopifyUi()
  assert.equal(getShopifyUi(), retry)
  assert.equal(await retry, ui)
  assert.equal(onReady.mock.callCount(), 2)
})

test('gallery cleanup keeps the matching card and sorting preserves the selected variant', async (t) => {
  const { mountShopifyProduct, ui } = await mockShopify(t)
  ui.createComponent.mock.mockImplementation((_, config) => {
    const product = makeProduct(config)
    ui.components.product.push(product)
    product.events.afterInit(product)
    return product
  })
  const errors = t.mock.fn()
  const closeCard = mountShopifyProduct(container(), 'sticker', errors)
  const closeGallery = mountShopifyProduct(container(), 'sticker', errors)
  await nextTick()
  const [card, gallery] = ui.components.product
  assert.equal(ui.createComponent.mock.calls[0].arguments[1].id, 'sticker')
  card.selectedVariant = { id: 'large' }
  card.events.beforeInit(card)
  assert.equal(card.defaultStorefrontVariantId, 'large')
  closeGallery()
  assert.equal(gallery.node.parentNode, null)
  assert.deepEqual(ui.components.product, [card])
  closeCard()
  assert.equal(ui.components.product.length, 0)
  assert.equal(errors.mock.callCount(), 0)
})

test('late controls are discarded after timeout without removing the working retry', async (t) => {
  const { mountShopifyProduct, ui } = await mockShopify(t)
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const host = container()
  const errors = t.mock.fn()
  let delayed
  ui.createComponent.mock.mockImplementationOnce((_, config) => {
    delayed = makeProduct(config)
    ui.components.product.push(delayed)
  })
  mountShopifyProduct(host, 'lamp', errors)
  await nextTick()
  t.mock.timers.tick(30000)
  assert.equal(errors.mock.callCount(), 1)
  assert.notEqual(delayed.node.parentNode, host)
  assert.equal(ui.components.product.length, 0)

  ui.createComponent.mock.mockImplementation((_, config) => {
    const product = makeProduct(config)
    ui.components.product.push(product)
    return product
  })
  const close = mountShopifyProduct(host, 'lamp', errors)
  await nextTick()
  delayed.events.afterInit(delayed)
  assert.equal(delayed.node.parentNode, null)
  assert.equal(ui.components.product.length, 1)
  assert.equal(ui.components.product[0].node.parentNode, host)
  close()
})

test('closing a gallery while the SDK starts never mounts a stale button', async (t) => {
  const { mountShopifyProduct, ui } = await mockShopify(t)
  const errors = t.mock.fn()
  const close = mountShopifyProduct(container(), 'lamp', errors)
  close()
  await nextTick()
  assert.equal(ui.createComponent.mock.callCount(), 0)
  assert.equal(errors.mock.callCount(), 0)
})

test('a failed embed reports one error and releases the slot for a retry', async (t) => {
  const { mountShopifyProduct, ui } = await mockShopify(t)
  const host = container()
  const errors = t.mock.fn()
  ui.createComponent.mock.mockImplementation((_, config) => {
    ui.components.product.push(makeProduct(config))
    throw new Error('Shopify unavailable')
  })
  const close = mountShopifyProduct(host, 'sticker', errors)
  await nextTick()
  assert.equal(errors.mock.callCount(), 1)
  assert.equal(ui.components.product.length, 0)
  assert.notEqual(ui.createComponent.mock.calls[0].arguments[1].node.parentNode, host)
  close()
})
