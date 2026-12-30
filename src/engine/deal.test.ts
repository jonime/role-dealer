import { describe, expect, it } from 'vitest'
import type { Game, Role } from '../games/types'
import { deal } from './deal'

const good: Role = { id: 'one', name: 'role.avalon.merlin', alignment: 'team.good', description: 'role.avalon.merlin.description' }
const evil: Role = { id: 'two', name: 'role.avalon.assassin', alignment: 'team.evil', description: 'role.avalon.assassin.description' }
const setup = { gameId: 'test', playerCount: 3, names: ['  Alex ', '', 'Alex'], options: [] }
const game: Game = {
  id: 'test',
  name: 'Test',
  minPlayers: 3,
  maxPlayers: 3,
  defaultSetup: setup,
  options: [],
  configure: (input) => input.playerCount === 3
    ? { roles: [good, good, evil] }
    : { error: 'count5to10' },
  knowledge: () => ({ players: [] }),
}

describe('RD-02, RD-03 and RD-11 dealing', () => {
  it('assigns the configured roles to unique numbered seats', () => {
    const seats = deal(game, setup, () => 0).seats
    expect(seats.map(({ number, name, role }) => [number, name, role.id])).toEqual([
      [1, 'Alex', 'one'],
      [2, '', 'two'],
      [3, 'Alex', 'one'],
    ])
    expect(deal(game, setup, () => 0).seats).not.toBe(seats)
  })

  it('refuses invalid or mismatched setup', () => {
    expect(() => deal(game, { ...setup, playerCount: 2 })).toThrow('Choose between 5 and 10 players.')
    expect(() => deal(game, { ...setup, gameId: 'other' })).toThrow()
  })
})
