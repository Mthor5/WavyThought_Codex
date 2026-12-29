import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ isPreview }) => ({
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [
    react(),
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
