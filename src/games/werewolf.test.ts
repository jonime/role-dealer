import { describe, expect, it } from 'vitest'
import { deal } from '../engine/deal'
import { werewolf } from './werewolf'

describe('Werewolf setup', () => {
  it.each([
    [8, 5],
    [9, 6],
    [10, 7],
  ])('deals one role per seat and no other identities for %i players', (playerCount, villagers) => {
    const names = Array.from({ length: playerCount }, (_, index) => `Guest ${index + 1}`)
    const seats = deal(werewolf, { ...werewolf.defaultSetup, playerCount, names }, () => 0).seats

    expect(seats.map(({ number }) => number)).toEqual(names.map((_, index) => index + 1))
    expect(seats.map(({ name }) => name)).toEqual(names)
    const wolf = { id: 'werewolf', name: 'role.werewolf.werewolf', alignment: 'team.wolves' }
    const villager = { id: 'villager', name: 'role.werewolf.villager', alignment: 'team.village' }
    expect(seats.map(({ role: { id, name, alignment } }) => ({ id, name, alignment }))
      .sort((a, b) => a.id.localeCompare(b.id))).toEqual([
      { id: 'seer', name: 'role.werewolf.seer', alignment: 'team.village' },
      ...Array(villagers).fill(villager),
      wolf,
      wolf,
    ])
    for (const seat of seats) {
      expect(werewolf.knowledge(seats, seat)).toEqual({
        message: 'noIdentities',
        players: [],
      })
    }
  })

  it.each([7, 8.5, 11, NaN, Infinity])('rejects player count %s', (playerCount) => {
    expect(() => deal(werewolf, { ...werewolf.defaultSetup, playerCount }, () => 0))
      .toThrow('Choose 8, 9 or 10 players.')
  })

  it.each(['seer', 'percival'])('rejects %s as a role option', (option) => {
    expect(() => deal(werewolf, { ...werewolf.defaultSetup, options: [option] }, () => 0))
      .toThrow('Werewolf uses a fixed role setup.')
  })
})
