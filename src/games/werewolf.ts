import type { Game, Role } from './types'

const wolf: Role = {
  id: 'werewolf', name: 'role.werewolf.werewolf', alignment: 'team.wolves',
  description: 'role.werewolf.werewolf.description',
}
const villager: Role = {
  id: 'villager', name: 'role.werewolf.villager', alignment: 'team.village',
  description: 'role.werewolf.villager.description',
}
const seer: Role = {
  id: 'seer', name: 'role.werewolf.seer', alignment: villager.alignment,
  description: 'role.werewolf.seer.description',
}
const minPlayers = 8
const maxPlayers = 10

export const werewolf: Game = {
  id: 'werewolf',
  name: 'Werewolf',
  requiresModerator: true,
  setupNote: 'moderatorNote',
  handoffNote: 'werewolfHandoff',
  minPlayers,
  maxPlayers,
  defaultSetup: { gameId: 'werewolf', playerCount: minPlayers, names: [], options: [] },
  options: [],
  configure({ playerCount, options }) {
    if (!Number.isInteger(playerCount) || playerCount < minPlayers || playerCount > maxPlayers) {
      return { error: 'count8to10' }
    }
    if (options.length > 0) return { error: 'fixedWerewolf' }

    return { roles: [wolf, wolf, seer, ...Array<Role>(playerCount - 3).fill(villager)] }
  },
  knowledge() {
    return { message: 'noIdentities', players: [] }
  },
}
