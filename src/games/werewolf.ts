import type { Game, Role } from './types'

const wolf: Role = { id: 'werewolf', name: 'Werewolf', alignment: 'Wolf team' }
const villager: Role = { id: 'villager', name: 'Villager', alignment: 'Village team' }
const seer: Role = { id: 'seer', name: 'Seer', alignment: villager.alignment }
const minPlayers = 8
const maxPlayers = 10

export const werewolf: Game = {
  id: 'werewolf',
  name: 'Werewolf',
  requiresModerator: true,
  setupNote: 'You need one additional person to moderate. Only seated players receive a role.',
  handoffNote: 'Put the phone aside. The moderator runs the first night, when the Werewolves recognize each other in person.',
  minPlayers,
  maxPlayers,
  defaultSetup: { gameId: 'werewolf', playerCount: minPlayers, names: [], options: [] },
  options: [],
  configure({ playerCount, options }) {
    if (!Number.isInteger(playerCount) || playerCount < minPlayers || playerCount > maxPlayers) {
      return { error: 'Choose 8, 9 or 10 players.' }
    }
    if (options.length > 0) return { error: 'Werewolf uses a fixed role setup.' }

    return { roles: [wolf, wolf, seer, ...Array<Role>(playerCount - 3).fill(villager)] }
  },
  knowledge() {
    return { message: 'You learn no other players’ identities.', players: [] }
  },
}
