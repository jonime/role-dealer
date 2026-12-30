import { describe, expect, it } from 'vitest'
import { secretHitler } from './secret-hitler'
import type { Seat } from './types'

describe('Secret Hitler setup', () => {
  it.each([
    [5, 3, 1, true],
    [6, 4, 1, true],
    [7, 4, 2, false],
    [8, 5, 2, false],
    [9, 5, 3, false],
    [10, 6, 3, false],
  ])('deals the correct roles and private knowledge for %i players', (playerCount, liberals, fascists, hitlerKnows) => {
    const configuration = secretHitler.configure({ ...secretHitler.defaultSetup, playerCount })
    if ('error' in configuration) throw new Error('Expected a valid configuration')

    expect(configuration.roles).toHaveLength(playerCount)
    expect(configuration.roles.filter(({ id }) => id === 'liberal')).toHaveLength(liberals)
    expect(configuration.roles.filter(({ id }) => id === 'fascist')).toHaveLength(fascists)
    expect(configuration.roles.filter(({ id }) => id === 'hitler')).toHaveLength(1)

    // Put Hitler first, Liberals in the middle, and the other Fascists last.
    const role = (id: string) => configuration.roles.find((entry) => entry.id === id)!
    const seats: Seat[] = Array.from({ length: playerCount }, (_, index) => ({
      number: index + 1,
      name: `Guest ${index + 1}`,
      role: role(index === 0 ? 'hitler' : index <= liberals ? 'liberal' : 'fascist'),
    }))
    const [hitler, ...others] = seats
    const fascistSeats = others.slice(liberals)
    const fascistInfo = fascistSeats.map(({ number, name }) => ({ number, name, roleName: 'role.secret-hitler.fascist' }))
    const hitlerInfo = { number: hitler.number, name: hitler.name, roleName: 'role.secret-hitler.hitler' }

    expect(hitler.role.alignment).toBe('team.fascists')
    expect(secretHitler.knowledge(seats, hitler).players).toEqual(hitlerKnows ? fascistInfo : [])
    for (const liberal of others.slice(0, liberals)) {
      expect(liberal.role.alignment).toBe('team.liberals')
      expect(secretHitler.knowledge(seats, liberal).players).toEqual([])
    }
    for (const fascist of fascistSeats) {
      expect(fascist.role.alignment).toBe('team.fascists')
      expect(secretHitler.knowledge(seats, fascist).players).toEqual([
        hitlerInfo,
        ...fascistInfo.filter(({ number }) => number !== fascist.number),
      ])
    }
  })

  it('rejects invalid counts and unsupported role options', () => {
    for (const playerCount of [4, 5.5, 11]) {
      expect(secretHitler.configure({ ...secretHitler.defaultSetup, playerCount })).toHaveProperty('error')
    }
    expect(secretHitler.configure({ ...secretHitler.defaultSetup, options: ['percival'] })).toHaveProperty('error')
  })
})
