import { expect, test, type Page } from '@playwright/test'
import { deal } from '../src/engine/deal'
import { games } from '../src/games/registry'
import { translator, type Language } from '../src/i18n/translate'

async function hold(page: Page, action: string, confirmation: string) {
  await page.getByRole('button', { name: action, exact: true }).press('Enter')
  await page.getByRole('button', { name: confirmation, exact: true }).press('Enter')
}

test('detects a supported regional preference and saves only explicit choices', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'languages', { value: ['sv-SE', 'fi-FI', 'en'] })
  })
  await page.goto('./')
  await expect(page.getByRole('link', { name: 'Aloita pelaaminen' })).toBeVisible()
  await expect(page).toHaveTitle('Role Dealer – Satunnainen roolijako päättelypeleihin')
  await expect(page.getByRole('region', { name: 'Näin se toimii' }).getByText(/Piilota ja anna eteenpäin/)).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('role-dealer.language'))).toBeNull()

  await page.getByRole('link', { name: 'Tietosuoja' }).click()
  await expect(page.getByRole('heading', { name: 'Käyttötilastot' })).toBeVisible()
  await page.getByRole('combobox', { name: 'Kieli' }).selectOption('en')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { name: 'Usage analytics' })).toBeVisible()
  await page.getByRole('link', { name: 'Setup' }).click()

  await page.getByRole('combobox', { name: 'Player count' }).selectOption('6')
  await page.locator('summary').click()
  await page.getByRole('textbox', { name: 'Player 1', exact: true }).fill('Robin')
  await page.getByRole('combobox', { name: 'Suggested roles' }).selectOption('intermediate')
  await page.getByRole('combobox', { name: 'Language' }).selectOption('fi')
  await expect(page).toHaveTitle('Jaa roolit – Role Dealer')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fi')
  await expect(page.getByRole('combobox', { name: 'Pelaajamäärä' })).toHaveValue('6')
  await expect(page.getByRole('textbox', { name: 'Pelaaja 1', exact: true })).toHaveValue('Robin')
  await expect(page.getByRole('combobox', { name: 'Suositellut roolit' })).toHaveValue('intermediate')

  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }))
  await page.goto('./')
  await expect(page.getByRole('button', { name: 'Jaa roolit' })).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Pelaajamäärä' })).toHaveValue('6')
})

test('falls back to English with unsupported preferences and an invalid stored choice', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('role-dealer.language', 'en-US')
    Object.defineProperty(navigator, 'languages', { value: ['sv-SE', 'de-DE'] })
  })
  await page.goto('play/')
  await expect(page.getByRole('combobox', { name: 'Language' })).toHaveValue('en')
  expect(await page.evaluate(() => localStorage.getItem('role-dealer.language'))).toBe('en-US')
})

test('switches for the current page with storage blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError') } })
  })
  await page.goto('play/')
  await page.getByRole('combobox', { name: 'Language' }).selectOption('fi')
  await expect(page.getByRole('button', { name: 'Jaa roolit' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('combobox', { name: 'Language' })).toHaveValue('en')
})

for (const game of games) {
  test(`${game.name} reveals the same assignments and knowledge in English and Finnish`, async ({ page }) => {
    const setup = {
      ...game.defaultSetup,
      names: ['Robin', '', 'Robin'],
      options: game.id === 'avalon' ? ['percival', 'morgana'] : [],
    }
    const { seats, location } = deal(game, setup, () => 0)

    await page.addInitScript(() => {
      Object.defineProperty(crypto, 'getRandomValues', {
        configurable: true,
        value: (array: Uint32Array) => array.fill(0),
      })
    })
    await page.goto('play/')
    await page.getByRole('combobox', { name: 'Game', exact: true }).selectOption(game.id)
    if (game.id === 'avalon') await page.getByRole('combobox', { name: 'Suggested roles' }).selectOption('intermediate')
    await page.locator('summary').click()
    await page.getByRole('textbox', { name: 'Player 1', exact: true }).fill('Robin')
    await page.getByRole('textbox', { name: 'Player 3', exact: true }).fill('Robin')

    for (const language of ['en', 'fi'] satisfies Language[]) {
      const t = translator(language)
      if (language === 'fi') await page.getByRole('combobox', { name: 'Language' }).selectOption(language)
      await expect(page.locator('html')).toHaveAttribute('lang', language)
      if (game.requiresModerator) {
        await expect(page.getByText(t('moderatorNote'), { exact: true })).toBeVisible()
        await expect(page.getByRole('option', {
          name: t('gameRangeModerator', { name: game.name, min: 8, max: 10 }),
        })).toHaveCount(1)
      }
      if (game.locations) {
        await expect(page.getByRole('region', { name: t('locations') }).getByRole('listitem'))
          .toHaveText(game.locations.map((place) => t(place)))
      }

      await page.getByRole('button', { name: t('deal'), exact: true }).click()
      for (const seat of seats) {
        const card = page.locator('[data-private]')
        await expect(page.getByRole('heading', {
          name: t('passTo', { player: seat.name || t('player', { number: seat.number }) }),
        })).toBeVisible()
        await expect(page.getByRole('combobox', { name: t('language') })).toHaveCount(0)
        await expect(card).toHaveCount(0)
        await hold(page, t('holdReveal'), t('confirmReveal'))
        await expect(card.getByRole('heading')).toHaveText(t(seat.role.name))
        await expect(card.getByText(t(seat.role.description), { exact: true })).toBeVisible()
        if (seat.role.alignment) await expect(card.locator('.alignment')).toHaveText(t(seat.role.alignment))

        const info = game.knowledge(seats, seat, location)
        const message = info.message
        if (message) {
          const text = typeof message === 'string' ? t(message) : t(message.key, { place: t(message.place) })
          await expect(card.getByText(text, { exact: true })).toBeVisible()
        }
        if (location && seat.role.id === 'spy') {
          await expect(card.getByText(t(location), { exact: false })).toHaveCount(0)
        }
        const knowledge = info.players.map((player) => {
          const label = t('player', { number: player.number })
          const name = player.name ? t('numberedName', { seat: label, name: player.name }) : label
          return player.roleName ? t('playerWithRole', { player: name, role: t(player.roleName) }) : name
        })
        await expect(card.getByRole('listitem')).toHaveText(knowledge)

        if (language === 'fi' && seat.number === 1) {
          await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
          await expect(card).toHaveCount(0)
          await hold(page, t('holdReveal'), t('confirmReveal'))
          await expect(card.getByRole('heading')).toHaveText(t(seat.role.name))
        }
        expect(await page.locator('html').evaluate((element) => element.scrollWidth)).toBe(320)
        await page.getByRole('button', { name: t('hidePass'), exact: true }).click()
      }

      await expect(page.getByRole('heading', { name: t('ready') })).toBeVisible()
      if (game.handoffNote) await expect(page.getByText(t(game.handoffNote), { exact: true })).toBeVisible()
      await hold(page, t('holdReview'), t('confirmReview'))
      if (location) await expect(page.getByText(t('location', { place: t(location) }), { exact: true })).toBeVisible()
      const review = page.getByRole('list', { name: t('dealtRoles') })
      await expect(review.locator('strong')).toHaveText(seats.map(({ name, number }) => {
        const label = t('player', { number })
        return name ? t('numberedName', { seat: label, name }) : label
      }))
      await expect(review.locator('span')).toHaveText(seats.map(({ role }) => {
        if (!role.alignment) return t(role.name)
        const team = t(role.alignment)
        return game.teamOnlyRoles ? team : t('roleWithTeam', { role: t(role.name), team })
      }))
      await page.getByRole('button', { name: t('hideRoles'), exact: true }).click()
      if (language === 'en') await hold(page, t('holdSetup'), t('confirmSetup'))
      else {
        await hold(page, t('holdRedeal'), t('confirmRedeal'))
        await expect(page.getByRole('heading', { name: t('passTo', { player: 'Robin' }) })).toBeVisible()
      }
    }
  })
}

test('switches languages on cached Home, Setup and Privacy while offline', async ({ page, context }) => {
  await page.goto('play/')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await page.reload()
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  await context.setOffline(true)

  await page.goto('./')
  await page.getByRole('combobox', { name: 'Language' }).selectOption('fi')
  await page.getByRole('link', { name: 'Aloita pelaaminen' }).click()
  await expect(page.getByRole('button', { name: 'Jaa roolit' })).toBeVisible()
  const language = page.getByRole('combobox', { name: 'Kieli' })
  await language.selectOption('en')
  await expect(page.getByRole('button', { name: 'Deal roles' })).toBeVisible()
  await page.getByRole('link', { name: 'Privacy' }).click()
  await page.getByRole('combobox', { name: 'Language' }).selectOption('fi')
  await expect(page.getByRole('heading', { name: 'Tietosuoja' })).toBeVisible()
  await page.getByRole('link', { name: 'Asetukset' }).click()
  await page.getByRole('button', { name: 'Jaa roolit' }).click()
  await hold(page, 'Pidä pohjassa nähdäksesi roolin', 'Näytä rooli')
  await expect(page.locator('[data-private]')).toBeVisible()
})
