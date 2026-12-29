import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { galleryPhotoVersion } from './src/lib/workSamples.js'
import products from './api/products.js'

// Match the production Vercel Function without intercepting the contact relay.
function serveProducts(server) {
  server.middlewares.use((request, response, next) => {
    if (request.url.split('?')[0] !== '/api/products') return next()
    return products(request, response)
  })
}

// https://vite.dev/config/
export default defineConfig(({ isPreview }) => ({
  appType: isPreview ? 'mpa' : 'spa',
  build: {
    rollupOptions: {
      output: {
        // Vite hashes the source file before the gallery optimizer runs.
        assetFileNames: ({ names }) =>
          names.some((name) => /\.jpe?g$/i.test(name))
            ? `assets/[name]-${galleryPhotoVersion}-[hash][extname]`
            : 'assets/[name]-[hash][extname]',
      },
    },
  },
  plugins: [
    react(),
    {
      name: 'shop-product-feed',
      configureServer: serveProducts,
      configurePreviewServer: serveProducts,
    },
    {
      name: 'preview-clean-shop-url',
      configurePreviewServer(server) {
        server.middlewares.use((request, response, next) => {
          const url = new URL(request.url, 'http://localhost')
          if (url.pathname !== '/shop/' && url.pathname !== '/shop.html') return next()
          response.writeHead(308, { Location: '/shop' + url.search }).end()
        })
      },
    },
  ],
  assetsInclude: ['**/*.usdz', '**/*.glb', '**/*.gltf'],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
}))
