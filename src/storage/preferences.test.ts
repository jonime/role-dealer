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
    expect(JSON.parse(value)).toEqual({ version: 2, gameId: 'avalon', setups: [setup] })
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
    expect(loadSetup(migrated, 'avalon')).toEqual(setup)
    saveSetup(setup, migrated)
    const restored = storageWith(migrated.setItem.mock.calls[0][1])
    expect(loadSetup(restored)).toEqual(setup)
    expect(loadSetup(restored, 'resistance')).toEqual(newSetup)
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
    const storage = storageWith(null)
    saveSetup({ ...setup, playerCount: 5 }, storage)
    expect(storage.setItem).not.toHaveBeenCalled()
  })
})
