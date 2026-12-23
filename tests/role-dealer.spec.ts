import { expect, test } from '@playwright/test'

test('RD-01–RD-11: validate, reveal privately, recover from interruption and replay', async ({ page, baseURL }) => {
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Avalon setup' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await page.getByRole('checkbox', { name: 'Percival' }).check()
  await expect(page.getByText('At 5 players, Percival requires Mordred or Morgana.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Deal roles' })).toBeDisabled()
  await page.getByRole('checkbox', { name: 'Morgana' }).check()
  await page.locator('summary').filter({ hasText: 'Player names' }).click()
  await page.getByRole('textbox', { name: 'Player 1', exact: true }).fill('Robin')

  await page.getByRole('button', { name: 'Deal roles' }).click()
  await expect(page.getByRole('heading', { name: 'Pass to Robin' })).toBeFocused()
  await expect(page.locator('[data-private]')).toHaveCount(0)

  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Reveal' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-private]')).toBeVisible()
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    Reflect.deleteProperty(document, 'hidden')
  })
  await expect(page.getByRole('heading', { name: 'Pass to Robin' })).toBeVisible()
  await expect(page.locator('[data-private]')).toHaveCount(0)

  for (let seat = 1; seat <= 5; seat++) {
    await expect(page.getByText(`Player ${seat} of 5`)).toBeVisible()
    await page.getByRole('button', { name: 'Reveal' }).click()
    await expect(page.locator('[data-private]')).toBeVisible()
    await page.getByRole('button', { name: 'Hide & pass' }).click()
    await expect(page.locator('[data-private]')).toHaveCount(0)
  }

  await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
  await page.getByRole('button', { name: 'Deal again' }).click()
  await expect(page.getByText('Player 1 of 5')).toBeVisible()
  await page.getByRole('button', { name: 'Reveal' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Avalon setup' })).toBeVisible()
  await expect(page.locator('[data-private]')).toHaveCount(0)
  await expect(page.getByRole('checkbox', { name: 'Percival' })).toBeChecked()
  await page.locator('summary').filter({ hasText: 'Player names' }).click()
  await expect(page.getByRole('textbox', { name: 'Player 1', exact: true })).toHaveValue('Robin')
  expect(requests.every((url) => url.startsWith(baseURL!) && !url.includes('Robin'))).toBe(true)
})

test('RD-12–RD-15: production manifest and a new 10-player deal work offline', async ({ page, context, baseURL }) => {
  const requested: string[] = []
  context.on('request', (request) => requested.push(request.url()))
  await page.goto('./')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await page.reload()
  expect(await page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toBe(new URL('sw.js', baseURL).href)
  const manifestURL = await page.locator('link[rel="manifest"]').getAttribute('href')
  const manifestResponse = await page.request.get(new URL(manifestURL!, baseURL).href)
  const manifest = await manifestResponse.json()
  expect(manifest).toMatchObject({ name: 'Role Dealer', start_url: './', scope: './', display: 'standalone' })
  for (const icon of manifest.icons) {
    expect((await page.request.get(new URL(icon.src, baseURL).href)).ok()).toBe(true)
  }

  await context.setOffline(true)
  await page.reload()
  await page.getByLabel('Player count').selectOption('10')
  await page.getByRole('button', { name: 'Deal roles' }).click()
  for (let seat = 1; seat <= 10; seat++) {
    await expect(page.getByText(`Player ${seat} of 10`)).toBeVisible()
    await page.getByRole('button', { name: 'Reveal' }).click()
    await page.getByRole('button', { name: 'Hide & pass' }).click()
  }
  await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
  await page.getByRole('button', { name: 'Change setup' }).click()
  await expect(page.getByLabel('Player count')).toHaveValue('10')
  expect(requested.every((url) => url.startsWith(baseURL!))).toBe(true)
})
