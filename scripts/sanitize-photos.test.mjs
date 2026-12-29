import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sanitizeJpeg } from './sanitize-photos.mjs'

const segment = (marker, data) => {
  const header = Buffer.from([0xff, marker, 0, 0])
  const body = Buffer.from(data)
  header.writeUInt16BE(body.length + 2, 2)
  return Buffer.concat([header, body])
}
const start = Buffer.from([0xff, 0xd8])
const end = Buffer.from([0xff, 0xd9])
// Stuffed FF, restart marker, and a byte resembling APP1 inside compressed data.
const scan = Buffer.from([0xff, 0xda, 0, 2, 4, 0xff, 0, 0xe1, 0xff, 0xd0, 17])
const icc = segment(0xe2, 'ICC_PROFILE\0test')
const xmp = segment(0xe1, 'http://ns.adobe.com/xap/1.0/\0<private/>')
const iptc = segment(0xed, 'Photoshop 3.0\0private')

test('keeps orientation from a big-endian EXIF directory and removes all other entries', () => {
  const exif = segment(
    0xe1,
    Buffer.concat([
      Buffer.from('Exif\0\0MM'),
      Buffer.from(
        '002a00000008000201120003000000010006000088250004000000010000002600000000',
        'hex'
      ),
      Buffer.from('private'),
    ])
  )
  const input = Buffer.concat([
    start,
    exif,
    icc,
    xmp,
    iptc,
    scan,
    segment(0xfe, 'private'),
    scan,
    end,
  ])
  const expected = segment(
    0xe1,
    Buffer.from('45786966000049492a0008000000010012010300010000000600000000000000', 'hex')
  )
  const result = sanitizeJpeg(input)
  assert.deepEqual(result, Buffer.concat([start, expected, icc, scan, scan, end]))
  assert.deepEqual(sanitizeJpeg(result), result)
  assert.ok(input.includes('private'))
})

test('keeps offsets in multi-picture JPEGs while removing metadata from later frames', () => {
  const mpf = segment(0xe2, 'MPF\0index')
  const type = 'urn:com:apple:photo:2020:aux:hdrgainmap'
  const field = '<HDRGainMap:HDRGainMapVersion>1</HDRGainMap:HDRGainMapVersion>'
  const gainMap = segment(
    0xe1,
    `<apdi:AuxiliaryImageType>${type}</apdi:AuxiliaryImageType>${field}<private/>`.padEnd(600)
  )
  const main = Buffer.concat([start, mpf, xmp, icc, scan, end])
  const extra = Buffer.concat([start, iptc, gainMap, icc, scan, end])
  const source = Buffer.concat([main, extra])
  const result = sanitizeJpeg(source)
  assert.equal(result.length, source.length)
  assert.ok(!result.includes('private'))
  assert.ok(result.includes(field))
  assert.equal(result.indexOf(start, 2), main.length)
  for (const bytes of [mpf, icc, scan]) {
    assert.equal(result.indexOf(bytes), source.indexOf(bytes))
    assert.equal(result.lastIndexOf(bytes), source.lastIndexOf(bytes))
  }
  assert.deepEqual(sanitizeJpeg(result), result)
})

test('refuses a malformed metadata segment instead of publishing it unchanged', () => {
  const corrupt = Buffer.concat([start, Buffer.from([0xff, 0xe1, 0xff, 0xff]), end])
  assert.throws(() => sanitizeJpeg(corrupt), /segment length/)
})
