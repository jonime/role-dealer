import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { expect, test } from '@playwright/test'
import { build, preview } from 'vite'

test('a new landing page is available while an app update waits between games', async ({ context, page, baseURL }, testInfo) => {
  const outDir = testInfo.outputPath('release')
  await build({
    build: { outDir },
    plugins: [{
      name: 'test-next-release',
      transformIndexHtml(html, { path }) {
        return path === '/play/index.html'
          ? html.replace('<html lang="en">', '<html lang="en" data-test-release="updated">')
          : html.replace('<h3>Avalon</h3>', '<h3>Avalon Updated</h3>')
      },
      transform(code, id) {
        if (id.endsWith('/src/landing.css')) return `${code}\n.landing-cta { letter-spacing: 2px; }`
      },
    }],
  })
  const release = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: 0 } })
  const releaseOrigin = `http://127.0.0.1:${(release.httpServer.address() as AddressInfo).port}`

  let published = false
  const landingPath = new URL('./', baseURL).pathname
  const appPath = new URL('play/', baseURL).pathname
  // Switch between two production builds at the same origin.
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url!, published ? releaseOrigin : baseURL)
      const upstream = await fetch(url)
      const landing = url.pathname === landingPath || url.pathname === `${landingPath}index.html`
      response.writeHead(upstream.status, {
        'content-type': upstream.headers.get('content-type') ?? '',
        'cache-control': landing ? 'public, max-age=3600' : 'no-store',
      })
      response.end(Buffer.from(await upstream.arrayBuffer()))
    } catch {
      response.destroy()
    }
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  try {
    const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    const url = `${origin}${appPath}`
    const landingURL = `${origin}${landingPath}`
    await page.goto(url)
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
    await page.reload()
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
    await expect(page).toHaveTitle('Deal roles – Role Dealer')
    await expect(page.getByRole('button', { name: 'Update now' })).toHaveCount(0)

    await page.locator('summary').filter({ hasText: 'Player names' }).click()
    await page.getByRole('textbox', { name: 'Player 1', exact: true }).fill('Robin')
    await page.getByRole('button', { name: 'Deal roles' }).tap()
    await expect(page.getByRole('heading', { name: 'Pass to Robin' })).toBeVisible()

    const landingTab = await context.newPage()
    await landingTab.goto(landingURL)
    await expect(landingTab.getByRole('heading', { name: 'Avalon', exact: true })).toBeVisible()

    published = true
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect.poll(() => page.evaluate(async () =>
      (await navigator.serviceWorker.getRegistration())?.waiting?.state,
    )).toBe('installed')
    await expect(page.getByRole('button', { name: 'Update now' })).toHaveCount(0)

    await landingTab.reload()
    await expect(landingTab.getByRole('heading', { name: 'Avalon Updated' })).toBeVisible()
    await expect(landingTab.getByRole('link', { name: 'Start playing' })).toHaveCSS('letter-spacing', '2px')
    await landingTab.close()
    const setupTab = await context.newPage()
    await setupTab.goto(landingURL)
    await expect(setupTab.getByRole('heading', { name: 'Avalon Updated' })).toBeVisible()
    const startPlaying = setupTab.getByRole('link', { name: 'Start playing' })
    await expect(startPlaying).toHaveCSS('letter-spacing', '2px')
    await expect(page.getByRole('heading', { name: 'Pass to Robin' })).toBeVisible()

    // Another tab can apply the update without interrupting this tab's deal.
    await context.setOffline(true)
    await setupTab.reload()
    await expect(setupTab.getByRole('heading', { name: 'Avalon', exact: true })).toBeVisible()
    await expect(startPlaying).toHaveCSS('min-height', '48px')
    await startPlaying.click()
    await expect(setupTab).toHaveURL(url)
    await expect(setupTab).toHaveTitle('Deal roles – Role Dealer')
    await expect(setupTab.getByText('Update available')).toBeVisible()
    await setupTab.getByRole('combobox', { name: 'Language' }).selectOption('fi')
    await setupTab.getByRole('button', { name: 'Päivitä nyt' }).tap()
    await expect(setupTab.locator('html')).toHaveAttribute('data-test-release', 'updated')
    await expect(setupTab.locator('html')).toHaveAttribute('lang', 'fi')
    await setupTab.locator('summary').filter({ hasText: 'Pelaajien nimet' }).click()
    await expect(setupTab.getByRole('textbox', { name: 'Pelaaja 1', exact: true })).toHaveValue('Robin')
    await expect(setupTab.getByRole('button', { name: 'Päivitä nyt' })).toHaveCount(0)
    await setupTab.close()

    await expect(page).toHaveTitle('Deal roles – Role Dealer')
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
    await expect(page).toHaveTitle('Deal roles – Role Dealer')
    await page.getByRole('button', { name: 'Hold to update' }).press('Enter')
    await expect(page).toHaveTitle('Deal roles – Role Dealer')
    await page.getByRole('button', { name: 'Confirm update' }).press('Enter')
    await expect(page.locator('html')).toHaveAttribute('data-test-release', 'updated')
    await expect(page.getByRole('button', { name: 'Jaa roolit' })).toBeVisible()
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()))
    await new Promise<void>((resolve) => release.httpServer.close(() => resolve()))
  }
})
