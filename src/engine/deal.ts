import type { Game, Seat, Setup } from '../games/types'
import { shuffle, uniformIndex } from './shuffle'

export type Deal = { seats: readonly Seat[]; location?: string }

export function deal(game: Game, setup: Setup, draw?: () => number): Deal {
  if (setup.gameId !== game.id) throw new Error('Choose a supported game.')
  const configuration = game.configure(setup)
  if ('error' in configuration) throw new Error(configuration.error)

  const seats = shuffle(configuration.roles, draw).map((role, index) => ({
    number: index + 1,
    name: setup.names[index]?.trim() || `Player ${index + 1}`,
    role,
  }))
  const locations = game.locations
  return locations?.length ? { seats, location: locations[uniformIndex(locations.length, draw)] } : { seats }
}
