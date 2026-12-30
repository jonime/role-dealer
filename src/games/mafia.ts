import type { Game, Role } from './types'

const mafiaMember: Role = {
  id: 'mafia', name: 'role.mafia.mafia', alignment: 'team.mafia',
  description: 'role.mafia.mafia.description',
}
const detective: Role = {
  id: 'detective', name: 'role.mafia.detective', alignment: 'team.town',
  description: 'role.mafia.detective.description',
}
const doctor: Role = {
  id: 'doctor', name: 'role.mafia.doctor', alignment: 'team.town',
  description: 'role.mafia.doctor.description',
}
const citizen: Role = {
  id: 'citizen', name: 'role.mafia.citizen', alignment: 'team.town',
  description: 'role.mafia.citizen.description',
}
const minPlayers = 8
const maxPlayers = 10

export const mafia: Game = {
  id: 'mafia',
  name: 'Mafia',
  requiresModerator: true,
  setupNote: 'moderatorNote',
  handoffNote: 'mafiaHandoff',
  minPlayers,
  maxPlayers,
  defaultSetup: { gameId: 'mafia', playerCount: minPlayers, names: [], options: [] },
  options: [],
  configure({ playerCount, options }) {
    if (!Number.isInteger(playerCount) || playerCount < minPlayers || playerCount > maxPlayers) {
      return { error: 'count8to10' }
    }
    if (options.length > 0) return { error: 'fixedMafia' }

    return { roles: [mafiaMember, mafiaMember, detective, doctor, ...Array<Role>(playerCount - 4).fill(citizen)] }
  },
  knowledge() {
    return { players: [] }
  },
}
