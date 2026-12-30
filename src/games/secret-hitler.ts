import type { Game, Role } from './types'

const liberal: Role = {
  id: 'liberal', name: 'role.secret-hitler.liberal', alignment: 'team.liberals',
  description: 'role.secret-hitler.liberal.description',
}
const fascist: Role = {
  id: 'fascist', name: 'role.secret-hitler.fascist', alignment: 'team.fascists',
  description: 'role.secret-hitler.fascist.description',
}
const hitler: Role = {
  id: 'hitler', name: 'role.secret-hitler.hitler', alignment: fascist.alignment,
  description: 'role.secret-hitler.hitler.description',
}
const fascistCounts = [1, 1, 2, 2, 3, 3]
const minPlayers = 5
const maxPlayers = 10

export const secretHitler: Game = {
  id: 'secret-hitler',
  name: 'Secret Hitler',
  minPlayers,
  maxPlayers,
  defaultSetup: { gameId: 'secret-hitler', playerCount: minPlayers, names: [], options: [] },
  options: [],
  configure({ playerCount, options }) {
    if (!Number.isInteger(playerCount) || playerCount < minPlayers || playerCount > maxPlayers) {
      return { error: 'count5to10' }
    }
    if (options.length > 0) return { error: 'baseRoles' }

    const fascists = fascistCounts[playerCount - minPlayers]
    return {
      roles: [
        ...Array<Role>(playerCount - fascists - 1).fill(liberal),
        ...Array<Role>(fascists).fill(fascist),
        hitler,
      ],
    }
  },
  knowledge(seats, player) {
    const canIdentifyTeammates = player.role.id === fascist.id
      || (player.role.id === hitler.id && seats.length <= 6)
    if (!canIdentifyTeammates) return { message: 'noIdentities', players: [] }

    return {
      message: 'fascistsClue',
      players: seats.filter(({ number, role }) => number !== player.number && role.alignment === fascist.alignment)
        .map(({ number, name, role }) => ({ number, name, roleName: role.name })),
    }
  },
}
