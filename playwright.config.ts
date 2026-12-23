import { defineConfig } from '@playwright/test'
import { productionBasePath } from './base-path.ts'

const previewURL = `http://127.0.0.1:4173${productionBasePath}`

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: previewURL,
    viewport: { width: 320, height: 700 },
    isMobile: true,
    hasTouch: true,
    launchOptions: { executablePath: process.env.ROLE_DEALER_CHROMIUM },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
    url: previewURL,
  },
})
