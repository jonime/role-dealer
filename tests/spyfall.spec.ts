import { expect, test, type Page } from '@playwright/test'

async function confirm(page: Page, action: string, confirmation: string) {
  await page.getByRole('button', { name: action, exact: true }).press('Enter')
  await page.getByRole('button', { name: confirmation, exact: true }).press('Enter')
}

test('Spyfall keeps the public list and deals and reviews private clues offline', async ({ page, context }) => {
  await page.addInitScript(() => {
    // Five shuffle draws and one location draw per six-player deal.
    // First deal: seat 3, Lighthouse. Second deal: seat 6, Chess café.
    const draws = [5, 4, 3, 0, 1, 10, 0, 4, 3, 2, 1, 4]
    const random = crypto.getRandomValues.bind(crypto)
    crypto.getRandomValues = (values) => {
      if (!(values instanceof Uint32Array) || values.length !== 1) return random(values)
      const next = draws.shift()
      if (next === undefined) throw new Error('Unexpected game draw')
      values[0] = next
      return values
    }
  })

  await page.goto('play/')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await page.reload()
  await context.setOffline(true)
  await page.reload()

  const game = page.getByRole('combobox', { name: 'Game', exact: true })
  await game.selectOption('spyfall')
  const count = page.getByLabel('Player count')
  await expect(count).toHaveValue('6')
  await expect(count.getByRole('option')).toHaveText(['4', '5', '6', '7', '8'])
  const composition = page.getByRole('region', { name: 'Role composition' })
  await expect(composition).toContainText('1 × Spy, 5 × Local')
  const publicLocations = page.getByRole('region', { name: 'Possible locations' })
  await expect(publicLocations.getByRole('listitem')).toHaveText([
    'Alpaca farm', 'Bicycle workshop', 'Butterfly garden', 'Candle studio', 'Chess café', 'Community orchard',
    'Fossil dig', 'Glassblowing studio', 'Ice maze', 'Kite festival', 'Lighthouse', 'Model train exhibition',
    'Pottery class', 'Puppet theatre', 'Rooftop greenhouse', 'Skate park', 'Stargazing camp', 'Whale watching boat',
  ])
  const publicMarkup = await publicLocations.innerHTML()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.getByRole('button', { name: 'Deal roles' }).tap()

  const card = page.locator('[data-private]')
  const lighthouse = page.getByText('Location: Lighthouse', { exact: true })
  for (let seat = 1; seat <= 6; seat++) {
    await expect(page.getByRole('heading', { name: `Pass to Player ${seat}` })).toBeVisible()
    await expect(publicLocations).toHaveCount(0)
    await expect(lighthouse).toHaveCount(0)
    await confirm(page, 'Hold to reveal', 'Confirm reveal')
    if (seat === 3) {
      await expect(card.getByRole('heading', { name: 'Spy', exact: true })).toBeVisible()
      await expect(card).toContainText('Try to work out the location.')
      await expect(page.getByText('Lighthouse', { exact: false })).toHaveCount(0)
      expect(await page.locator('main').ariaSnapshot()).not.toContain('Lighthouse')
    } else {
      await expect(card.getByRole('heading', { name: 'Local', exact: true })).toBeVisible()
      await expect(lighthouse).toBeVisible()
    }
    if (seat === 1) {
      await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
      await expect(card).toHaveCount(0)
      await expect(lighthouse).toHaveCount(0)
      await confirm(page, 'Hold to reveal', 'Confirm reveal')
      await expect(lighthouse).toBeVisible()
    }
    await page.getByRole('button', { name: 'Hide & pass' }).tap()
  }

  await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
  expect(await publicLocations.innerHTML()).toBe(publicMarkup)
  await expect(lighthouse).toHaveCount(0)
  await page.getByRole('button', { name: 'Hold to reveal all roles', exact: true }).press('Enter')
  await expect(lighthouse).toHaveCount(0)
  await page.getByRole('button', { name: 'Confirm reveal all roles', exact: true }).press('Enter')
  await expect(lighthouse).toHaveCount(1)
  const roles = page.getByRole('list', { name: 'Dealt roles' }).getByRole('listitem')
  await expect(roles.locator('strong')).toHaveText(
    Array.from({ length: 6 }, (_, index) => `Player ${index + 1}`),
  )
  await expect(roles.locator('span')).toHaveText(['Local', 'Local', 'Spy', 'Local', 'Local', 'Local'])

  await page.getByRole('button', { name: 'Hide roles' }).tap()
  await confirm(page, 'Hold for new game', 'Confirm new game')
  for (let seat = 1; seat <= 6; seat++) {
    await confirm(page, 'Hold to reveal', 'Confirm reveal')
    await expect(card.getByRole('heading')).toHaveText(seat === 6 ? 'Spy' : 'Local')
    await expect(page.getByText('Location: Chess café', { exact: true })).toHaveCount(seat === 6 ? 0 : 1)
    if (seat < 6) await page.getByRole('button', { name: 'Hide & pass' }).tap()
  }
  await page.reload()
  await expect(game).toHaveValue('spyfall')
  await expect(count).toHaveValue('6')
  await expect(card).toHaveCount(0)
  await expect(roles).toHaveCount(0)
  await expect(lighthouse).toHaveCount(0)
  expect(await publicLocations.innerHTML()).toBe(publicMarkup)
})
