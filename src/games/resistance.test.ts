import { describe, expect, it } from 'vitest'
import { deal } from '../engine/deal'
import { resistance } from './resistance'

describe('The Resistance', () => {
  it.each([[5, 2], [6, 2], [7, 3], [8, 3], [9, 3], [10, 4]])(
    'deals the correct teams and private information for %i players',
    (playerCount, spyCount) => {
      const setup = { ...resistance.defaultSetup, playerCount, names: ['Robin'] }
      const seats = deal(resistance, setup, () => 0).seats
      const spies = seats.filter(({ role }) => role.id === 'spy')
      const members = seats.filter(({ role }) => role.id === 'member')
      expect(spies).toHaveLength(spyCount)
      expect(members).toHaveLength(playerCount - spyCount)
      for (const seat of members) {
        expect(resistance.knowledge(seats, seat).players).toEqual([])
      }
      for (const seat of spies) {
        expect(resistance.knowledge(seats, seat).players).toEqual(
          spies.filter(({ number }) => number !== seat.number).map(({ number, name }) => ({ number, name })),
        )
      }
    },
  )

  it('rejects invalid counts and unsupported roles', () => {
    for (const playerCount of [4, 5.5, 11]) {
      expect(resistance.configure({ ...resistance.defaultSetup, playerCount })).toHaveProperty('error')
    }
    expect(resistance.configure({ ...resistance.defaultSetup, options: ['percival'] })).toHaveProperty('error')
  })
})
