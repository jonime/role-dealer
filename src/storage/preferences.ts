import { defaultGame, games } from '../games/registry'
import type { Setup } from '../games/types'

const key = 'role-dealer:preferences'
const version = 3
export const maxNameLength = 40
const maxPlayers = Math.max(...games.map((game) => game.maxPlayers))
type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>
type GameSetup = Omit<Setup, 'names'>
type Preferences = { gameId?: string; playerCount?: number; names: string[]; setups: GameSetup[] }

function validNames(value: unknown, limit = maxPlayers): value is string[] {
  return Array.isArray(value) && value.length <= limit
    && value.every((name) => typeof name === 'string' && name.length <= maxNameLength)
}

function validSetup(value: unknown): GameSetup | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const { gameId, playerCount, options } = value as Partial<GameSetup>
  const game = games.find(({ id }) => id === gameId)
  if (!game || typeof playerCount !== 'number'
    || !Array.isArray(options) || options.some((option) => typeof option !== 'string')) return undefined

  const setup = { gameId: game.id, playerCount, options }
  return 'roles' in game.configure({ ...setup, names: [] }) ? setup : undefined
}

function readLegacySetup(value: unknown): Setup | undefined {
  const setup = validSetup(value)
  if (!setup) return undefined
  const { names } = value as Partial<Setup>
  return validNames(names, setup.playerCount) ? { ...setup, names } : undefined
}

function readPreferences(storage: StorageAccess): Preferences {
  try {
    const raw = storage.getItem(key)
    const data = raw === null ? null : JSON.parse(raw)
    if (data?.version === 1) {
      const setup = readLegacySetup(data.setup)
      if (setup) {
        const { names, ...settings } = setup
        return { gameId: setup.gameId, playerCount: setup.playerCount, names, setups: [settings] }
      }
    }
    if (data?.version === 2 && Array.isArray(data.setups)) {
      const savedSetups: unknown[] = data.setups
      const legacy = savedSetups.map(readLegacySetup).filter((setup) => setup !== undefined)
      const active = legacy.find(({ gameId }) => gameId === data.gameId)
      const roster = active?.names.some((name) => name.trim())
        ? active
        : legacy.filter(({ names }) => names.some((name) => name.trim())).at(-1)
      return {
        gameId: active?.gameId,
        playerCount: active?.playerCount,
        names: roster?.names ?? [],
        setups: legacy.map(({ gameId, playerCount, options }) => ({ gameId, playerCount, options })),
      }
    }
    if (data?.version === version && Array.isArray(data.setups)) {
      const savedSetups: unknown[] = data.setups
      return {
        gameId: typeof data.gameId === 'string' ? data.gameId : undefined,
        playerCount: Number.isInteger(data.playerCount) ? data.playerCount : undefined,
        names: validNames(data.names) ? data.names : [],
        setups: savedSetups.map(validSetup).filter((setup) => setup !== undefined),
      }
    }
  } catch {
    // Missing or unreadable preferences can be replaced by the next valid setup.
  }
  return { names: [], setups: [] }
}

export function loadSetup(storage?: StorageAccess, gameId?: string, playerCount?: number): Setup {
  let preferences: Preferences = { names: [], setups: [] }
  try {
    preferences = readPreferences(storage ?? window.localStorage)
  } catch {
    // Access to localStorage itself can be blocked.
  }
  const game = games.find(({ id }) => id === (gameId ?? preferences.gameId)) ?? defaultGame
  const setup = preferences.setups.find((setup) => setup.gameId === game.id) ?? game.defaultSetup
  const count = playerCount ?? preferences.playerCount ?? setup.playerCount
  return {
    ...setup,
    playerCount: Math.max(game.minPlayers, Math.min(game.maxPlayers, count)),
    names: preferences.names,
  }
}

export function saveSetup(input: Setup, storage?: StorageAccess): void {
  const game = games.find(({ id }) => id === input.gameId)
  if (!game || !Number.isInteger(input.playerCount) || input.playerCount < game.minPlayers
    || input.playerCount > game.maxPlayers || !validNames(input.names)) return
  const setup = validSetup(input)
  try {
    const target = storage ?? window.localStorage
    const previous = readPreferences(target)
    target.setItem(key, JSON.stringify({
      version,
      gameId: input.gameId,
      playerCount: input.playerCount,
      names: input.names,
      setups: setup ? [...previous.setups.filter(({ gameId }) => gameId !== setup.gameId), setup] : previous.setups,
    }))
  } catch {
    // The current setup remains available in memory.
  }
}
