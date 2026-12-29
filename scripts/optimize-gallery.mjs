import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { sanitizePhotos } from './sanitize-photos.mjs'

// The largest viewer is 896 CSS pixels wide. Keep enough detail for high-density
// displays without asking a phone to decode the original 48-megapixel captures.
const maxEdge = 2400

export async function optimizeGalleryJpeg(clean) {
  const image = sharp(clean)
  const { width, height } = await image.metadata()
  const optimized = await image
    .autoOrient()
    .resize(maxEdge, maxEdge, { fit: 'inside', withoutEnlargement: true })
    .keepIccProfile()
    .jpeg({ quality: 88, progressive: true, mozjpeg: true })
    .toBuffer()

  // Avoid another lossy pass on already efficient files.
  if (Math.max(width, height) <= maxEdge && optimized.length >= clean.length * 0.85) return clean
  return optimized
}

export async function optimizeGalleryPhotos(directory) {
  // The shop and portfolio share photos. Encode each unique image once and
  // process them sequentially to limit peak memory during a production build.
  const cache = new Map()
  await sanitizePhotos(directory, async (clean) => {
    const key = createHash('sha256').update(clean).digest('hex')
    if (!cache.has(key)) cache.set(key, await optimizeGalleryJpeg(clean))
    return cache.get(key)
  })
}
