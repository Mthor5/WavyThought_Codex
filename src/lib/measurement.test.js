import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canMeasure, publicPageEvent } from './measurement.js'

const shop = new URL('https://www.wavythought.com/shop')

test('measurement is limited to public production pages and respects browser opt-outs', () => {
  assert.ok(canMeasure(shop, {}))
  assert.ok(canMeasure(new URL('/', shop), {}))
  assert.ok(!canMeasure(new URL('http://localhost:4195'), {}))
  assert.ok(!canMeasure(new URL('https://preview.vercel.app/shop'), {}))
  assert.ok(!canMeasure(new URL('/api/products', shop), {}))
  assert.ok(!canMeasure(shop, { doNotTrack: '1' }))
  assert.ok(!canMeasure(shop, { globalPrivacyControl: true }))
})

test('only clean homepage and shop page views and speed metrics pass through', () => {
  for (const type of ['pageview', 'vital']) {
    const url = shop.href + '?email=test%40example.org#contact'
    assert.equal(publicPageEvent({ type, url }).url, shop.href)
    assert.equal(publicPageEvent({ type, url: '/#work' }).url, shop.origin + '/')
    for (const url of ['/private', '//example.org/', 'http://[', undefined]) {
      assert.equal(publicPageEvent({ type, url }), null)
    }
  }
  assert.equal(publicPageEvent({ type: 'event', url: shop.href }), null)
})
