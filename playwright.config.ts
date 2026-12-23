import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:4173/role-dealer/',
    viewport: { width: 320, height: 700 },
    isMobile: true,
    hasTouch: true,
    launchOptions: { executablePath: process.env.ROLE_DEALER_CHROMIUM },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4173/role-dealer/',
  },
})
