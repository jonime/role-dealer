import { describe, expect, it } from 'vitest'
import type { Game, Role } from '../games/types'
import { deal } from './deal'

const good = { id: 'one', name: 'One', alignment: 'Good', description: 'Help Good.' }
const evil = { id: 'two', name: 'Two', alignment: 'Evil', description: 'Help Evil.' }
const setup = { gameId: 'test', playerCount: 3, names: ['  Alex ', '', 'Alex'], options: [] }
const game: Game = {
  id: 'test',
  name: 'Test',
  minPlayers: 3,
  maxPlayers: 3,
  defaultSetup: setup,
  options: [],
  configure: (input) => input.playerCount === 3
    ? { roles: [good, good, evil] satisfies Role[] }
    : { error: 'Invalid count' },
  knowledge: () => ({ message: '', players: [] }),
}

describe('RD-02, RD-03 and RD-11 dealing', () => {
  it('assigns the configured roles to unique numbered seats', () => {
    const seats = deal(game, setup, () => 0).seats
    expect(seats.map(({ number, name, role }) => [number, name, role.id])).toEqual([
      [1, 'Alex', 'one'],
      [2, 'Player 2', 'two'],
      [3, 'Alex', 'one'],
    ])
    expect(deal(game, setup, () => 0).seats).not.toBe(seats)
  })

  it('refuses invalid or mismatched setup', () => {
    expect(() => deal(game, { ...setup, playerCount: 2 })).toThrow('Invalid count')
    expect(() => deal(game, { ...setup, gameId: 'other' })).toThrow()
  })
})
