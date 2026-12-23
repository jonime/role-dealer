import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'serve' && !isPreview ? '/' : '/role-dealer/',
  test: { include: ['src/**/*.test.ts'] },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['icons/*.png'],
      manifest: {
        id: './',
        name: 'Role Dealer',
        short_name: 'Role Dealer',
        description: 'Privately deal roles for Avalon on one phone.',
        start_url: './',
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
      workbox: {
        navigateFallback: 'index.html',
        skipWaiting: false,
        clientsClaim: false,
      },
    }),
  ],
}))
