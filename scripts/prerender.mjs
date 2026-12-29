import { copyFile, readFile, stat, writeFile } from 'node:fs/promises'
import { build } from 'vite'
import { feedName, feedUrl, origin } from '../server/productFeed.js'
import { pricedProducts } from '../src/lib/storefrontProducts.js'
import { conceptCatalog } from '../src/shop/concepts.js'
import { optimizeGalleryPhotos } from './optimize-gallery.mjs'

// Optimize only Vite's published copies. Keep the source images untouched.
await optimizeGalleryPhotos('dist')

// Use Vite's production asset URLs on both sides of hydration. The renderer
// stays out of dist. Only the product feed needs a server at request time.
await build({
  build: {
    ssr: 'src/entry-server.jsx',
    outDir: 'dist-ssr',
    copyPublicDir: false,
  },
})
const { render, concepts, portfolio } = await import('../dist-ssr/entry-server.js')
const template = await readFile('dist/index.html', 'utf8')
const home = origin + '/'
const shop = origin + '/shop'
const shopProducts = new Set(pricedProducts.map(({ conceptId }) => conceptId))
const imageSitemap = origin + '/image-sitemap.xml'
const imageUrl = ({ src }) => new URL(src, home).href
for (const id of shopProducts) {
  const image = conceptCatalog.find((concept) => concept.id === id)?.feedImage
  const gallery = concepts.find((concept) => concept.id === id)?.images
  if (!image || !gallery?.some(({ src }) => src === image)) {
    throw new Error(`Missing gallery preview for product feed entry ${id}`)
  }
}
const pages = [
  {
    path: '/',
    file: 'index.html',
    title: 'WavyThought Creative Studio',
    description:
      'Explore WavyThought’s generative design studio, portfolio of custom lighting, wall art and furniture, and contact the studio about a commission.',
    image: '/Wavythought%20Logo%20main-01.png',
    alt: 'WavyThought studio wordmark',
    gallery: portfolio,
  },
  {
    path: '/shop',
    file: 'shop.html',
    title: 'Shop Experiments | WavyThought',
    description:
      'Explore WavyThought’s shop experiments, including vinyl logo stickers, the Wavy Lamp 01 and custom design concepts. View photos, 3D models and ordering options.',
    image: '/work-previews/lamp-01-960.webp',
    alt: 'Wavy Lamp 01',
    gallery: concepts.flatMap(({ images }) => images),
  },
]

const organization = {
  '@type': 'Organization',
  '@id': home + '#studio',
  name: 'WavyThought',
  legalName: 'WavyThought LLC',
  url: home,
  logo: origin + '/Single%20smile.png',
  email: 'hello@wavythought.com',
  sameAs: ['https://www.instagram.com/wavythought/'],
}
const website = {
  '@type': 'WebSite',
  '@id': home + '#website',
  url: home,
  name: organization.name,
  publisher: { '@id': organization['@id'] },
}
const feed = {
  '@type': 'DataFeed',
  '@id': feedUrl,
  url: feedUrl,
  name: feedName,
  encodingFormat: 'application/ld+json',
}
const catalog = {
  '@type': 'ItemList',
  name: 'Shop Experiments',
  itemListElement: concepts.map(({ id, title, blurb, images }, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    url: shop + '#' + id,
    name: title,
    description: blurb,
    // Keep prices out of long-lived HTML. The linked feed identifies each
    // purchasable product by this same URL and publishes its variant offers.
    ...(shopProducts.has(id) && {
      item: { '@id': shop + '#' + id, name: title, subjectOf: { '@id': feedUrl } },
    }),
    image: images.map((photo) => ({
      '@type': 'ImageObject',
      contentUrl: imageUrl(photo),
      caption: photo.alt,
    })),
  })),
}
const escape = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const head = ({ path, title, description, image, alt }) => {
  const url = origin + path
  const isShop = url === shop
  const page = {
    '@type': isShop ? 'CollectionPage' : 'WebPage',
    url,
    name: title,
    description,
    inLanguage: 'en',
    isPartOf: { '@id': website['@id'] },
    mainEntity: isShop ? catalog : { '@id': organization['@id'] },
  }
  const graph = [organization, website, page]
  if (isShop) graph.push(feed)
  const metadata = { '@context': 'https://schema.org', '@graph': graph }
  const productLink = isShop
    ? `<link rel="alternate" type="application/ld+json" href="${feedUrl}" title="${feed.name}" />`
    : ''
  return `<link rel="canonical" href="${url}" />
    ${productLink}
    <meta name="description" content="${escape(description)}" />
    <meta name="robots" content="index,follow,max-image-preview:large" />
    <meta property="og:site_name" content="WavyThought" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:image" content="${origin + image}" />
    <meta property="og:image:alt" content="${escape(alt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(metadata).replaceAll('<', '\\u003c')}</script>`
}

if (!template.includes('<!-- page-head -->') || !template.includes('<div id="root"></div>')) {
  throw new Error('Missing page template markers')
}

for (const page of pages) {
  const content = render(page.path)
  if (!content.includes('<h1') || content.includes('<!--$!')) {
    throw new Error(`Incomplete static render for ${page.path}`)
  }
  const html = template
    .replace('<!-- page-head -->', () => head(page))
    .replace('<div id="root"></div>', () => `<div id="root">${content}</div>`)
  await writeFile('dist/' + page.file, html)
}

await copyFile('node_modules/@fontsource-variable/nunito/LICENSE', 'dist/nunito-license.txt')

// A photo can appear on both pages. List it once per page, even if several
// shop galleries use it, and check the actual build before publishing links.
const imageEntries = []
for (const { path, gallery } of pages) {
  const urls = new Set(gallery.map(imageUrl))
  if (!urls.size) continue
  const tags = []
  for (const url of urls) {
    const file = 'dist' + decodeURIComponent(new URL(url).pathname)
    if (!(await stat(file)).size) throw new Error(`Empty gallery preview: ${file}`)
    tags.push(`    <image:image><image:loc>${escape(url)}</image:loc></image:image>`)
  }
  imageEntries.push(`  <url>
    <loc>${escape(origin + path)}</loc>
${tags.join('\n')}
  </url>`)
}
await writeFile(
  'dist/image-sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${imageEntries.join('\n')}
</urlset>
`
)
await writeFile(
  'dist/robots.txt',
  `User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
Sitemap: ${imageSitemap}
`
)
await writeFile(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(({ path }) => `  <url><loc>${origin + path}</loc></url>`).join('\n')}
</urlset>
`
)
const imageLink = (photo) => `- [${photo.alt}](${imageUrl(photo)})`
const shopLinks = concepts.map(({ id, title, blurb, images }) =>
  [
    `- [${title}](${shop}#${id}) - ${blurb}`,
    shopProducts.has(id)
      ? '  - Check the product feed for current options.'
      : '  - Custom inquiry only. Gallery images are examples of studio work.',
    ...images.map((photo) => '  ' + imageLink(photo)),
  ].join('\n')
)
await writeFile(
  'dist/llms.txt',
  `# WavyThought Creative Studio

> WavyThought creates custom art, furniture, lighting and installations using generative design and digital fabrication.

## Studio

- [Studio](${home}) - About WavyThought.
- [Portfolio](${home}#work) - Work samples.
- [Custom commissions](${home}#contact) - Contact the studio at hello@wavythought.com.
- [Shop experiments](${shop}) - Check current prices and purchase options in the shop. Contact the studio about custom orders.
- [Product feed](${feedUrl}) - Shopify variant prices and availability in JSON-LD. Check the expiry time before quoting an offer. If the feed is unavailable or expired, confirm in the shop.
- [Image sitemap](${imageSitemap}) - Portfolio and shop gallery images by page.

## Shop experiments

${shopLinks.join('\n')}

## Portfolio images

${portfolio.map(imageLink).join('\n')}
`
)
