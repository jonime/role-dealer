import { games } from './games/registry'

const productionOrigin = 'https://roledealer.app'
const site = import.meta.env.VITE_ROLE_DEALER_GOATCOUNTER_SITE
const sitePattern = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/
let opened = false

type PagePath = '/' | '/play/' | '/privacy/'

async function track(path: string, event = false) {
  if (!import.meta.env.PROD || !site || !sitePattern.test(site)
    || window.location.origin !== productionOrigin || !navigator.onLine) return

  const signals = [navigator.doNotTrack, 'doNotTrack' in window ? window.doNotTrack : undefined]
  if (signals.some((signal) => signal === '1' || signal === 'yes')) return

  const params = new URLSearchParams({ p: path })
  if (event) params.set('e', 'true')

  try {
    await fetch(`https://${site}.goatcounter.com/count?${params}`, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      redirect: 'error',
    })
  } catch {
    // Drop failed requests so a collector outage has no effect on play.
  }
}

export function trackPageView(url: PagePath) {
  void track(url)
}

export function trackAppOpen() {
  if (opened) return
  opened = true
  void track('app_open', true)
}

export function trackDeal(gameId: string) {
  const game = games.find(({ id }) => id === gameId)
  if (game) void track(`deal_${game.id}`, true)
}
