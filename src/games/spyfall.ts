import type { Game, Role } from './types'

const spy: Role = {
  id: 'spy', name: 'role.spyfall.spy',
  description: 'role.spyfall.spy.description',
}
const local: Role = {
  id: 'local', name: 'role.spyfall.local',
  description: 'role.spyfall.local.description',
}
const minPlayers = 4
const maxPlayers = 8

export const spyfall: Game = {
  id: 'spyfall',
  name: 'Spyfall',
  handoffNote: 'spyfallHandoff',
  locations: [
    'place.alpaca-farm', 'place.bicycle-workshop', 'place.butterfly-garden',
    'place.candle-studio', 'place.chess-cafe', 'place.community-orchard',
    'place.fossil-dig', 'place.glassblowing-studio', 'place.ice-maze',
    'place.kite-festival', 'place.lighthouse', 'place.model-train-exhibition',
    'place.pottery-class', 'place.puppet-theatre', 'place.rooftop-greenhouse',
    'place.skate-park', 'place.stargazing-camp', 'place.whale-watching-boat',
  ],
  minPlayers,
  maxPlayers,
  defaultSetup: { gameId: 'spyfall', playerCount: 6, names: [], options: [] },
  options: [],
  configure({ playerCount, options }) {
    if (!Number.isInteger(playerCount) || playerCount < minPlayers || playerCount > maxPlayers) {
      return { error: 'count4to8' }
    }
    if (options.length > 0) return { error: 'fixedSpyfall' }

    return { roles: [spy, ...Array<Role>(playerCount - 1).fill(local)] }
  },
  knowledge(_seats, player, location) {
    return {
      message: player.role.id === spy.id || !location ? 'spyClue' : { key: 'location', place: location },
      players: [],
    }
  },
}
