import type { Game, Seat, Setup } from '../games/types'
import { shuffle } from './shuffle'

export function deal(game: Game, setup: Setup, draw?: () => number): Seat[] {
  if (setup.gameId !== game.id) throw new Error('Choose a supported game.')
  const configuration = game.configure(setup)
  if ('error' in configuration) throw new Error(configuration.error)

  return shuffle(configuration.roles, draw).map((role, index) => ({
    number: index + 1,
    name: setup.names[index]?.trim() || `Player ${index + 1}`,
    role,
  }))
}
