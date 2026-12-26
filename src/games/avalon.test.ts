import { describe, expect, it } from 'vitest'
import { deal } from '../engine/deal'
import { avalon } from './avalon'

function setup(playerCount: number, options: string[] = []) {
  return { ...avalon.defaultSetup, playerCount, options }
}

describe('Avalon composition and dealing (RD-01–RD-05)', () => {
  it.each([[5, 3, 2], [6, 4, 2], [7, 4, 3], [8, 5, 3], [9, 6, 3], [10, 6, 4]])(
    '%i players have %i Good and %i Evil',
    (count, good, evil) => {
      const seats = deal(avalon, setup(count), () => 0).seats
      expect(seats.map(({ number }) => number)).toEqual(Array.from({ length: count }, (_, i) => i + 1))
      expect(seats.filter(({ role }) => role.alignment === 'Good')).toHaveLength(good)
      expect(seats.filter(({ role }) => role.alignment === 'Evil')).toHaveLength(evil)
      expect(seats.filter(({ role }) => role.id === 'merlin')).toHaveLength(1)
      expect(seats.filter(({ role }) => role.id === 'assassin')).toHaveLength(1)
    },
  )

  it.each([4, 11, 5.5, NaN])('rejects invalid counts (%s)', (count) => {
    expect(avalon.configure(setup(count))).toEqual({ error: expect.stringMatching(/5 and 10/) })
  })

  it('rejects unknown, repeated and over-capacity options', () => {
    expect(avalon.configure(setup(10, ['unknown']))).toHaveProperty('error')
    expect(avalon.configure(setup(10, ['mordred', 'mordred']))).toHaveProperty('error')
    expect(avalon.configure(setup(6, ['mordred', 'oberon']))).toEqual({ error: expect.stringMatching(/Evil/) })
  })

  it('requires Mordred or Morgana with five-player Percival', () => {
    for (const options of [['percival'], ['percival', 'oberon']]) {
      expect(avalon.configure(setup(5, options))).toEqual({ error: expect.stringMatching(/Percival/) })
    }
    for (const role of ['mordred', 'morgana']) {
      expect(avalon.configure(setup(5, ['percival', role]))).toHaveProperty('roles')
    }
    expect(avalon.configure(setup(6, ['percival']))).toHaveProperty('roles')
  })
})

describe('Avalon private knowledge (RD-05)', () => {
  // Identity shuffle for fixed seat fixtures. All four Evil seats are special here.
  const allOptions = () => deal(avalon, setup(10, ['percival', 'mordred', 'morgana', 'oberon']), () => 2519).seats
  const base = () => deal(avalon, setup(6, ['percival']), () => 59).seats

  it.each([
    ['merlin', ['assassin', 'morgana', 'oberon']],
    ['percival', ['merlin', 'morgana']],
    ['mordred', ['assassin', 'morgana']],
    ['morgana', ['assassin', 'mordred']],
    ['assassin', ['morgana', 'mordred']],
    ['oberon', []],
    ['servant', []],
  ])('%s sees only eligible seats with no role metadata', (viewer, visible) => {
    const seats = allOptions()
    const player = seats.find(({ role }) => role.id === viewer)!
    const result = avalon.knowledge(seats, player)
    expect(result.players).toEqual(seats.filter(({ role }) => visible.includes(role.id))
      .map(({ number, name }) => ({ number, name })))
  })

  it('shows Merlin alone to Percival and mutual Evil knowledge in a base deck', () => {
    const seats = base()
    const byRole = (id: string) => seats.find(({ role }) => role.id === id)!
    expect(avalon.knowledge(seats, byRole('percival'))).toEqual({
      message: 'This player is Merlin.',
      players: [{ name: byRole('merlin').name, number: byRole('merlin').number }],
    })
    expect(avalon.knowledge(seats, byRole('minion')).players).toEqual([
      { name: byRole('assassin').name, number: byRole('assassin').number },
    ])
    expect(avalon.knowledge(seats, byRole('merlin')).players).toHaveLength(2)
  })

  it('orders Percival’s ambiguous candidates by seat, regardless of their roles', () => {
    const seats = [...allOptions()].reverse()
    const player = seats.find(({ role }) => role.id === 'percival')!
    const candidates = avalon.knowledge(seats, player)
    expect(candidates.message).toMatch(/one is merlin.*other is morgana/i)
    expect(candidates.players.map(({ number }) => number)).toEqual(
      seats.filter(({ role }) => ['merlin', 'morgana'].includes(role.id))
        .map(({ number }) => number).sort((a, b) => a - b),
    )
  })
})
