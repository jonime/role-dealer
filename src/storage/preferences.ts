import { games } from '../games/registry'
import type { Setup } from '../games/types'

const key = 'role-dealer:preferences'
const version = 2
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

function readPreferences(storage: StorageAccess): { gameId?: string; setups: Setup[] } {
  try {
    const raw = storage.getItem(key)
    const data = raw === null ? null : JSON.parse(raw)
    if (data?.version === 1) {
      const setup = validSetup(data.setup)
      if (setup) return { gameId: setup.gameId, setups: [setup] }
    }
    if (data?.version === version && Array.isArray(data.setups)) {
      const savedSetups: unknown[] = data.setups
      return {
        gameId: typeof data.gameId === 'string' ? data.gameId : undefined,
        setups: savedSetups.map(validSetup).filter((setup) => setup !== undefined),
      }
    }
  } catch {
    // Missing or unreadable preferences can be replaced by the next valid setup.
  }
  return { setups: [] }
}

export function loadSetup(storage?: StorageAccess, gameId?: string): Setup {
  try {
    const preferences = readPreferences(storage ?? window.localStorage)
    const game = games.find(({ id }) => id === (gameId ?? preferences.gameId)) ?? games[0]
    return preferences.setups.find((setup) => setup.gameId === game.id) ?? game.defaultSetup
  } catch {
    const game = games.find(({ id }) => id === gameId) ?? games[0]
    return game.defaultSetup
  }
}

export function saveSetup(input: Setup, storage?: StorageAccess): void {
  const setup = validSetup(input)
  if (!setup) return
  try {
    const target = storage ?? window.localStorage
    const { setups } = readPreferences(target)
    target.setItem(key, JSON.stringify({
      version,
      gameId: setup.gameId,
      setups: [...setups.filter(({ gameId }) => gameId !== setup.gameId), setup],
    }))
  } catch {
    // The current setup remains available in memory.
  }
}
