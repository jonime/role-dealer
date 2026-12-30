import type { AddressInfo } from 'node:net'
import { expect, test, type Page } from '@playwright/test'
import { build, preview } from 'vite'
import { games } from '../src/games/registry'

const production = 'https://roledealer.app'
const site = 'role-dealer-test'
const collector = `https://${site}.goatcounter.com`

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

test('only sends enabled page views, opens, language changes and successful deals with fixed parameters', async ({ context, page, baseURL }, testInfo) => {
  test.setTimeout(60_000)
  const outDir = testInfo.outputPath('analytics-build')
  await build({
    build: { outDir },
    define: { 'import.meta.env.VITE_ROLE_DEALER_GOATCOUNTER_SITE': JSON.stringify(site) },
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
  await context.route(`${collector}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    expect(url.pathname).toBe('/count')
    expect(request.method()).toBe('GET')
    expect(request.postData()).toBeNull()
    const headers = await request.allHeaders()
    expect(headers.referer).toBeUndefined()
    expect(headers.cookie).toBeUndefined()
    const path = url.searchParams.get('p')!
    if (url.searchParams.has('e')) {
      expect([...url.searchParams]).toEqual([['p', path], ['e', 'true']])
      expect(['app_open', 'language_active_en', 'language_active_fi', 'language_selected_en', 'language_selected_fi', ...games.map(({ id }) => `deal_${id}`)]).toContain(path)
      events.push(path)
    } else {
      expect([...url.searchParams]).toEqual([['p', path]])
      expect(['/', '/play/', '/privacy/']).toContain(path)
      pageViews.push(path)
    }
    if (blockCollector) {
      await delayedResponse
      await route.abort()
    } else {
      await route.fulfill({
        status: 204,
        headers: { 'access-control-allow-origin': '*', 'set-cookie': 'analytics=ignored-collector-cookie; Secure; SameSite=None' },
      })
    }
  })

  const deal = page.getByRole('button', { name: 'Deal roles' })
  const gamePicker = page.getByRole('combobox', { name: 'Game', exact: true })
  try {
    await page.goto(landing)
    await expect(page.getByRole('link', { name: 'Start playing' })).toBeVisible()
    await page.getByRole('combobox', { name: 'Language' }).selectOption('fi')
    await page.getByRole('combobox', { name: 'Kieli' }).selectOption('en')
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
    await expect.poll(() => events).toEqual(['app_open', 'language_active_en'])
    await expect.poll(() => pageViews).toEqual(['/', '/play/'])
    const privacy = await context.newPage()
    await privacy.goto(`${production}${basePath}privacy/?secret=private-query#private-fragment`)
    await expect(privacy.getByRole('heading', { name: 'Privacy', exact: true })).toBeVisible()
    await expect(privacy.getByText(/GoatCounter receives your IP address/)).toBeVisible()
    await expect.poll(() => pageViews).toEqual(['/', '/play/', '/privacy/'])
    await privacy.close()
    expect(events).toEqual(['app_open', 'language_active_en'])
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
    expect(events).toEqual(['app_open', 'language_active_en'])

    const expected = ['app_open', 'language_active_en']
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
    expect(await context.cookies(collector)).toEqual([])

    const language = page.getByRole('combobox', { name: 'Language', exact: true })
    await language.selectOption('en')
    expect(events).toEqual(expected)
    await language.selectOption('fi')
    expected.push('language_selected_fi')
    await expect.poll(() => events).toEqual(expected)
    await page.getByRole('button', { name: 'Jaa roolit' }).click()
    expected.push('deal_mafia')
    await expect.poll(() => events).toEqual(expected)
    for (let seat = 1; seat <= 8; seat++) {
      await hold(page, 'Pidä pohjassa nähdäksesi roolin', 'Näytä rooli')
      await page.getByRole('button', { name: 'Piilota ja anna eteenpäin' }).click()
    }
    await hold(page, 'Pidä pohjassa muuttaaksesi asetuksia', 'Muuta asetuksia')
    expect(events).toEqual(expected)

    await page.reload()
    expected.push('app_open', 'language_active_fi')
    await expect.poll(() => events).toEqual(expected)
    await expect.poll(() => pageViews).toEqual(['/', '/play/', '/privacy/', '/play/'])

    const otherPage = await context.newPage()
    await otherPage.goto(landing)
    await otherPage.getByRole('combobox', { name: 'Kieli' }).selectOption('en')
    expected.push('language_selected_en')
    await expect.poll(() => events).toEqual(expected)
    await otherPage.getByRole('link', { name: 'Privacy' }).click()
    await otherPage.getByRole('combobox', { name: 'Language' }).selectOption('fi')
    expected.push('language_selected_fi')
    await expect.poll(() => events).toEqual(expected)
    await otherPage.getByRole('combobox', { name: 'Kieli' }).selectOption('en')
    expected.push('language_selected_en')
    await expect.poll(() => events).toEqual(expected)
    await otherPage.close()

    await context.setOffline(true)
    await page.getByRole('combobox', { name: 'Kieli' }).selectOption('en')
    await context.setOffline(false)
    expect(events).toEqual(expected)

    await page.addInitScript(() => Object.defineProperty(navigator, 'doNotTrack', { get: () => '1' }))
    await page.reload()
    await deal.click()
    await expect(page.getByRole('button', { name: 'Hold to reveal', exact: true })).toBeVisible()
    expect(events).toEqual(expected)
    await page.goto(landing)
    await expect(page.getByRole('link', { name: 'Start playing' })).toBeVisible()
    await page.getByRole('combobox', { name: 'Language' }).selectOption('fi')
    await expect(page.getByRole('link', { name: 'Aloita pelaaminen' })).toBeVisible()
    expect(events).toEqual(expected)
    expect(pageViews).toEqual(['/', '/play/', '/privacy/', '/play/', '/', '/privacy/'])
  } finally {
    releaseCollector()
    await new Promise<void>((resolve, reject) => release.httpServer.close((error) => error ? reject(error) : resolve()))
  }
})
