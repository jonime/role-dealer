import type { Game, Role } from './types'

const mafiaMember: Role = {
  id: 'mafia', name: 'Mafia', alignment: 'Mafia team',
  description: 'Choose a Town player to target each night and blend in during the day.',
}
const detective: Role = {
  id: 'detective', name: 'Detective', alignment: 'Town',
  description: 'Each night, ask the moderator whether one other player is Mafia.',
}
const doctor: Role = {
  id: 'doctor', name: 'Doctor', alignment: 'Town',
  description: 'Each night, choose one other player to protect from the Mafia.',
}
const citizen: Role = {
  id: 'citizen', name: 'Citizen', alignment: 'Town',
  description: 'Use daytime discussion and voting to find and eliminate the Mafia.',
}
const minPlayers = 8
const maxPlayers = 10

export const mafia: Game = {
  id: 'mafia',
  name: 'Mafia',
  requiresModerator: true,
  setupNote: 'You need one additional person to moderate. Only seated players receive a role.',
  handoffNote: 'Put the phone aside. Everyone except the moderator closes their eyes. '
    + 'The moderator wakes one group at a time. The Mafia recognize each other and choose a Town player to target. '
    + 'The Doctor protects another player, then the Detective checks whether another player is Mafia.',
  minPlayers,
  maxPlayers,
  defaultSetup: { gameId: 'mafia', playerCount: minPlayers, names: [], options: [] },
  options: [],
  configure({ playerCount, options }) {
    if (!Number.isInteger(playerCount) || playerCount < minPlayers || playerCount > maxPlayers) {
      return { error: 'Choose 8, 9 or 10 players.' }
    }
    if (options.length > 0) return { error: 'Mafia uses a fixed role setup.' }

    return { roles: [mafiaMember, mafiaMember, detective, doctor, ...Array<Role>(playerCount - 4).fill(citizen)] }
  },
  knowledge() {
    return { message: '', players: [] }
  },
}
