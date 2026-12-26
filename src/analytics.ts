import { games } from './games/registry'

const productionOrigin = 'https://roledealer.app'
const collector = 'https://cloud.umami.is/api/send'
const website = import.meta.env.VITE_ROLE_DEALER_UMAMI_WEBSITE_ID
const websiteIdPattern = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
let opened = false

type PagePath = '/' | '/play/' | '/privacy/'

async function track(url: PagePath, name?: string) {
  if (!import.meta.env.PROD || !website || !websiteIdPattern.test(website)
    || window.location.origin !== productionOrigin || !navigator.onLine) return

  const signals = [navigator.doNotTrack, 'doNotTrack' in window ? window.doNotTrack : undefined]
  if (signals.some((signal) => signal === '1' || signal === 'yes')) return

  try {
    await fetch(collector, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      redirect: 'error',
      body: JSON.stringify({
        type: 'event',
        payload: { website, hostname: 'roledealer.app', url, name },
      }),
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
  void track('/play/', 'app_open')
}

export function trackDeal(gameId: string) {
  const game = games.find(({ id }) => id === gameId)
  if (game) void track('/play/', `deal_${game.id}`)
}
