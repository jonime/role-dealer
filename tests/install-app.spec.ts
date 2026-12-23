import { devices, expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.addEventListener('beforeinstallprompt', (event) => {
      if (event.isTrusted) {
        event.preventDefault()
        event.stopImmediatePropagation()
      }
    })
  })
})

test('Setup uses an offered install prompt once and only after a tap', async ({ page }) => {
  await page.goto('./play/')
  await expect(page.getByRole('button', { name: 'Deal roles' })).toBeVisible()
  const install = page.getByRole('button', { name: 'Install app' })
  await expect(install).toHaveCount(0)

  async function offerPrompt() {
    return page.evaluate(() => {
      const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
        async prompt() {
          document.documentElement.dataset.prompted = 'true'
        },
      })
      return window.dispatchEvent(event)
    })
  }

  expect(await offerPrompt()).toBe(false)
  await expect(install).toBeVisible()
  await expect(page.locator('html')).not.toHaveAttribute('data-prompted', 'true')
  await install.tap()
  await expect(page.locator('html')).toHaveAttribute('data-prompted', 'true')
  await expect(install).toHaveCount(0)

  await offerPrompt()
  await expect(install).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')))
  await expect(install).toHaveCount(0)

  await offerPrompt()
  await expect(install).toBeVisible()
  await page.getByRole('button', { name: 'Deal roles' }).tap()
  await expect(page.getByRole('button', { name: 'Hold to reveal' })).toBeVisible()
  await expect(install).toHaveCount(0)
})

test.describe('iPhone Safari', () => {
  test.use({ userAgent: devices['iPhone 13'].userAgent })

  test('shows home-screen instructions only on Setup in the browser', async ({ page }) => {
    await page.goto('./play/')
    const instructions = page.getByRole('complementary', { name: 'Install app' })
    await expect(instructions).toHaveText('To install, tap Share, then Add to Home Screen.')
    await page.getByRole('button', { name: 'Deal roles' }).tap()
    await expect(instructions).toHaveCount(0)

    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }))
    await page.reload()
    await expect(page.getByRole('button', { name: 'Deal roles' })).toBeVisible()
    await expect(instructions).toHaveCount(0)
  })
})
