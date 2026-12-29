import assert from 'node:assert/strict'
import { readdir, readFile, stat } from 'node:fs/promises'
import { test } from 'node:test'
import sharp from 'sharp'
import { feedUrl } from '../server/productFeed.js'
import { pricedProducts } from '../src/lib/storefrontProducts.js'
import { sanitizeJpeg } from './sanitize-photos.mjs'

const origin = 'https://www.wavythought.com'
const read = (file) => readFile('dist/' + file, 'utf8')
const home = await read('index.html')
const shop = await read('shop.html')

test('browser tabs show only the WavyThought brand on every page', async () => {
  for (const html of [home, shop, await read('404.html')]) {
    assert.deepEqual(html.match(/<title>.*?<\/title>/gs), ['<title>WavyThought</title>'])
  }
})

test('studio and shop share accessible navigation and the current copyright year', () => {
  for (const [path, html] of [
    ['/', home],
    ['/shop', shop],
  ]) {
    const nav = html.match(/<nav [^>]*aria-label="Main"[^>]*>.*?<\/nav>/s)?.[0]
    assert.ok(nav)
    assert.ok(nav.includes('href="' + path + '" aria-current="page"'))
    assert.equal(nav.match(/aria-current="page"/g)?.length, 1)
    for (const href of ['/', '/shop', '#work', '#contact']) {
      const target = path === '/shop' && href.startsWith('#') ? '/' + href : href
      assert.ok(nav.includes('href="' + target + '"'))
    }
    assert.ok(html.includes('© <span>' + new Date().getFullYear() + '</span> WavyThought LLC.'))
    assert.ok(html.includes('id="top"'))
  }
})

test('both pages expose navigable, distinct content without running JavaScript', () => {
  const descriptions = new Set()
  for (const [path, html] of [
    ['/', home],
    ['/shop', shop],
  ]) {
    assert.equal(html.match(/<h1\b/g)?.length, 1)
    assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`))
    assert.ok(!html.includes('noindex'))
    assert.ok(!html.includes('/node_modules/'))
    assert.ok(!html.includes('/src/assets/'))
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
    const page = graph['@graph'].find((item) => item.url === origin + path && item.isPartOf)
    assert.ok(page?.description)
    descriptions.add(page.description)
    assert.ok(html.includes('mailto:hello@wavythought.com'))
  }
  assert.equal(descriptions.size, 2)
  assert.ok(home.includes('href="/shop"'))
  assert.ok(home.includes('id="contact"'))
  assert.ok(shop.includes('href="/#contact"'))
  assert.ok(home.includes('id="work"'))
  assert.ok(home.includes('WavyThought Creative Studio'))
  assert.ok(shop.includes('Shop Experiments'))
  assert.ok(!shop.includes('$640'))
})

test('all previews, fonts, share images and 3D files exist in the output', async () => {
  const files = new Set(['/models/sticker-optimized.glb', '/models/egg-crete-ball.glb'])
  for (const html of [home, shop]) {
    for (const [, path] of html.matchAll(/(?:src|href)="(\/[^"#?]+\.[^"#?]+)"/gi)) files.add(path)
    for (const [, sources] of html.matchAll(/srcset="([^"]+)"/gi)) {
      for (const source of sources.split(', ')) files.add(source.split(' ')[0])
    }
    const image = html.match(/property="og:image" content="([^"]+)"/)[1]
    files.add(new URL(image).pathname)
  }
  for (const file of files)
    assert.ok((await stat('dist' + decodeURIComponent(file))).size > 0, file)
  assert.ok((await stat('dist/models/sticker-optimized.glb')).size < 5000000)
})

test('crawler files and catalog entries point to published pages and matching anchors', async () => {
  const robots = await read('robots.txt')
  const sitemap = await read('sitemap.xml')
  const guide = await read('llms.txt')
  assert.ok(robots.includes('User-agent: *\nAllow: /'))
  assert.ok(robots.includes('Sitemap: ' + origin + '/sitemap.xml'))
  assert.ok(robots.includes('Sitemap: ' + origin + '/image-sitemap.xml'))
  assert.ok(guide.includes(origin + '/image-sitemap.xml'))
  for (const path of ['/', '/shop']) assert.ok(sitemap.includes(`<loc>${origin}${path}</loc>`))
  const entries = Array.from(shop.matchAll(/<article id="([^"]+)"/g))
  assert.ok(entries.length > 0)
  for (const [, id] of entries) {
    const link = origin + '/shop#' + id
    assert.ok(shop.includes(`"url":"${link}"`))
    assert.ok(guide.includes(link))
  }
})

test('the image sitemap and guide cover the portfolio and all shop galleries', async () => {
  const xml = await read('image-sitemap.xml')
  const guide = await read('llms.txt')
  assert.ok(xml.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'))

  const portfolio = [...home.matchAll(/(\/work-previews\/[^" ]+-960\.webp) 960w/g)].map(
    ([, path]) => origin + path
  )
  const graph = JSON.parse(shop.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
  const items = graph['@graph'].find((entry) => entry['@type'] === 'CollectionPage').mainEntity
    .itemListElement
  const gallery = items.flatMap((item) => item.image)
  assert.equal(portfolio.length, 31)
  assert.equal(gallery.length, 16)
  for (const photo of gallery) {
    assert.ok(photo.caption && guide.includes(`[${photo.caption}](${photo.contentUrl})`))
  }
  const byPage = new Map([
    [origin + '/', portfolio],
    [origin + '/shop', gallery.map((photo) => photo.contentUrl)],
  ])
  const blocks = [...xml.matchAll(/<url>\s*<loc>(.*?)<\/loc>(.*?)<\/url>/gs)]
  assert.deepEqual(
    blocks.map(([, page]) => page),
    [...byPage.keys()]
  )
  const images = new Set()
  for (const [, page, block] of blocks) {
    const links = [...block.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map(([, link]) => link)
    assert.deepEqual(links, [...new Set(byPage.get(page))])
    for (const link of links) images.add(link)
  }
  assert.equal(images.size, 34)
  for (const link of images) {
    const url = new URL(link)
    assert.equal(url.origin, origin)
    assert.match(url.pathname, /^\/(work-previews|previews)\/[a-z0-9-]+-960\.webp$/)
    assert.ok(guide.includes(`](${link})`))
    const photo = await readFile('dist' + url.pathname)
    assert.equal(photo.toString('ascii', 8, 12), 'WEBP')
  }
})

test('agents can follow the shop and guide to live offers for purchasable items only', async () => {
  const guide = await read('llms.txt')
  assert.ok(guide.includes('](' + feedUrl + ')'))
  assert.ok(shop.includes(`rel="alternate" type="application/ld+json" href="${feedUrl}"`))
  const graph = JSON.parse(shop.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
  const page = graph['@graph'].find((node) => node['@type'] === 'CollectionPage')
  const products = page.mainEntity.itemListElement.filter((entry) => entry.item?.subjectOf)
  assert.deepEqual(
    products.map((p) => p.url).sort(),
    pricedProducts.map(({ conceptId }) => origin + '/shop#' + conceptId).sort()
  )
  for (const product of products) {
    assert.equal(product.item.subjectOf['@id'], feedUrl)
    assert.equal(product.item['@id'], product.url)
  }
})

test('full-size public gallery and shop JPEGs are already stripped of private metadata', async () => {
  for (const folder of ['dist/Work Samples', 'dist/assets']) {
    const files = (await readdir(folder, { recursive: true })).filter((name) =>
      /\.jpe?g$/i.test(name)
    )
    assert.ok(files.length > 0)
    for (const name of files) {
      const bytes = await readFile(`${folder}/${name}`)
      assert.ok(bytes.equals(sanitizeJpeg(bytes)), `Unsanitized photo: ${name}`)
      const { width, height } = await sharp(bytes).metadata()
      assert.ok(Math.max(width, height) <= 2400, `Oversized photo: ${name}`)
    }
  }
})
