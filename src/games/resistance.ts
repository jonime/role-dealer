import type { Game, Role } from './types'

const member: Role = {
  id: 'member', name: 'Resistance member', alignment: 'Resistance',
  description: 'Work with the Resistance to put trustworthy players on missions and succeed three times.',
}
const spy: Role = {
  id: 'spy', name: 'Spy', alignment: 'Spies',
  description: 'Blend in with the Resistance and try to make three missions fail.',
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
      return { error: 'Choose between 5 and 10 players.' }
    }
    if (options.length > 0) return { error: 'This game uses the base role setup.' }

    const spies = spyCounts[playerCount - minPlayers]
    return {
      roles: [
        ...Array<Role>(playerCount - spies).fill(member),
        ...Array<Role>(spies).fill(spy),
      ],
    }
  },
  knowledge(seats, player) {
    if (player.role.id !== spy.id) return { message: 'You learn no other players’ identities.', players: [] }

    return {
      message: 'These players are also Spies.',
      players: seats.filter(({ number, role }) => number !== player.number && role.id === spy.id)
        .map(({ number, name }) => ({ number, name })),
    }
  },
}
