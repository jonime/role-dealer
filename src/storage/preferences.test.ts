import { describe, expect, it, vi } from 'vitest'
import { avalon } from '../games/avalon'
import { resistance } from '../games/resistance'
import { loadSetup, saveSetup } from './preferences'

const fallback = avalon.defaultSetup
const setup = { ...fallback, playerCount: 6, options: ['percival'], names: ['Robin'] }

function storageWith(value: string | null) {
  return { getItem: vi.fn(() => value), setItem: vi.fn() }
}

describe('RD-09 and RD-10 setup storage', () => {
  it('round-trips approved preferences and omits extra properties', () => {
    const storage = storageWith(null)
    const source = { ...setup, seats: [{ secret: true }], phase: 'reveal' }
    saveSetup(source, storage)
    const [key, value] = storage.setItem.mock.calls[0]
    expect(JSON.parse(value)).toEqual({
      version: 3, gameId: 'avalon', playerCount: 6, names: ['Robin'],
      setups: [{ gameId: 'avalon', playerCount: 6, options: ['percival'] }],
    })
    const restored = storageWith(value)
    expect(loadSetup(restored)).toEqual(setup)
    expect(restored.getItem).toHaveBeenCalledWith(key)
  })

  it('preserves legacy Avalon preferences when saving a new game', () => {
    const storage = storageWith(JSON.stringify({ version: 1, setup }))
    expect(loadSetup(storage)).toEqual(setup)
    const newSetup = { ...resistance.defaultSetup, playerCount: 8, names: ['Alex'] }
    saveSetup(newSetup, storage)
    const migrated = storageWith(storage.setItem.mock.calls[0][1])
    expect(loadSetup(migrated)).toEqual(newSetup)
    expect(loadSetup(migrated, 'avalon')).toEqual({ ...setup, playerCount: 8, names: ['Alex'] })
    saveSetup(setup, migrated)
    const restored = storageWith(migrated.setItem.mock.calls[0][1])
    expect(loadSetup(restored)).toEqual(setup)
    expect(loadSetup(restored, 'resistance')).toEqual({ ...newSetup, playerCount: 6, names: ['Robin'] })
  })

  it('migrates the active v2 roster and player count while keeping each game’s roles', () => {
    const active = { ...resistance.defaultSetup, playerCount: 8, names: ['Alex'] }
    const storage = storageWith(JSON.stringify({ version: 2, gameId: active.gameId, setups: [setup, active] }))
    expect(loadSetup(storage)).toEqual(active)
    expect(loadSetup(storage, 'avalon')).toEqual({ ...setup, playerCount: 8, names: ['Alex'] })
    expect(loadSetup(storage, 'avalon', 12).playerCount).toBe(10)
    expect(loadSetup(storage, 'resistance', 3).playerCount).toBe(5)
  })

  it.each([
    null,
    '{',
    '{}',
    JSON.stringify({ version: 0, setup }),
    JSON.stringify({ version: 1, setup: { ...setup, gameId: 'unknown' } }),
    JSON.stringify({ version: 1, setup: { ...setup, playerCount: 1 } }),
    JSON.stringify({ version: 1, setup: { ...setup, names: [1] } }),
    JSON.stringify({ version: 1, setup: { ...setup, options: {} } }),
    JSON.stringify({ version: 1, setup: { ...setup, playerCount: 5 } }),
  ])('falls back for unusable data (%s)', (value) => {
    expect(loadSetup(storageWith(value))).toEqual(fallback)
  })

  it('tolerates inaccessible storage and keeps the last valid setup', () => {
    const inaccessible = {
      getItem() { throw new Error('unavailable') },
      setItem() { throw new Error('unavailable') },
    }
    expect(loadSetup(inaccessible)).toEqual(fallback)
    expect(() => saveSetup(setup, inaccessible)).not.toThrow()
    const storage = storageWith(JSON.stringify({ version: 1, setup }))
    saveSetup({ ...setup, playerCount: 5 }, storage)
    const restored = storageWith(storage.setItem.mock.calls[0][1])
    expect(loadSetup(restored)).toEqual({ ...setup, playerCount: 5 })
    expect(loadSetup(restored, 'avalon', 6)).toEqual(setup)
  })
})
