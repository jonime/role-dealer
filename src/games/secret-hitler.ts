import type { Game, Role } from './types'

const liberal: Role = {
  id: 'liberal', name: 'Liberal', alignment: 'Liberal Party',
  description: 'Win by enacting five Liberal policies or by executing Hitler.',
}
const fascist: Role = {
  id: 'fascist', name: 'Fascist', alignment: 'Fascist Party',
  description: 'Enact six Fascist policies or get Hitler elected Chancellor after three are in place.',
}
const hitler: Role = {
  id: 'hitler', name: 'Hitler', alignment: fascist.alignment,
  description: 'Keep your identity secret and become Chancellor once three Fascist policies are in place.',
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
      return { error: 'Choose between 5 and 10 players.' }
    }
    if (options.length > 0) return { error: 'This game uses the base role setup.' }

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
    if (!canIdentifyTeammates) return { message: 'You learn no other players’ identities.', players: [] }

    return {
      message: 'These are your Fascist Party teammates.',
      players: seats.filter(({ number, role }) => number !== player.number && role.alignment === fascist.alignment)
        .map(({ number, name, role }) => ({ number, name, roleName: role.name })),
    }
  },
}
