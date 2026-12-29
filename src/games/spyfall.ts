import type { Game, Role } from './types'

const spy: Role = {
  id: 'spy', name: 'Spy',
  description: 'Blend in by asking and answering questions about the setting.',
}
const local: Role = {
  id: 'local', name: 'Local',
  description: 'Ask questions to spot the Spy without giving away the location.',
}
const minPlayers = 4
const maxPlayers = 8

export const spyfall: Game = {
  id: 'spyfall',
  name: 'Spyfall',
  handoffNote: 'Ask each other questions about the setting. The Spy tries to guess the location while Locals try to identify the Spy.',
  locations: [
    'Alpaca farm', 'Bicycle workshop', 'Butterfly garden',
    'Candle studio', 'Chess café', 'Community orchard',
    'Fossil dig', 'Glassblowing studio', 'Ice maze',
    'Kite festival', 'Lighthouse', 'Model train exhibition',
    'Pottery class', 'Puppet theatre', 'Rooftop greenhouse',
    'Skate park', 'Stargazing camp', 'Whale watching boat',
  ],
  minPlayers,
  maxPlayers,
  defaultSetup: { gameId: 'spyfall', playerCount: 6, names: [], options: [] },
  options: [],
  configure({ playerCount, options }) {
    if (!Number.isInteger(playerCount) || playerCount < minPlayers || playerCount > maxPlayers) {
      return { error: 'Choose between 4 and 8 players.' }
    }
    if (options.length > 0) return { error: 'Spyfall uses a fixed role setup.' }

    return { roles: [spy, ...Array<Role>(playerCount - 1).fill(local)] }
  },
  knowledge(_seats, player, location) {
    return {
      message: player.role.id === spy.id ? 'Try to work out the location.' : `Location: ${location}`,
      players: [],
    }
  },
}
