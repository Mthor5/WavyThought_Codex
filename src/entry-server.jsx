import { renderToString } from 'react-dom/server'
import Site from './Site'
import App from './App'
import Shop from './Shop'
import { conceptCatalog, getConceptSlides } from './shop/catalog'
import { workSamples } from './lib/workSamples'

export const render = (path) => renderToString(<Site>{path === '/shop' ? <Shop /> : <App />}</Site>)

// Publish a single stable, location-free WebP per photo. Don't fall back to
// full-size uploads or model files when a new image lacks a preview.
const toImage = ({ previewBase, alt }) => ({ src: `${previewBase}-960.webp`, alt })
export const portfolio = workSamples.map(toImage)

export const concepts = conceptCatalog.map((concept) => {
  const { id, title, blurb } = concept
  const images = getConceptSlides(concept)
    .filter((slide) => slide.type === 'image' && slide.previewBase)
    .map(toImage)
  return { id, title, blurb, images }
})
