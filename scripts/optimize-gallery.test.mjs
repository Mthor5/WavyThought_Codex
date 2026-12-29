import assert from 'node:assert/strict'
import { test } from 'node:test'
import sharp from 'sharp'
import { optimizeGalleryJpeg } from './optimize-gallery.mjs'
import { sanitizeJpeg } from './sanitize-photos.mjs'

test('gallery output honors orientation, bounds the long edge and retains the color profile', async () => {
  const input = await sharp({
    create: { width: 2500, height: 250, channels: 3, background: '#f55396' },
  })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer()
  const original = await sharp(input).metadata()
  const bytes = await optimizeGalleryJpeg(sanitizeJpeg(input))
  const photo = await sharp(bytes).metadata()

  assert.equal(photo.width, 240)
  assert.equal(photo.height, 2400)
  assert.equal(photo.isProgressive, true)
  assert.ok(original.icc)
  assert.deepEqual(photo.icc, original.icc)
  assert.equal(photo.exif, undefined)
  assert.deepEqual(sanitizeJpeg(bytes), bytes)
})

test('small, efficient gallery images are kept without upscaling or further loss', async () => {
  const input = await sharp({
    create: { width: 60, height: 40, channels: 3, background: '#126490' },
  })
    .jpeg({ quality: 88, progressive: true, mozjpeg: true })
    .toBuffer()
  assert.deepEqual(await optimizeGalleryJpeg(input), input)
})
