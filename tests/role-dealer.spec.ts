import { expect, test, type Page } from '@playwright/test'
import packageInfo from '../package.json' with { type: 'json' }

async function confirmReveal(page: Page) {
  await page.getByRole('button', { name: 'Hold to reveal' }).press('Enter')
  await page.getByRole('button', { name: 'Confirm reveal' }).press('Enter')
}

test('RD-06 and RD-07: accidental touch rolls off safely and a deliberate hold reveals', async ({ page, context }) => {
  await page.goto('play/')
  await page.getByRole('button', { name: 'Deal roles' }).tap()
  const reveal = page.getByRole('button', { name: 'Hold to reveal' })
  const privateCard = page.locator('[data-private]')
  await reveal.tap()
  await reveal.tap()
  await expect(privateCard).toHaveCount(0)

  const box = (await reveal.boundingBox())!
  const point = { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) }
  const touch = await context.newCDPSession(page)
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...point, x: 2 }] })
  await page.waitForTimeout(700)
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(privateCard).toHaveCount(0)

  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    Reflect.deleteProperty(document, 'hidden')
  })
  await page.waitForTimeout(700)
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(privateCard).toHaveCount(0)

  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
  await page.waitForTimeout(700)
  await expect(privateCard).toHaveCount(0)
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(privateCard).toBeVisible()
  await expect(page.getByText('Player 1 of 5', { exact: true })).toBeVisible()
  const hide = page.getByRole('button', { name: 'Hide & pass' })
  expect((await hide.boundingBox())!.y).toBeGreaterThan(box.y + box.height)
  await hide.tap()
  await expect(privateCard).toHaveCount(0)
  await expect(page.getByText('Player 2 of 5')).toBeVisible()
})

test('RD-01–RD-11: validate, reveal privately, recover from interruption and replay', async ({ page, baseURL }) => {
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto('play/')
  await expect(page.getByRole('heading', { name: 'Role Dealer' })).toBeFocused()
  await expect(page.getByText('Deal secret roles on one phone.', { exact: true })).toHaveCount(0)
  await page.keyboard.press('Tab')
  await expect(page.getByRole('combobox', { name: 'Game', exact: true })).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await page.getByRole('checkbox', { name: 'Percival' }).check()
  await expect(page.getByText('At 5 players, Percival requires Mordred or Morgana.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Deal roles' })).toBeDisabled()
  await page.getByRole('checkbox', { name: 'Morgana' }).check()
  await page.locator('summary').filter({ hasText: 'Player names' }).click()
  await page.getByRole('textbox', { name: 'Player 1', exact: true }).fill('Robin')

  await page.getByRole('button', { name: 'Deal roles' }).click()
  await expect(page.getByRole('heading', { name: 'Pass to Robin' })).toBeFocused()
  const revealedName = page.getByText('Robin', { exact: true })
  await expect(revealedName).toHaveCount(0)
  await expect(page.locator('[data-private]')).toHaveCount(0)

  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Hold to reveal' })).toBeFocused()
  await page.keyboard.down('Enter')
  await page.keyboard.down('Enter')
  await page.keyboard.up('Enter')
  await expect(page.locator('[data-private]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Confirm reveal' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-private]')).toBeVisible()
  await expect(revealedName).toBeVisible()
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    Reflect.deleteProperty(document, 'hidden')
  })
  await expect(page.getByRole('heading', { name: 'Pass to Robin' })).toBeVisible()
  await expect(page.locator('[data-private]')).toHaveCount(0)
  await expect(revealedName).toHaveCount(0)

  for (let seat = 1; seat <= 5; seat++) {
    await expect(page.getByText(`Player ${seat} of 5`)).toBeVisible()
    await confirmReveal(page)
    await expect(page.locator('[data-private]')).toBeVisible()
    await page.getByRole('button', { name: 'Hide & pass' }).click()
    await expect(page.locator('[data-private]')).toHaveCount(0)
  }

  await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
  const allRoles = page.getByRole('list', { name: 'Dealt roles' })
  const review = page.getByRole('button', { name: 'Hold to reveal all roles' })
  const newGame = page.getByRole('button', { name: 'Hold for new game' })
  await review.tap()
  await newGame.tap()
  await expect(allRoles).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
  await review.press('Enter')
  await expect(allRoles).toHaveCount(0)
  await page.getByRole('button', { name: 'Confirm reveal all roles' }).press('Enter')
  await expect(page.getByRole('heading', { name: 'All roles' })).toBeFocused()
  await expect(allRoles.getByRole('listitem')).toHaveCount(5)
  await expect(allRoles.getByRole('listitem').first()).toContainText('Robin')
  await expect(allRoles.getByText('Merlin · Good', { exact: true })).toBeVisible()
  await expect(allRoles.getByText('Assassin · Evil', { exact: true })).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
  await expect(allRoles).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeFocused()
  await newGame.press('Enter')
  await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
  await page.getByRole('button', { name: 'Confirm new game' }).press('Enter')
  await expect(page.getByText('Player 1 of 5')).toBeVisible()
  await confirmReveal(page)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Role Dealer' })).toBeVisible()
  await expect(page.locator('[data-private]')).toHaveCount(0)
  await expect(page.getByRole('checkbox', { name: 'Percival' })).toBeChecked()
  await page.locator('summary').filter({ hasText: 'Player names' }).click()
  await expect(page.getByRole('textbox', { name: 'Player 1', exact: true })).toHaveValue('Robin')
  expect(requests.every((url) => url.startsWith(baseURL!) && !url.includes('Robin'))).toBe(true)
})

test('the private reveal uses names and numbers only where needed', async ({ page }) => {
  // 419 selects the last index in each shuffle step for seven players.
  await page.addInitScript(() => {
    const random = crypto.getRandomValues.bind(crypto)
    crypto.getRandomValues = (values) => {
      if (values instanceof Uint32Array && values.length === 1) {
        values[0] = 419
        return values
      }
      return random(values)
    }
  })
  await page.goto('play/')
  await page.getByLabel('Player count').selectOption('7')
  await page.locator('summary').filter({ hasText: 'Player names' }).click()
  for (const [seat, name] of [[1, 'Ohto'], [2, 'Pate'], [5, 'Pete'], [6, 'Pate']] as const) {
    await page.getByRole('textbox', { name: `Player ${seat}`, exact: true }).fill(name)
  }
  await page.getByRole('button', { name: 'Deal roles' }).tap()
  await confirmReveal(page)
  const roleCard = page.locator('[data-private]')
  await expect(roleCard.getByRole('heading', { name: 'Merlin' })).toBeVisible()
  const reminder = page.getByText('Guide Good to successful quests without letting the Assassin figure out who you are.', { exact: true })
  await expect(reminder).toBeVisible()
  await expect(page.getByText('Ohto', { exact: true })).toBeVisible()
  await expect(page.getByText('Player 1 of 7', { exact: false })).toHaveCount(0)
  await expect(roleCard.getByRole('listitem')).toHaveText(['Pete', 'Player 6 · Pate', 'Player 7'])
  await page.getByRole('button', { name: 'Hide & pass' }).tap()
  await expect(reminder).toHaveCount(0)
  await confirmReveal(page)
  await expect(page.getByText('Player 2 of 7 · Pate', { exact: true })).toBeVisible()
})

test('suggested roles respect player count and remain editable', async ({ page }) => {
  await page.goto('play/')
  const count = page.getByLabel('Player count')
  const suggestions = page.getByLabel('Suggested roles')
  const deal = page.getByRole('button', { name: 'Deal roles' })
  const expectedRoles: Record<string, string[]> = {
    Beginner: [],
    Intermediate: ['Percival', 'Morgana'],
    Advanced: ['Percival', 'Morgana', 'Mordred'],
    Expert: ['Percival', 'Morgana', 'Mordred', 'Oberon'],
  }
  expect(await suggestions.inputValue()).toBe('beginner')
  await page.locator('summary').filter({ hasText: 'Player names' }).click()
  await page.getByLabel('Player 1', { exact: true }).fill('Robin')

  for (let players = 5; players <= 10; players++) {
    await count.selectOption(String(players))
    const available = ['Custom', 'Beginner', 'Intermediate']
    if (players >= 7) available.push('Advanced')
    if (players === 10) available.push('Expert')
    await expect(suggestions.locator('option')).toHaveText(available)
    for (const label of available.slice(1)) {
      await suggestions.selectOption({ label })
      await expect(deal).toBeEnabled()
      for (const role of ['Percival', 'Morgana', 'Mordred', 'Oberon']) {
        await expect(page.getByRole('checkbox', { name: role })).toHaveJSProperty('checked', expectedRoles[label].includes(role))
      }
    }
  }

  await count.selectOption('5')
  await expect(suggestions).toHaveValue('')
  await expect(page.getByText('Only 2 Evil roles fit with 5 players.')).toBeVisible()
  await expect(deal).toBeDisabled()
  await suggestions.selectOption('intermediate')
  await expect(page.getByLabel('Player 1', { exact: true })).toHaveValue('Robin')
  await page.getByRole('checkbox', { name: 'Percival' }).uncheck()
  await expect(suggestions).toHaveValue('')
  await expect(deal).toBeEnabled()
  await expect(page.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/jonime/role-dealer')
  await deal.click()
  await expect(page.getByRole('link', { name: 'GitHub' })).toHaveCount(0)
})

test('role checkboxes stay in place as preset help text changes', async ({ page }) => {
  await page.goto('play/')
  await page.getByLabel('Player count').selectOption('10')
  const suggestions = page.getByLabel('Suggested roles')
  const percival = page.getByRole('checkbox', { name: 'Percival' })
  const checkboxOffset = () => percival.evaluate((checkbox) => {
    const fieldset = checkbox.closest('fieldset')!
    return checkbox.getBoundingClientRect().top - fieldset.getBoundingClientRect().top
  })

  await expect(suggestions).toHaveValue('beginner')
  const initialOffset = await checkboxOffset()
  await suggestions.selectOption('expert')
  await expect(page.locator('#preset-description')).toBeVisible()
  expect(await checkboxOffset()).toBe(initialOffset)
  await percival.uncheck()
  await expect(suggestions).toHaveValue('')
  await expect(page.locator('#preset-description')).toHaveCount(0)
  expect(await checkboxOffset()).toBe(initialOffset)
})

test('shares the roster and player count across games and deals The Resistance offline', async ({ page, context }) => {
  await page.goto('play/')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await page.reload()
  const game = page.getByRole('combobox', { name: 'Game', exact: true })
  const count = page.getByLabel('Player count')
  const names = page.locator('summary').filter({ hasText: 'Player names' })
  const firstName = page.getByLabel('Player 1', { exact: true })
  const seventhName = page.getByLabel('Player 7', { exact: true })
  await count.selectOption('7')
  await page.getByLabel('Suggested roles').selectOption('advanced')
  await names.click()
  await firstName.fill('Robin')
  await seventhName.fill('Sam')

  await context.setOffline(true)
  await game.selectOption('resistance')
  await expect(game).toHaveValue('resistance')
  await expect(page.getByText('Optional roles', { exact: true })).toHaveCount(0)
  await expect(count).toHaveValue('7')
  await expect(firstName).toHaveValue('Robin')
  await expect(seventhName).toHaveValue('Sam')
  await count.selectOption('6')
  await firstName.fill('Alex')
  await game.selectOption('avalon')
  await expect(count).toHaveValue('6')
  await expect(firstName).toHaveValue('Alex')
  await expect(page.getByRole('button', { name: 'Deal roles' })).toBeDisabled()
  await count.selectOption('7')
  await expect(seventhName).toHaveValue('Sam')
  await expect(page.getByLabel('Suggested roles')).toHaveValue('advanced')
  await game.selectOption('resistance')
  await expect(count).toHaveValue('7')
  await count.selectOption('6')
  await page.reload()
  await expect(game).toHaveValue('resistance')
  await expect(count).toHaveValue('6')
  await names.click()
  await expect(firstName).toHaveValue('Alex')
  await count.selectOption('7')
  await expect(seventhName).toHaveValue('Sam')
  await count.selectOption('6')

  await page.getByRole('button', { name: 'Deal roles' }).tap()
  await expect(game).toHaveCount(0)
  const roles: string[] = []
  for (let seat = 1; seat <= 6; seat++) {
    await expect(page.getByText(`Player ${seat} of 6`, { exact: true })).toBeVisible()
    await confirmReveal(page)
    roles.push(await page.locator('[data-private]').getByRole('heading').innerText())
    await page.getByRole('button', { name: 'Hide & pass' }).tap()
  }
  expect(roles.sort()).toEqual([...Array(4).fill('Resistance member'), ...Array(2).fill('Spy')])
  await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
  await page.getByRole('button', { name: 'Hold to reveal all roles' }).press('Enter')
  await page.getByRole('button', { name: 'Confirm reveal all roles' }).press('Enter')
  const allRoles = page.getByRole('list', { name: 'Dealt roles' })
  await expect(allRoles.getByRole('listitem')).toHaveCount(6)
  await expect(allRoles.getByText('Resistance', { exact: true })).toHaveCount(4)
  await expect(allRoles.getByText('Spies', { exact: true })).toHaveCount(2)
})

for (const playerCount of [5, 7]) {
  test(`Secret Hitler reveals only permitted roles in an offline ${playerCount}-player deal`, async ({ page, context }) => {
    // 419 leaves the configured order intact for both five and seven players.
    await page.addInitScript(() => {
      const random = crypto.getRandomValues.bind(crypto)
      crypto.getRandomValues = (values) => {
        if (values instanceof Uint32Array && values.length === 1) {
          values[0] = 419
          return values
        }
        return random(values)
      }
    })
    await page.goto('play/')
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
    await page.reload()
    await context.setOffline(true)
    const game = page.getByRole('combobox', { name: 'Game', exact: true })
    await game.selectOption('secret-hitler')
    await page.getByLabel('Player count').selectOption(String(playerCount))
    await page.locator('summary').filter({ hasText: 'Player names' }).click()
    await page.getByLabel(`Player ${playerCount}`, { exact: true }).fill('Robin')
    await page.reload()
    await expect(game).toHaveValue('secret-hitler')
    await expect(page.getByLabel('Player count')).toHaveValue(String(playerCount))
    await expect(page.getByText('Optional roles', { exact: true })).toHaveCount(0)
    await page.getByRole('button', { name: 'Deal roles' }).tap()

    const expected = playerCount === 5
      ? [
          ['Liberal'], ['Liberal'], ['Liberal'],
          ['Fascist', 'Robin · Hitler'],
          ['Hitler', 'Player 4 · Fascist'],
        ]
      : [
          ['Liberal'], ['Liberal'], ['Liberal'], ['Liberal'],
          ['Fascist', 'Player 6 · Fascist', 'Robin · Hitler'],
          ['Fascist', 'Player 5 · Fascist', 'Robin · Hitler'],
          ['Hitler'],
        ]
    const card = page.locator('[data-private]')
    for (const [role, ...knownPlayers] of expected) {
      await expect(card).toHaveCount(0)
      await confirmReveal(page)
      await expect(card.getByRole('heading', { name: role, exact: true })).toBeVisible()
      await expect(card.getByText(role === 'Liberal' ? 'Liberal Party' : 'Fascist Party', { exact: true })).toBeVisible()
      if (knownPlayers.length) {
        await expect(card.getByRole('listitem')).toHaveText(knownPlayers)
      } else {
        await expect(card.getByRole('listitem')).toHaveCount(0)
      }
      await page.getByRole('button', { name: 'Hide & pass' }).tap()
    }

    await expect(card).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
    await page.getByRole('button', { name: 'Hold to reveal all roles' }).press('Enter')
    await page.getByRole('button', { name: 'Confirm reveal all roles' }).press('Enter')
    const allRoles = page.getByRole('list', { name: 'Dealt roles' })
    await expect(allRoles.getByRole('listitem')).toHaveCount(playerCount)
    await expect(allRoles.getByText('Hitler · Fascist Party', { exact: true })).toHaveCount(1)
  })
}

test('Werewolf completes an offline private handoff and resets the deal', async ({ page, context }) => {
  await page.goto('play/')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await page.reload()
  await context.setOffline(true)
  await page.reload()

  const game = page.getByRole('combobox', { name: 'Game', exact: true })
  const count = page.getByLabel('Player count')
  const presets = page.getByLabel('Suggested roles')
  const composition = page.getByRole('region', { name: 'Role composition' })
  await count.selectOption('9')
  await presets.selectOption('advanced')
  await page.locator('summary').filter({ hasText: 'Player names' }).click()
  await page.getByRole('textbox', { name: 'Player 1', exact: true }).fill('Robin')

  await game.selectOption('werewolf')
  await expect(page.getByText('You need one additional person to moderate.', { exact: false })).toBeVisible()
  await expect(count.getByRole('option')).toHaveText(['8', '9', '10'])
  await expect(page.getByText('Optional roles', { exact: true })).toHaveCount(0)
  for (const players of [8, 10, 9]) {
    await count.selectOption(String(players))
    await expect(composition).toContainText('2 × Werewolf')
    await expect(composition).toContainText(`Seer, ${players - 3} × Villager`)
  }
  await game.selectOption('avalon')
  await expect(presets).toHaveValue('advanced')
  await game.selectOption('werewolf')
  await expect(count).toHaveValue('9')
  await expect(page.getByRole('textbox', { name: 'Player 1', exact: true })).toHaveValue('Robin')
  await page.getByRole('button', { name: 'Deal roles' }).tap()
  await expect(page.getByRole('heading', { name: 'Pass to Robin' })).toBeVisible()

  const card = page.locator('[data-private]')
  const revealedRoles: string[] = []
  for (let seat = 1; seat <= 9; seat++) {
    const progress = page.getByText(`Player ${seat} of 9`, { exact: true })
    await expect(progress).toBeVisible()
    await expect(card).toHaveCount(0)
    await confirmReveal(page)
    if (seat === 1) {
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { value: true, configurable: true })
        document.dispatchEvent(new Event('visibilitychange'))
        Reflect.deleteProperty(document, 'hidden')
      })
      await expect(card).toHaveCount(0)
      await expect(progress).toBeVisible()
      await confirmReveal(page)
    }
    const role = await card.getByRole('heading').innerText()
    revealedRoles.push(role)
    await expect(card.getByText(role === 'Werewolf' ? 'Wolf team' : 'Village team', { exact: true })).toBeVisible()
    await expect(card.getByRole('listitem')).toHaveCount(0)
    await page.getByRole('button', { name: 'Hide & pass' }).tap()
    await expect(card).toHaveCount(0)
  }
  expect(revealedRoles.sort()).toEqual(['Seer', ...Array(6).fill('Villager'), 'Werewolf', 'Werewolf'])
  await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
  await expect(page.getByText('The moderator runs the first night', { exact: false })).toBeVisible()
  const allRoles = page.getByRole('list', { name: 'Dealt roles' })
  await expect(allRoles).toHaveCount(0)
  await page.getByRole('button', { name: 'Hold to reveal all roles' }).press('Enter')
  await page.getByRole('button', { name: 'Confirm reveal all roles' }).press('Enter')
  await expect(allRoles.getByRole('listitem')).toHaveCount(9)
  await expect(allRoles.getByText('Werewolf · Wolf team', { exact: true })).toHaveCount(2)
  await page.getByRole('button', { name: 'Hide roles' }).tap()
  await page.getByRole('button', { name: 'Hold for new game' }).press('Enter')
  await page.getByRole('button', { name: 'Confirm new game' }).press('Enter')
  await expect(page.getByText('Player 1 of 9', { exact: true })).toBeVisible()
  await confirmReveal(page)
  await page.reload()
  await expect(card).toHaveCount(0)
  await expect(allRoles).toHaveCount(0)
  await expect(game).toHaveValue('werewolf')
  await expect(count).toHaveValue('9')
})

test('Mafia deals only to seated players and keeps assignments private offline', async ({ page, context }) => {
  await page.addInitScript(() => {
    // Move the second Mafia card to seat 8 and leave the other cards in order.
    const draws = [1, 6, 5, 4, 3, 2, 1]
    const random = crypto.getRandomValues.bind(crypto)
    crypto.getRandomValues = (values) => {
      if (values instanceof Uint32Array && values.length === 1 && draws.length > 0) {
        values[0] = draws.shift()!
        return values
      }
      return random(values)
    }
  })
  await page.goto('play/')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await page.reload()
  await context.setOffline(true)
  await page.reload()

  const game = page.getByRole('combobox', { name: 'Game', exact: true })
  const count = page.getByLabel('Player count')
  const composition = page.getByRole('region', { name: 'Role composition' })
  await game.selectOption('mafia')
  await expect(count).toHaveValue('8')
  await expect(count.getByRole('option')).toHaveText(['8', '9', '10'])
  await expect(page.getByText('You need one additional person to moderate.', { exact: false })).toBeVisible()
  for (const seats of [8, 9, 10]) {
    await count.selectOption(String(seats))
    await expect(composition).toContainText('2 × Mafia')
    await expect(composition).toContainText(`Detective, Doctor, ${seats - 4} × Citizen`)
  }
  await count.selectOption('8')
  await page.getByRole('button', { name: 'Deal roles' }).tap()

  const card = page.locator('[data-private]')
  const roles = ['Mafia', 'Citizen', 'Detective', 'Doctor', 'Citizen', 'Citizen', 'Citizen', 'Mafia'] as const
  const reminders = {
    Mafia: 'Choose a Town player to target each night and blend in during the day.',
    Citizen: 'Use daytime discussion and voting to find and eliminate the Mafia.',
    Detective: 'Each night, ask the moderator whether one other player is Mafia.',
    Doctor: 'Each night, choose one other player to protect from the Mafia.',
  }
  for (const [index, role] of roles.entries()) {
    const progress = page.getByText(`Player ${index + 1} of 8`, { exact: true })
    await expect(progress).toBeVisible()
    await expect(card).toHaveCount(0)
    await confirmReveal(page)
    if (role === 'Detective') {
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { value: true, configurable: true })
        document.dispatchEvent(new Event('visibilitychange'))
        Reflect.deleteProperty(document, 'hidden')
      })
      await expect(card).toHaveCount(0)
      await expect(progress).toBeVisible()
      await confirmReveal(page)
    }
    const team = role === 'Mafia' ? 'Mafia team' : 'Town'
    await expect(card.locator(':scope > *')).toHaveText([team, role, reminders[role]])
    await expect(card.getByRole('heading', { name: role, exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Hide & pass' }).tap()
  }

  await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
  await expect(page.getByText('Put the phone aside.', { exact: false })).toBeVisible()
  const allRoles = page.getByRole('list', { name: 'Dealt roles' })
  await expect(card).toHaveCount(0)
  await expect(allRoles).toHaveCount(0)
  await page.getByRole('button', { name: 'Hold to reveal all roles' }).press('Enter')
  await expect(allRoles).toHaveCount(0)
  await page.getByRole('button', { name: 'Confirm reveal all roles' }).press('Enter')
  const rows = allRoles.getByRole('listitem')
  await expect(rows).toHaveCount(8)
  await expect(rows.locator('strong')).toHaveText(roles.map((_, index) => `Player ${index + 1}`))
  await expect(rows.locator('span')).toHaveText(roles.map((role) =>
    `${role} · ${role === 'Mafia' ? 'Mafia team' : 'Town'}`,
  ))
  await page.reload()
  await expect(game).toHaveValue('mafia')
  await expect(count).toHaveValue('8')
  await expect(card).toHaveCount(0)
  await expect(allRoles).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Deal roles' })).toBeVisible()
})

for (const [gameId, seats] of [['mafia', 10], ['werewolf', 8], ['werewolf', 10]] as const) {
  test(`${gameId} has ${seats} handoffs and review entries with an additional moderator offline`, async ({ page, context }) => {
    await page.goto('play/')
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
    await page.reload()
    await context.setOffline(true)
    await page.reload()

    await page.getByRole('combobox', { name: 'Game', exact: true }).selectOption(gameId)
    const count = page.getByLabel('Player count')
    await expect(count.getByRole('option')).toHaveText(['8', '9', '10'])
    await count.selectOption(String(seats))
    await page.getByRole('button', { name: 'Deal roles' }).tap()
    for (let seat = 1; seat <= seats; seat++) {
      await expect(page.getByText(`Player ${seat} of ${seats}`, { exact: true })).toBeVisible()
      await confirmReveal(page)
      await page.getByRole('button', { name: 'Hide & pass' }).tap()
    }

    await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
    await page.getByRole('button', { name: 'Hold to reveal all roles' }).press('Enter')
    await page.getByRole('button', { name: 'Confirm reveal all roles' }).press('Enter')
    const review = page.getByRole('list', { name: 'Dealt roles' })
    await expect(review.getByRole('listitem')).toHaveCount(seats)
    await expect(review.locator('strong')).toHaveText(Array.from({ length: seats }, (_, index) => `Player ${index + 1}`))
  })
}

test('RD-12–RD-15: production manifest and a new 10-player deal work offline', async ({ page, context, baseURL }) => {
  const requested: string[] = []
  context.on('request', (request) => requested.push(request.url()))
  await page.goto('play/')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await page.reload()
  expect(await page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toBe(new URL('sw.js', baseURL).href)
  const manifestURL = await page.locator('link[rel="manifest"]').getAttribute('href')
  const manifestResponse = await page.request.get(new URL(manifestURL!, baseURL).href)
  const manifest = await manifestResponse.json()
  expect(manifest).toMatchObject({ id: './', name: 'Role Dealer', start_url: './play/', scope: './', display: 'standalone' })
  for (const icon of manifest.icons) {
    expect((await page.request.get(new URL(icon.src, baseURL).href)).ok()).toBe(true)
  }

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText(`v${packageInfo.version}`, { exact: true })).toBeVisible()
  await page.getByLabel('Player count').selectOption('10')
  await page.getByLabel('Suggested roles').selectOption('expert')
  await page.reload()
  await expect(page.getByLabel('Suggested roles')).toHaveValue('expert')
  await page.getByRole('button', { name: 'Deal roles' }).click()
  for (let seat = 1; seat <= 10; seat++) {
    await expect(page.getByText(`Player ${seat} of 10`)).toBeVisible()
    await confirmReveal(page)
    await page.getByRole('button', { name: 'Hide & pass' }).click()
  }
  await expect(page.getByRole('heading', { name: 'Ready to play' })).toBeVisible()
  await page.getByRole('button', { name: 'Hold to reveal all roles' }).press('Enter')
  await page.getByRole('button', { name: 'Confirm reveal all roles' }).press('Enter')
  await expect(page.getByRole('list', { name: 'Dealt roles' }).getByRole('listitem')).toHaveCount(10)
  await page.getByRole('button', { name: 'Hide roles' }).click()
  await expect(page.getByRole('list', { name: 'Dealt roles' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Hold to change setup' }).press('Enter')
  await page.getByRole('button', { name: 'Confirm change setup' }).press('Enter')
  await expect(page.getByLabel('Player count')).toHaveValue('10')
  expect(requested.every((url) => url.startsWith(baseURL!))).toBe(true)
})
