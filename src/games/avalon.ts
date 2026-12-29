import type { Game, PrivateInfo, Role, Seat } from './types'

const roles = {
  merlin: {
    id: 'merlin', name: 'Merlin', alignment: 'Good',
    description: 'Guide Good to successful quests without letting the Assassin figure out who you are.',
  },
  servant: {
    id: 'servant', name: 'Loyal Servant of Arthur', alignment: 'Good',
    description: 'Work with Good to choose trustworthy quest teams.',
  },
  percival: {
    id: 'percival', name: 'Percival', alignment: 'Good',
    description: 'Use your clue to identify Merlin and help keep their identity secret.',
  },
  assassin: {
    id: 'assassin', name: 'Assassin', alignment: 'Evil',
    description: 'If Good completes three quests, identify Merlin to steal the win for Evil.',
  },
  minion: {
    id: 'minion', name: 'Minion of Mordred', alignment: 'Evil',
    description: 'Blend in with Good and sabotage quests when you get the chance.',
  },
  morgana: {
    id: 'morgana', name: 'Morgana', alignment: 'Evil',
    description: 'If Percival is in play, they see you as a possible Merlin.',
  },
  mordred: {
    id: 'mordred', name: 'Mordred', alignment: 'Evil',
    description: 'Merlin cannot see you, so use that cover to get onto quests and sabotage them.',
  },
  oberon: {
    id: 'oberon', name: 'Oberon', alignment: 'Evil',
    description: 'Sabotage quests without knowing your fellow Evil players, who also do not know you.',
  },
} satisfies Record<string, Role>

const options = [
  { ...roles.percival, description: 'Sees who could be Merlin.' },
  { ...roles.morgana, description: 'Appears as a Merlin candidate to Percival.' },
  { ...roles.mordred, description: 'Hidden from Merlin.' },
  { ...roles.oberon, description: 'Hidden from the other Evil players.' },
]

const goodSeats = [3, 4, 4, 5, 6, 6]
const minPlayers = 5
const maxPlayers = 10

function privateInfo(message: string, seats: readonly Seat[] = []): PrivateInfo {
  return {
    message,
    players: seats.map(({ number, name }) => ({ number, name })).sort((a, b) => a.number - b.number),
  }
}

export const avalon: Game = {
  id: 'avalon',
  name: 'Avalon',
  minPlayers,
  maxPlayers,
  defaultSetup: { gameId: 'avalon', playerCount: minPlayers, names: [], options: [] },
  options,
  presets: [
    { id: 'beginner', name: 'Beginner', options: [], description: 'Learn the basics with Merlin and the Assassin.' },
    { id: 'intermediate', name: 'Intermediate', options: ['percival', 'morgana'], description: 'Percival sees two candidates for Merlin.' },
    { id: 'advanced', name: 'Advanced', options: ['percival', 'morgana', 'mordred'], description: 'Mordred is hidden from Merlin.' },
    { id: 'expert', name: 'Expert', options: ['percival', 'morgana', 'mordred', 'oberon'], description: 'Oberon and the other Evil players cannot identify one another.' },
  ],
  configure(setup) {
    const { playerCount } = setup
    if (!Number.isInteger(playerCount) || playerCount < minPlayers || playerCount > maxPlayers) {
      return { error: 'Choose between 5 and 10 players.' }
    }

    const enabled = new Set(setup.options)
    const chosen = options.filter(({ id }) => enabled.has(id))
    if (enabled.size !== setup.options.length || chosen.length !== enabled.size) {
      return { error: 'Choose each supported optional character at most once.' }
    }

    const good = [roles.merlin, ...chosen.filter(({ alignment }) => alignment === 'Good')]
    const evil = [roles.assassin, ...chosen.filter(({ alignment }) => alignment === 'Evil')]
    const goodCount = goodSeats[playerCount - minPlayers]
    const evilCount = playerCount - goodCount
    if (evil.length > evilCount) return { error: `Only ${evilCount} Evil roles fit with ${playerCount} players.` }
    if (playerCount === 5 && enabled.has('percival') && !enabled.has('mordred') && !enabled.has('morgana')) {
      return { error: 'At 5 players, Percival requires Mordred or Morgana.' }
    }

    return {
      roles: [
        ...good,
        ...Array<Role>(goodCount - good.length).fill(roles.servant),
        ...evil,
        ...Array<Role>(evilCount - evil.length).fill(roles.minion),
      ],
    }
  },
  knowledge(seats, player) {
    if (player.role.id === 'merlin') {
      return privateInfo('These players are Evil.', seats.filter(({ role }) =>
        role.alignment === 'Evil' && role.id !== 'mordred',
      ))
    }
    if (player.role.id === 'percival') {
      const candidates = seats.filter(({ role }) => role.id === 'merlin' || role.id === 'morgana')
      return privateInfo(candidates.length === 1
        ? 'This player is Merlin.'
        : 'One is Merlin. The other is Morgana.', candidates)
    }
    if (player.role.alignment === 'Evil' && player.role.id !== 'oberon') {
      const allies = seats.filter(({ number, role }) =>
        number !== player.number && role.alignment === 'Evil' && role.id !== 'oberon',
      )
      return allies.length
        ? privateInfo('These players are also Evil.', allies)
        : privateInfo('You have no known teammates.')
    }
    return privateInfo('You learn no other players’ identities.')
  },
}
