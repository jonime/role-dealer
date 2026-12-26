import { defineConfig } from 'vitest/config'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { productionBasePath } from './base-path.ts'

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'serve' && !isPreview ? '/' : productionBasePath,
  test: { include: ['src/**/*.test.ts'] },
  build: {
    rolldownOptions: {
      input: [
        resolve(import.meta.dirname, 'index.html'),
        resolve(import.meta.dirname, 'play/index.html'),
        resolve(import.meta.dirname, 'privacy/index.html'),
      ],
    },
  },
  plugins: [
    react(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src/pwa',
      filename: 'sw.ts',
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['icons/*.png'],
      manifest: {
        id: './',
        name: 'Role Dealer',
        short_name: 'Role Dealer',
        description: 'Privately deal roles for social deduction games on one phone.',
        start_url: './play/',
        scope: './',
        display: 'standalone',
        theme_color: '#16131d',
        background_color: '#16131d',
        icons: [
          { src: 'icons/dealer-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/dealer-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/dealer-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
}))
