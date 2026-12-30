import { expect, test } from '@playwright/test'

const gameNames = ['Avalon', 'Mafia', 'Secret Hitler', 'Spyfall', 'The Resistance', 'Werewolf']
const gameOptions = [
  { label: 'Avalon (5–10)', id: 'avalon', min: '5', max: '10' },
  { label: 'Mafia (8–10 + moderator)', id: 'mafia', min: '8', max: '10' },
  { label: 'Secret Hitler (5–10)', id: 'secret-hitler', min: '5', max: '10' },
  { label: 'Spyfall (4–8)', id: 'spyfall', min: '4', max: '8' },
  { label: 'The Resistance (5–10)', id: 'resistance', min: '5', max: '10' },
  { label: 'Werewolf (8–10 + moderator)', id: 'werewolf', min: '8', max: '10' },
]

test('discovery copy, metadata and landing links work at 320 px without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 700 } })
  try {
    const home = await page.goto('./')
    expect(home?.status()).toBe(200)
    await expect(page).toHaveTitle('Role Dealer – Random role generator for social deduction games')
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      'Deal secret roles for Avalon, Werewolf, Mafia and more on one phone. Pass it around for private reveals. Works offline after you open Setup online.',
    )
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://roledealer.app/')
    await expect(page.getByRole('heading', { name: 'Deal secret roles on one phone.' })).toBeVisible()
    const instructions = page.getByRole('region', { name: 'How it works' })
    await expect(instructions.getByText('Choose a game and player count. Use names or seat numbers. Each player checks their role privately, then taps Hide & pass. Play the rest at the table.')).toBeVisible()
    const supportedGames = page.getByRole('region', { name: 'Supported games' })
    await expect(supportedGames.getByRole('heading', { level: 3 })).toHaveText(gameNames)
    for (const [index, { min, max, label }] of gameOptions.entries()) {
      const card = supportedGames.getByRole('article').filter({
        has: page.getByRole('heading', { name: gameNames[index], exact: true }),
      })
      const range = label.includes('moderator')
        ? `${min}–${max} seated players plus a moderator`
        : `${min}–${max} players`
      await expect(card.getByText(range)).toBeVisible()
    }
    await expect(page.getByRole('link', { name: 'Official game page for Secret Hitler' }))
      .toHaveAttribute('href', 'https://www.secrethitler.com/')
    expect(await page.locator('html').evaluate((element) => element.scrollWidth)).toBe(320)
    const feedbackURL = 'https://tally.so/r/BEZLbK'
    await page.context().route(feedbackURL, (route) => route.fulfill({ status: 200, body: 'Feedback form' }))
    const feedback = page.context().waitForEvent('page')
    await page.getByRole('link', { name: 'Give feedback' }).click()
    const feedbackPage = await feedback
    await expect(feedbackPage).toHaveURL(feedbackURL)
    await expect(page).toHaveURL(baseURL!)
    await feedbackPage.close()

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
    const [setup] = await Promise.all([
      page.waitForResponse(playURL.href),
      page.getByRole('link', { name: 'Start playing' }).click(),
    ])
    expect(setup.status()).toBe(200)
    await expect(page).toHaveURL(playURL.href)
    await expect(page).toHaveTitle('Deal roles – Role Dealer')
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      'Choose a social deduction game, set the player count and deal secret roles. Pass one phone around for private reveals.',
    )
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://roledealer.app/play/')
  } finally {
    await page.close()
  }
})

test('Setup lists accessible seat ranges and moderator labels at 320 px', async ({ page }) => {
  await page.goto('play/')
  await expect(page).toHaveTitle('Deal roles – Role Dealer')
  const game = page.getByRole('combobox', { name: 'Game', exact: true })
  const countOptions = page.getByLabel('Player count').getByRole('option')
  const moderatorNote = page.getByText('You need one additional person to moderate. Only seated players receive a role.', { exact: true })

  await expect(game.getByRole('option')).toHaveText(gameOptions.map(({ label }) => label))
  await expect(game).toHaveValue('avalon')
  for (const { label, id, min, max } of gameOptions) {
    await expect(game.getByRole('option', { name: label, exact: true })).toHaveAttribute('value', id)
    await game.selectOption(id)
    await expect(countOptions.first()).toHaveText(min)
    await expect(countOptions.last()).toHaveText(max)
  }

  await expect(moderatorNote).toBeVisible()
  expect(await page.locator('html').evaluate((element) => element.scrollWidth)).toBe(320)
  await game.press('ArrowUp')
  await expect(game).toHaveValue('resistance')
  await game.selectOption('mafia')
  await expect(moderatorNote).toBeVisible()
  await game.selectOption('spyfall')
  await expect(game.locator('option:checked')).toHaveText('Spyfall (4–8)')
  await expect(moderatorNote).toHaveCount(0)
})

test('Setup clamps the count, keeps extra names and restores the picker offline', async ({ page, context }) => {
  await page.goto('play/')
  const game = page.getByRole('combobox', { name: 'Game', exact: true })
  const count = page.getByLabel('Player count')
  const names = page.locator('summary').filter({ hasText: 'Player names' })
  const firstName = page.getByLabel('Player 1', { exact: true })
  const ninthName = page.getByLabel('Player 9', { exact: true })
  const tenthName = page.getByLabel('Player 10', { exact: true })

  await expect(game).toHaveValue('avalon')
  await count.selectOption('10')
  await names.click()
  await firstName.fill('Robin')
  await ninthName.fill('Sam')
  await tenthName.fill('Alex')

  await game.selectOption('spyfall')
  await expect(count).toHaveValue('8')
  await expect(ninthName).toHaveCount(0)
  await expect(tenthName).toHaveCount(0)
  await game.selectOption('avalon')
  await count.selectOption('10')
  await expect(ninthName).toHaveValue('Sam')
  await expect(tenthName).toHaveValue('Alex')
  await game.selectOption('mafia')
  await count.selectOption('9')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))

  await context.setOffline(true)
  await page.reload()
  await expect(game.getByRole('option')).toHaveText(gameOptions.map(({ label }) => label))
  await expect(game).toHaveValue('mafia')
  await expect(count).toHaveValue('9')
  await names.click()
  await expect(firstName).toHaveValue('Robin')
  await expect(ninthName).toHaveValue('Sam')
  await count.selectOption('10')
  await expect(tenthName).toHaveValue('Alex')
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
