import type { Game, LocationId, Seat, Setup } from '../games/types'
import { translator } from '../i18n/translate'
import { shuffle, uniformIndex } from './shuffle'

export type Deal = { seats: readonly Seat[]; location?: LocationId }

export function deal(game: Game, setup: Setup, draw?: () => number): Deal {
  if (setup.gameId !== game.id) throw new Error('Choose a supported game.')
  const configuration = game.configure(setup)
  if ('error' in configuration) {
    const t = translator('en')
    const { error } = configuration
    throw new Error(typeof error === 'string' ? t(error) : t(error.key, error.values))
  }

  const seats = shuffle(configuration.roles, draw).map((role, index) => ({
    number: index + 1,
    name: setup.names[index]?.trim() ?? '',
    role,
  }))
  const locations = game.locations
  return locations?.length ? { seats, location: locations[uniformIndex(locations.length, draw)] } : { seats }
}
