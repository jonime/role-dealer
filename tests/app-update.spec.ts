import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { expect, test } from '@playwright/test'

test('a waiting update preserves active deals and can be applied offline between games', async ({ context, page, baseURL }) => {
  let published = false
  const appPath = new URL('play/', baseURL).pathname
  // Serve two releases at one origin, using the real generated Workbox worker.
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url!, baseURL)
      const upstream = await fetch(url)
      const headers = { 'content-type': upstream.headers.get('content-type') ?? '', 'cache-control': 'no-store' }
      response.writeHead(upstream.status, headers)
      if (published && url.pathname.endsWith('/sw.js')) {
        const worker = await upstream.text()
        response.end(worker.replace(/(url:"play\/index\.html",revision:")[^"]+/, '$1updated-app-shell'))
      } else if (published && (url.pathname === appPath || url.pathname === `${appPath}index.html`)) {
        response.end((await upstream.text()).replace('<title>Role Dealer</title>', '<title>Role Dealer Updated</title>'))
      } else {
        response.end(Buffer.from(await upstream.arrayBuffer()))
      }
    } catch {
      response.destroy()
    }
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  try {
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}${appPath}`
    await page.goto(url)
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
    await page.reload()
    await expect(page).toHaveTitle('Role Dealer')
    await expect(page.getByRole('button', { name: 'Update now' })).toHaveCount(0)

    await page.locator('summary').filter({ hasText: 'Player names' }).click()
    await page.getByRole('textbox', { name: 'Player 1', exact: true }).fill('Robin')
    await page.getByRole('button', { name: 'Deal roles' }).tap()
    await expect(page.getByRole('heading', { name: 'Pass to Robin' })).toBeVisible()

    published = true
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect.poll(() => page.evaluate(async () =>
      (await navigator.serviceWorker.getRegistration())?.waiting?.state,
    )).toBe('installed')
    await expect(page.getByRole('button', { name: 'Update now' })).toHaveCount(0)

    // Another tab can apply the update without interrupting this tab's deal.
    const setupTab = await context.newPage()
    await setupTab.goto(url)
    await expect(setupTab).toHaveTitle('Role Dealer')
    await expect(setupTab.getByText('Update available')).toBeVisible()
    await context.setOffline(true)
    await setupTab.getByRole('button', { name: 'Update now' }).tap()
    await expect(setupTab).toHaveTitle('Role Dealer Updated')
    await setupTab.locator('summary').filter({ hasText: 'Player names' }).click()
    await expect(setupTab.getByRole('textbox', { name: 'Player 1', exact: true })).toHaveValue('Robin')
    await expect(setupTab.getByRole('button', { name: 'Update now' })).toHaveCount(0)
    await setupTab.close()

    await expect(page).toHaveTitle('Role Dealer')
    for (let seat = 1; seat <= 5; seat++) {
      await expect(page.getByText(`Player ${seat} of 5`)).toBeVisible()
      await expect(page.getByRole('button', { name: 'Update now' })).toHaveCount(0)
      await page.getByRole('button', { name: 'Hold to reveal' }).press('Enter')
      await page.getByRole('button', { name: 'Confirm reveal' }).press('Enter')
      await expect(page.locator('[data-private]')).toBeVisible()
      await page.getByRole('button', { name: 'Hide & pass' }).tap()
    }
    await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
    await expect(page.getByText('Updating clears the current deal.')).toBeVisible()
    await page.getByRole('button', { name: 'Hold to update' }).tap()
    await expect(page).toHaveTitle('Role Dealer')
    await page.getByRole('button', { name: 'Hold to update' }).press('Enter')
    await expect(page).toHaveTitle('Role Dealer')
    await page.getByRole('button', { name: 'Confirm update' }).press('Enter')
    await expect(page).toHaveTitle('Role Dealer Updated')
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()))
  }
})
