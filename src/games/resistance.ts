import type { Game, Role } from './types'

const member: Role = {
  id: 'member', name: 'role.resistance.member', alignment: 'team.resistance',
  description: 'role.resistance.member.description',
}
const spy: Role = {
  id: 'spy', name: 'role.resistance.spy', alignment: 'team.spies',
  description: 'role.resistance.spy.description',
}
const spyCounts = [2, 2, 3, 3, 3, 4]
const minPlayers = 5
const maxPlayers = 10

export const resistance: Game = {
  id: 'resistance',
  name: 'The Resistance',
  teamOnlyRoles: true,
  minPlayers,
  maxPlayers,
  defaultSetup: { gameId: 'resistance', playerCount: minPlayers, names: [], options: [] },
  options: [],
  configure({ playerCount, options }) {
    if (!Number.isInteger(playerCount) || playerCount < minPlayers || playerCount > maxPlayers) {
      return { error: 'count5to10' }
    }
    if (options.length > 0) return { error: 'baseRoles' }

    const spies = spyCounts[playerCount - minPlayers]
    return {
      roles: [
        ...Array<Role>(playerCount - spies).fill(member),
        ...Array<Role>(spies).fill(spy),
      ],
    }
  },
  knowledge(seats, player) {
    if (player.role.id !== spy.id) return { message: 'noIdentities', players: [] }

    return {
      message: 'spiesClue',
      players: seats.filter(({ number, role }) => number !== player.number && role.id === spy.id)
        .map(({ number, name }) => ({ number, name })),
    }
  },
}
