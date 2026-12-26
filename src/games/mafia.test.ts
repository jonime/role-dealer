import { expect, it } from 'vitest'
import { deal } from '../engine/deal'
import { mafia } from './mafia'

it.each([7, 8.5, 11])('rejects %s Mafia seats', (playerCount) => {
  expect(() => deal(mafia, { ...mafia.defaultSetup, playerCount }))
    .toThrow('Choose 8, 9 or 10 players.')
})

it('rejects optional roles in Mafia', () => {
  expect(() => deal(mafia, { ...mafia.defaultSetup, options: ['seer'] }))
    .toThrow('Mafia uses a fixed role setup.')
})
