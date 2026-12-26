import { expect, test } from '@playwright/test'

test('the landing page links to Setup and Privacy without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 700 } })
  try {
    await page.goto('./')
    await expect(page.getByRole('heading', { name: 'Deal secret roles on one phone.' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Avalon', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'The Resistance', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Secret Hitler', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Werewolf', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Spyfall', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Mafia', exact: true })).toBeVisible()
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
