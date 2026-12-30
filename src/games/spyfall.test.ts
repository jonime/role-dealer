import { expect, it } from 'vitest'
import { deal } from '../engine/deal'
import { spyfall } from './spyfall'

it.each([4, 5, 6, 7, 8])('deals one Spy and %i players in total', (playerCount) => {
  const { seats, location } = deal(spyfall, { ...spyfall.defaultSetup, playerCount }, () => 0)
  expect(seats).toHaveLength(playerCount)
  expect(seats.filter(({ role }) => role.id === 'spy')).toHaveLength(1)
  expect(seats.filter(({ role }) => role.id === 'local')).toHaveLength(playerCount - 1)
  expect(location).toBe('place.alpaca-farm')
})

it.each([3, 9, 5.5])('rejects %s players', (playerCount) => {
  expect(() => deal(spyfall, { ...spyfall.defaultSetup, playerCount })).toThrow('Choose between 4 and 8 players.')
})

it('draws again even when two deals produce the same Spy and location', () => {
  const first = deal(spyfall, spyfall.defaultSetup, () => 0)
  const second = deal(spyfall, spyfall.defaultSetup, () => 0)
  expect(second).toEqual(first)
  expect(second.seats).not.toBe(first.seats)
})
