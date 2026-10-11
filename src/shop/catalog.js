export const conceptCatalog = [
  {
    id: 'concept-01',
    label: 'Concept 01',
    title: 'WavyThought Logo Sticker',
    price: 6,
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
    price: 640,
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

const productAssetModules = import.meta.glob('../assets/products/*/*', {
  eager: true,
  import: 'default',
})

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif']
const MODEL_EXTENSIONS = ['.usdz', '.glb', '.gltf']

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
    acc[conceptFolder].images.push({ path, url })
  } else if (MODEL_EXTENSIONS.includes(extension)) {
    acc[conceptFolder].models.push({ path, url })
  }
  return acc
}, {})

Object.keys(conceptAssetsByFolder).forEach((folderKey) => {
  const bucket = conceptAssetsByFolder[folderKey]
  bucket.images = bucket.images
    .sort((a, b) => a.path.localeCompare(b.path))
    .map((entry) => entry.url)
  bucket.models = bucket.models
    .sort((a, b) => a.path.localeCompare(b.path))
    .map((entry) => entry.url)
})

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
  const currentPrice = prices[concept.id]?.min
  return Number.isFinite(currentPrice)
    ? currentPrice
    : typeof concept.price === 'number'
      ? concept.price
      : Number.POSITIVE_INFINITY
}

export const sortConcepts = (sort, prices = {}) => {
  if (sort === 'relevant') return conceptCatalog
  const direction = sort === 'price-high-low' ? -1 : 1
  return [...conceptCatalog].sort(
    (first, second) =>
      direction * (getConceptPriceValue(first, prices) - getConceptPriceValue(second, prices))
  )
}
