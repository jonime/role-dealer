import { expect, test } from '@playwright/test'

const gameNames = ['Avalon', 'Mafia', 'Secret Hitler', 'Spyfall', 'The Resistance', 'Werewolf']

test('the landing page links to Setup and Privacy without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 700 } })
  try {
    await page.goto('./')
    await expect(page.getByRole('heading', { name: 'Deal secret roles on one phone.' })).toBeVisible()
    const supportedGames = page.getByRole('region', { name: 'Supported games' })
    await expect(supportedGames.getByRole('heading', { level: 3 })).toHaveText(gameNames)
    await expect(page.getByRole('link', { name: 'Official game page for Secret Hitler' }))
      .toHaveAttribute('href', 'https://www.secrethitler.com/')
    expect(await page.locator('html').evaluate((element) => element.scrollWidth)).toBe(320)
    const privacyURL = new URL('privacy/', baseURL)
    await page.getByRole('link', { name: 'Privacy' }).click()
    await expect(page).toHaveURL(privacyURL.href)
    await expect(page.getByRole('heading', { name: 'Privacy', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Usage analytics' })).toBeVisible()
    expect(await page.locator('html').evaluate((element) => element.scrollWidth)).toBe(320)
    await page.getByRole('link', { name: 'Home', exact: true }).click()
    await expect(page).toHaveURL(baseURL!)

    const playURL = new URL('play/', baseURL)
    await expect(page.getByRole('link', { name: 'Start playing' })).toHaveAttribute('href', playURL.pathname)
    await page.getByRole('link', { name: 'Start playing' }).click()
    await expect(page).toHaveURL(playURL.href)
  } finally {
    await page.close()
  }
})

test('Setup lists games alphabetically and restores a saved game offline', async ({ page, context }) => {
  await page.goto('play/')
  const game = page.getByRole('combobox', { name: 'Game', exact: true })
  const count = page.getByLabel('Player count')
  const names = page.locator('summary').filter({ hasText: 'Player names' })
  const firstName = page.getByLabel('Player 1', { exact: true })
  const ninthName = page.getByLabel('Player 9', { exact: true })

  await expect(game.getByRole('option')).toHaveText(gameNames)
  await expect(game).toHaveValue('avalon')
  await game.selectOption('mafia')
  await count.selectOption('9')
  await names.click()
  await firstName.fill('Robin')
  await ninthName.fill('Sam')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))

  await context.setOffline(true)
  await page.reload()
  await expect(game.getByRole('option')).toHaveText(gameNames)
  await expect(game).toHaveValue('mafia')
  await expect(count).toHaveValue('9')
  await names.click()
  await expect(firstName).toHaveValue('Robin')
  await expect(ninthName).toHaveValue('Sam')
})

test('offline navigation keeps the landing page and Setup distinct for existing installs', async ({ page, context, baseURL }) => {
  await page.goto('./')
  await page.getByRole('link', { name: 'Start playing' }).click()
  const playURL = new URL('play/', baseURL).href
  await expect(page).toHaveURL(playURL)
  await expect(page.getByRole('combobox', { name: 'Game', exact: true })).toBeVisible()
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('combobox', { name: 'Game', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Privacy' }).click()
  await expect(page.getByRole('heading', { name: 'Privacy', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Setup', exact: true }).click()
  await expect(page.getByRole('combobox', { name: 'Game', exact: true })).toBeVisible()
  await page.goto('./')
  await expect(page.getByRole('link', { name: 'Start playing' })).toBeVisible()

  // Older iPhone installs may still launch at the former start URL.
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }))
  await page.goto('./')
  await expect(page).toHaveURL(playURL)
  await expect(page.getByRole('combobox', { name: 'Game', exact: true })).toBeVisible()
})
