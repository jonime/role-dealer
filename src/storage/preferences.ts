import { games } from '../games/registry'
import type { Setup } from '../games/types'

const key = 'role-dealer:preferences'
const version = 1
export const maxNameLength = 40
type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>

function validSetup(value: unknown): Setup | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const { gameId, playerCount, names, options } = value as Partial<Setup>
  const game = games.find(({ id }) => id === gameId)
  if (!game || typeof playerCount !== 'number'
    || !Array.isArray(names) || names.length > playerCount
    || names.some((name) => typeof name !== 'string' || name.length > maxNameLength)
    || !Array.isArray(options) || options.some((option) => typeof option !== 'string')) return undefined

  const setup = { gameId: game.id, playerCount, names, options }
  return 'roles' in game.configure(setup) ? setup : undefined
}

export function loadSetup(storage?: StorageAccess): Setup {
  try {
    const raw = (storage ?? window.localStorage).getItem(key)
    const data = raw === null ? null : JSON.parse(raw)
    if (data?.version === version) {
      const setup = validSetup(data.setup)
      if (setup) return setup
    }
  } catch {
    // The setup still works with blocked or corrupt preferences.
  }
  return games[0].defaultSetup
}

export function saveSetup(input: Setup, storage?: StorageAccess): void {
  const setup = validSetup(input)
  if (!setup) return
  try {
    (storage ?? window.localStorage).setItem(key, JSON.stringify({ version, setup }))
  } catch {
    // The current setup remains available in memory.
  }
}
