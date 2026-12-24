/// <reference lib="webworker" />

import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute, type PrecacheEntry } from 'workbox-precaching'
import { registerRoute } from 'workbox-routing'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: PrecacheEntry[] }

const landing = new URL(self.registration.scope)
const landingHTML = new URL('index.html', landing)

// Register before precacheAndRoute so the landing navigation can revalidate online.
registerRoute(
  ({ request, url, sameOrigin }) => request.mode === 'navigate' && sameOrigin &&
    (url.pathname === landing.pathname || url.pathname === landingHTML.pathname),
  async ({ request }) => {
    try {
      return await fetch(request, { cache: 'no-cache' })
    } catch (error) {
      const cached = await matchPrecache(landingHTML.href)
      if (cached) return cached
      throw error
    }
  },
)

precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') event.waitUntil(self.skipWaiting())
})
