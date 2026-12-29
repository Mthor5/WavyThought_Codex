import { workSamples } from '../lib/workSamples'

export const conceptCatalog = [
  {
    id: 'concept-01',
    label: 'Concept 01',
    title: 'WavyThought Logo Sticker',
    blurb: '4" or 6" vinyl sticker, perfect for giving your objects some wavy vibes.',
    imageFolder: 'concept-01',
  },
  {
    id: 'concept-02',
    label: 'Concept 02',
    title: 'Layered Wave Grid',
    price: 520,
    blurb: 'Stacked acrylic gradients shaped by generative wave equations.',
    imageFolder: 'concept-02',
  },
  {
    id: 'concept-03',
    label: 'Concept 03',
    title: 'Wavy Lamp 01',
    blurb: 'Waves play with the light as you walk around this piece.',
    imageFolder: 'concept-03',
    // Center the lamp body; the long cord would pull the full asset's center sideways.
    modelPivot: [0, 0, 0.1086344],
  },
  {
    id: 'concept-04',
    label: 'Concept 04',
    title: 'Tactile Foam Relief',
    price: 390,
    blurb: 'Hand-finished relief capturing simulated foam turbulence.',
    imageFolder: 'concept-04',
  },
  {
    id: 'concept-05',
    label: 'Concept 05',
    title: 'Mirror Wave Cabinet',
    price: 1200,
    blurb: 'Furniture study bending reflective planes through CNC carving.',
    imageFolder: 'concept-05',
  },
  {
    id: 'concept-06',
    label: 'Concept 06',
    title: 'Sound Reactive Wall',
    price: 950,
    blurb: 'LED tessellation that responds to real-time ambient sound.',
    imageFolder: 'concept-06',
  },
]

const productAssetModules = import.meta.glob(
  ['../assets/products/*/*', '!../assets/products/concept-01/Wavythought 6in sticker.glb'],
  {
    eager: true,
    import: 'default',
  }
)

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif']
const MODEL_EXTENSIONS = ['.usdz', '.glb', '.gltf']

// Use the matching portfolio previews for shared photographs. Preserve the
// full-resolution originals for the lightbox and allow new images without previews.
const portfolioPreviews = new Map(workSamples.map((sample) => [sample.previewBase, sample]))
const productPreviews = new Map([
  [
    'both stickers.png',
    {
      previewBase: '/previews/stickers',
      alt: 'Two sizes of the black-and-white WavyThought logo sticker',
    },
  ],
  [
    'WavyThought Sticker image.png',
    { previewBase: '/previews/sticker', alt: 'WavyThought logo sticker with a wavy black outline' },
  ],
  [
    'Lamp 01.png',
    {
      previewBase: '/previews/lamp',
      alt: 'Wavy Lamp 01 with a translucent rippled shade, visible bulb and black base',
    },
  ],
])
const imagePreviews = new Map()

const conceptAssetsByFolder = Object.entries(productAssetModules).reduce((acc, [path, url]) => {
  const match = path.match(/products\/([^/]+)\//)
  if (!match) return acc
  const conceptFolder = match[1]
  if (!acc[conceptFolder]) {
    acc[conceptFolder] = { images: [], models: [] }
  }
  const extensionMatch = path.match(/\.[^.]+$/)
  const extension = extensionMatch ? extensionMatch[0].toLowerCase() : ''
  if (IMAGE_EXTENSIONS.includes(extension)) {
    const filename = path.split('/').pop()
    const stem = filename.slice(0, -extension.length)
    const slug = stem === 'a_lamp-01' ? 'lamp-01' : stem
    const preview = productPreviews.get(filename) || portfolioPreviews.get(`/work-previews/${slug}`)
    if (preview) {
      const { previewBase: base, alt } = preview
      imagePreviews.set(url, {
        alt,
        previewBase: base,
        previewSrc: `${base}-480.webp`,
        previewSrcSet: `${base}-480.webp 480w, ${base}-960.webp 960w`,
      })
    }
    acc[conceptFolder].images.push({ path, url })
  } else if (MODEL_EXTENSIONS.includes(extension)) {
    acc[conceptFolder].models.push({ path, url })
  }
  return acc
}, {})

Object.keys(conceptAssetsByFolder).forEach((folderKey) => {
  const bucket = conceptAssetsByFolder[folderKey]
  bucket.images = bucket.images
    .sort((a, b) => a.path.localeCompare(b.path, 'en-US'))
    .map((entry) => entry.url)
  bucket.models = bucket.models
    .sort((a, b) => a.path.localeCompare(b.path, 'en-US'))
    .map((entry) => entry.url)
})

conceptAssetsByFolder['concept-01'].models.push('/models/sticker-optimized.glb')

export const getConceptAssets = (concept) => {
  if (!concept) return { images: [], models: [] }
  const folder = concept.imageFolder
  if (folder && conceptAssetsByFolder[folder]) {
    return conceptAssetsByFolder[folder]
  }
  const fallbackImages = Array.isArray(concept.images) ? concept.images : []
  return { images: fallbackImages, models: [] }
}

const getConceptImages = (concept) => getConceptAssets(concept).images
const getConceptModels = (concept) => getConceptAssets(concept).models
export const getConceptSlides = (concept) => {
  if (!concept) return []
  const images = getConceptImages(concept)
  const models = getConceptModels(concept)
  const slides = []
  images.forEach((src, index) => {
    slides.push({
      type: 'image',
      src,
      ...imagePreviews.get(src),
      key: `image-${index}`,
    })
  })
  models.forEach((src, index) => {
    const extension = src.split('?')[0].split('.').pop()?.toLowerCase() || ''
    slides.push({
      type: 'model',
      src,
      key: `model-${index}`,
      format: extension,
    })
  })
  return slides
}

export const getConceptPriceValue = (concept, prices = {}) => {
  const live = prices[concept.id]
  return live ? live.min : concept.price
}

export const sortConcepts = (sort, prices = {}) => {
  if (sort === 'relevant') return conceptCatalog
  const direction = sort === 'price-high-low' ? -1 : 1
  return [...conceptCatalog].sort((first, second) => {
    const a = getConceptPriceValue(first, prices)
    const b = getConceptPriceValue(second, prices)
    if (!Number.isFinite(a)) return Number.isFinite(b) ? 1 : 0
    if (!Number.isFinite(b)) return -1
    return direction * (a - b)
  })
}
