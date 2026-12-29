import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

// Keep only the main image's orientation. Rebuilding this one-entry TIFF also
// drops the GPS subdirectory, camera identifiers and embedded thumbnail.
function orientationOnly(exif) {
  const tiff = exif.subarray(6)
  const big = tiff.toString('ascii', 0, 2) === 'MM'
  const u16 = (at) => (big ? tiff.readUInt16BE(at) : tiff.readUInt16LE(at))
  const first = big ? tiff.readUInt32BE(4) : tiff.readUInt32LE(4)
  const count = u16(first)
  for (let n = 0; n < count; n++) {
    const offset = first + 2 + n * 12
    if (u16(offset) !== 0x0112) continue
    const orientation = u16(offset + 8)
    if (orientation < 1 || orientation > 8) throw new Error('Invalid JPEG orientation')
    // Exif signature, little-endian TIFF header, one SHORT tag, no next IFD.
    const clean = Buffer.from(
      '45786966000049492a0008000000010012010300010000000000000000000000',
      'hex'
    )
    clean.writeUInt16LE(orientation, 24)
    return clean
  }
}

// Apple HDR gain maps carry their display parameters inside XMP. Copy only
// known numeric/boolean fields, never the original location-bearing packet.
function gainMapOnly(xmp) {
  const type = 'urn:com:apple:photo:2020:aux:hdrgainmap'
  if (!xmp.includes(type)) return
  const tone = xmp.includes('HDRToneMap:')
  const schema = tone
    ? 'xmlns:HDRToneMap="http://ns.adobe.com/hdr-gain-map/1.0/"'
    : 'xmlns:HDRGainMap="http://ns.apple.com/HDRGainMap/1.0/"'
  const tags =
    /<(apdi:(?:NativeFormat|StoredFormat)|HDRGainMap:HDRGainMap(?:Headroom|Version)|HDRToneMap:(?:Version|HDRCapacityMax|HDRCapacityMin|GainMapMax|GainMapMin|OffsetHDR|OffsetSDR|Gamma|BaseRenditionIsHDR))>([-+.0-9eE]+|True|False|true|false)<\/\1>/g
  const fields = xmp.match(tags)?.join('') ?? ''
  return Buffer.from(
    'http://ns.adobe.com/xap/1.0/\0<x:xmpmeta xmlns:x="adobe:ns:meta/">' +
      '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">' +
      `<rdf:Description rdf:about="" xmlns:apdi="http://ns.apple.com/pixeldatainfo/1.0/" ${schema}>` +
      `<apdi:AuxiliaryImageType>${type}</apdi:AuxiliaryImageType>${fields}` +
      '</rdf:Description></rdf:RDF></x:xmpmeta>'
  )
}

export function sanitizeJpeg(source) {
  if (source.readUInt16BE(0) !== 0xffd8) throw new Error('Invalid JPEG signature')
  const multipart = source.includes('MPF\0')
  const chunks = []
  let start = 0
  let cursor = 2
  while (cursor < source.length) {
    // Scan past compressed data, accounting for byte stuffing and restart
    // markers. More scans or complete auxiliary JPEGs can follow the first.
    const pos = source.indexOf(0xff, cursor)
    if (pos < 0 || pos + 1 >= source.length) throw new Error('Truncated JPEG')
    const marker = source[pos + 1]
    cursor = pos + (marker === 0xff ? 1 : 2)
    if (marker <= 1 || marker === 0xff || (marker >= 0xd0 && marker <= 0xd9)) continue
    const size = source.readUInt16BE(cursor)
    cursor += size
    if (size < 2 || cursor > source.length) throw new Error('Invalid JPEG segment length')
    if ((marker < 0xe0 || marker > 0xef) && marker !== 0xfe) continue
    const payload = source.subarray(pos + 4, cursor)
    const signature = payload.toString('latin1', 0, 16)
    if (marker === 0xe0 && signature.startsWith('JFIF\0')) continue
    if (marker === 0xe2 && /^(ICC_PROFILE\0|MPF\0|urn:iso:)/.test(signature)) continue
    if (marker === 0xee && signature.startsWith('Adobe')) continue

    let clean
    if (marker === 0xe1) {
      clean = signature.startsWith('Exif\0\0')
        ? orientationOnly(payload)
        : gainMapOnly(payload.toString('utf8'))
    }
    chunks.push(source.subarray(start, pos))
    // Multi-picture files index auxiliary images by byte offset. Keep segment
    // lengths intact there, using empty APP15 padding for discarded segments.
    if (multipart || clean) {
      const length = multipart ? size : clean.length + 2
      if (clean && clean.length > length - 2) throw new Error('Metadata exceeds segment size')
      const segment = Buffer.alloc(length + 2, clean && !signature.startsWith('Exif') ? 32 : 0)
      segment.writeUInt16BE(clean ? 0xffe1 : 0xffef)
      segment.writeUInt16BE(length, 2)
      clean?.copy(segment, 4)
      chunks.push(segment)
    }
    start = cursor
  }
  chunks.push(source.subarray(start))
  return Buffer.concat(chunks)
}

export async function sanitizePhotos(directory, transform) {
  for (const folder of ['Work Samples', 'assets']) {
    const path = join(directory, folder)
    for (const name of await readdir(path, { recursive: true })) {
      if (!/\.jpe?g$/i.test(name)) continue
      const file = join(path, name)
      const source = await readFile(file)
      const clean = sanitizeJpeg(source)
      const output = transform ? await transform(clean) : clean
      if (!source.equals(output)) await writeFile(file, output)
    }
  }
}
