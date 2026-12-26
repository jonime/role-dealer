import type { AddressInfo } from 'node:net'
import { expect, test, type Page } from '@playwright/test'
import { build, preview } from 'vite'
import { games } from '../src/games/registry'

const production = 'https://roledealer.app'
const website = '9d971a03-f175-4a46-9016-38f79502ef15'

async function hold(page: Page, action: string, confirmation: string) {
  await page.getByRole('button', { name: action, exact: true }).press('Enter')
  await page.getByRole('button', { name: confirmation, exact: true }).press('Enter')
}

async function finishHandoffs(page: Page) {
  const reveal = page.getByRole('button', { name: 'Hold to reveal', exact: true })
  while (await reveal.isVisible()) {
    await hold(page, 'Hold to reveal', 'Confirm reveal')
    await page.getByRole('button', { name: 'Hide & pass' }).click()
  }
  await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
}

test.use({ serviceWorkers: 'block' })

test('only sends opted-in page views, app opens and successful deals with fixed payloads', async ({ context, page, baseURL }, testInfo) => {
  test.setTimeout(60_000)
  const outDir = testInfo.outputPath('analytics-build')
  await build({
    build: { outDir },
    define: { 'import.meta.env.VITE_ROLE_DEALER_UMAMI_WEBSITE_ID': JSON.stringify(website) },
  })
  const release = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: 0 } })
  const releaseOrigin = `http://127.0.0.1:${(release.httpServer.address() as AddressInfo).port}`
  const defaultOrigin = new URL(baseURL!).origin
  const { pathname: basePath } = new URL(baseURL!)
  const app = `${production}${basePath}play/?secret=private-query#private-fragment`
  const landing = `${production}${basePath}?secret=private-query#private-fragment`
  const events: string[] = []
  const pageViews: string[] = []
  let upstreamOrigin = defaultOrigin
  let blockCollector = false
  let releaseCollector = () => {}
  const delayedResponse = new Promise<void>((resolve) => { releaseCollector = resolve })

  // Both the production origin and the collector are intercepted before any navigation.
  await context.route(`${production}/**`, async (route) => {
    const url = new URL(route.request().url())
    await route.fulfill({ response: await route.fetch({ url: upstreamOrigin + url.pathname + url.search }) })
  })
  await context.route('https://cloud.umami.is/**', async (route) => {
    const cors = {
      'access-control-allow-origin': production,
      'access-control-allow-headers': 'content-type',
      'access-control-allow-methods': 'POST',
    }
    const request = route.request()
    if (request.method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: cors })
      return
    }
    expect(request.url()).toBe('https://cloud.umami.is/api/send')
    expect(request.method()).toBe('POST')
    const headers = await request.allHeaders()
    expect(headers.referer).toBeUndefined()
    expect(headers.cookie).toBeUndefined()
    const body = request.postDataJSON()
    const { url, name } = body.payload
    expect(body).toEqual({
      type: 'event',
      payload: {
        website, hostname: 'roledealer.app',
        ...(name === undefined ? { url: expect.stringMatching(/^\/((play|privacy)\/)?$/) } : { url: '/play/', name: expect.any(String) }),
      },
    })
    if (name === undefined) pageViews.push(url)
    else events.push(name)
    if (blockCollector) {
      await delayedResponse
      await route.abort()
    } else {
      await route.fulfill({ json: { cache: 'ignored-session-token' }, headers: cors })
    }
  })

  const deal = page.getByRole('button', { name: 'Deal roles' })
  const gamePicker = page.getByRole('combobox', { name: 'Game', exact: true })
  try {
    await page.goto(landing)
    await expect(page.getByRole('link', { name: 'Start playing' })).toBeVisible()
    await page.goto(app)
    await deal.click()
    await expect(page.getByRole('button', { name: 'Hold to reveal', exact: true })).toBeVisible()
    expect(events).toEqual([])
    expect(pageViews).toEqual([])

    upstreamOrigin = releaseOrigin
    await page.goto(`${releaseOrigin}${basePath}play/`)
    await deal.click()
    expect(events).toEqual([])
    expect(pageViews).toEqual([])

    await page.goto(landing)
    await expect(page.getByRole('link', { name: 'Start playing' })).toBeVisible()
    await expect.poll(() => pageViews).toEqual(['/'])
    expect(events).toEqual([])
    await page.goto(app)
    await expect.poll(() => events).toEqual(['app_open'])
    await expect.poll(() => pageViews).toEqual(['/', '/play/'])
    const privacy = await context.newPage()
    await privacy.goto(`${production}${basePath}privacy/?secret=private-query#private-fragment`)
    await expect(privacy.getByRole('heading', { name: 'Privacy', exact: true })).toBeVisible()
    await expect(privacy.getByText(/Umami processes your IP address/)).toBeVisible()
    await expect.poll(() => pageViews).toEqual(['/', '/play/', '/privacy/'])
    await privacy.close()
    expect(events).toEqual(['app_open'])
    await page.locator('summary').filter({ hasText: 'Player names' }).click()
    await page.getByRole('textbox', { name: 'Player 1', exact: true }).fill('Private Test Name')
    await page.getByRole('checkbox', { name: 'Percival' }).check()
    await expect(deal).toBeDisabled()
    await page.getByRole('checkbox', { name: 'Percival' }).uncheck()
    await page.evaluate(() => {
      Object.defineProperty(crypto, 'getRandomValues', { configurable: true, value: () => { throw new Error('test failure') } })
    })
    await deal.click()
    await expect(page.getByRole('alert')).toContainText('Couldn’t deal roles')
    await page.evaluate(() => Reflect.deleteProperty(crypto, 'getRandomValues'))
    expect(events).toEqual(['app_open'])

    const expected = ['app_open']
    for (const game of games) {
      await gamePicker.selectOption(game.id)
      await deal.click()
      expected.push(`deal_${game.id}`)
      await expect.poll(() => events).toEqual(expected)
      await finishHandoffs(page)
      if (game.id === 'avalon') {
        await hold(page, 'Hold to reveal all roles', 'Confirm reveal all roles')
        await page.getByRole('button', { name: 'Hide roles' }).click()
        blockCollector = true
        await hold(page, 'Hold for new game', 'Confirm new game')
        await expect(page.getByRole('heading', { name: 'Pass to Private Test Name' })).toBeVisible()
        expected.push('deal_avalon')
        await expect.poll(() => events).toEqual(expected)
        releaseCollector()
        blockCollector = false
        await finishHandoffs(page)
      }
      await hold(page, 'Hold to change setup', 'Confirm change setup')
    }
    await context.setOffline(true)
    await deal.click()
    await finishHandoffs(page)
    await context.setOffline(false)
    await hold(page, 'Hold to change setup', 'Confirm change setup')
    expect(events).toEqual(expected)
    expect(pageViews).toEqual(['/', '/play/', '/privacy/'])
    expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain('ignored-session-token')

    await page.reload()
    expected.push('app_open')
    await expect.poll(() => events).toEqual(expected)
    await expect.poll(() => pageViews).toEqual(['/', '/play/', '/privacy/', '/play/'])
    await page.addInitScript(() => Object.defineProperty(navigator, 'doNotTrack', { get: () => '1' }))
    await page.reload()
    await deal.click()
    await expect(page.getByRole('button', { name: 'Hold to reveal', exact: true })).toBeVisible()
    expect(events).toEqual(expected)
    await page.goto(landing)
    await expect(page.getByRole('link', { name: 'Start playing' })).toBeVisible()
    expect(pageViews).toEqual(['/', '/play/', '/privacy/', '/play/'])
  } finally {
    releaseCollector()
    await new Promise<void>((resolve, reject) => release.httpServer.close((error) => error ? reject(error) : resolve()))
  }
})
