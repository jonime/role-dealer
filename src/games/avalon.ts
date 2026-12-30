import type { StaticKey } from '../i18n/translate'
import type { Game, PrivateInfo, Role, Seat } from './types'

const roles = {
  merlin: {
    id: 'merlin', name: 'role.avalon.merlin', alignment: 'team.good',
    description: 'role.avalon.merlin.description',
  },
  servant: {
    id: 'servant', name: 'role.avalon.servant', alignment: 'team.good',
    description: 'role.avalon.servant.description',
  },
  percival: {
    id: 'percival', name: 'role.avalon.percival', alignment: 'team.good',
    description: 'role.avalon.percival.description',
  },
  assassin: {
    id: 'assassin', name: 'role.avalon.assassin', alignment: 'team.evil',
    description: 'role.avalon.assassin.description',
  },
  minion: {
    id: 'minion', name: 'role.avalon.minion', alignment: 'team.evil',
    description: 'role.avalon.minion.description',
  },
  morgana: {
    id: 'morgana', name: 'role.avalon.morgana', alignment: 'team.evil',
    description: 'role.avalon.morgana.description',
  },
  mordred: {
    id: 'mordred', name: 'role.avalon.mordred', alignment: 'team.evil',
    description: 'role.avalon.mordred.description',
  },
  oberon: {
    id: 'oberon', name: 'role.avalon.oberon', alignment: 'team.evil',
    description: 'role.avalon.oberon.description',
  },
} satisfies Record<string, Role>

const options = [
  { ...roles.percival, description: 'option.percival' },
  { ...roles.morgana, description: 'option.morgana' },
  { ...roles.mordred, description: 'option.mordred' },
  { ...roles.oberon, description: 'option.oberon' },
] satisfies readonly Role[]

const goodSeats = [3, 4, 4, 5, 6, 6]
const minPlayers = 5
const maxPlayers = 10

function privateInfo(message: StaticKey, seats: readonly Seat[] = []): PrivateInfo {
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
    { id: 'beginner', name: 'preset.beginner', options: [], description: 'preset.beginner.description' },
    { id: 'intermediate', name: 'preset.intermediate', options: ['percival', 'morgana'], description: 'preset.intermediate.description' },
    { id: 'advanced', name: 'preset.advanced', options: ['percival', 'morgana', 'mordred'], description: 'preset.advanced.description' },
    { id: 'expert', name: 'preset.expert', options: ['percival', 'morgana', 'mordred', 'oberon'], description: 'preset.expert.description' },
  ],
  configure(setup) {
    const { playerCount } = setup
    if (!Number.isInteger(playerCount) || playerCount < minPlayers || playerCount > maxPlayers) {
      return { error: 'count5to10' }
    }

    const enabled = new Set(setup.options)
    const chosen = options.filter(({ id }) => enabled.has(id))
    if (enabled.size !== setup.options.length || chosen.length !== enabled.size) {
      return { error: 'uniqueOptions' }
    }

    const good = [roles.merlin, ...chosen.filter(({ alignment }) => alignment === 'team.good')]
    const evil = [roles.assassin, ...chosen.filter(({ alignment }) => alignment === 'team.evil')]
    const goodCount = goodSeats[playerCount - minPlayers]
    const evilCount = playerCount - goodCount
    if (evil.length > evilCount) return { error: { key: 'evilCapacity', values: { evilCount, playerCount } } }
    if (playerCount === 5 && enabled.has('percival') && !enabled.has('mordred') && !enabled.has('morgana')) {
      return { error: 'percivalRequires' }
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
      return privateInfo('merlinClue', seats.filter(({ role }) =>
        role.alignment === 'team.evil' && role.id !== 'mordred',
      ))
    }
    if (player.role.id === 'percival') {
      const candidates = seats.filter(({ role }) => role.id === 'merlin' || role.id === 'morgana')
      return privateInfo(candidates.length === 1
        ? 'percivalOne'
        : 'percivalTwo', candidates)
    }
    if (player.role.alignment === 'team.evil' && player.role.id !== 'oberon') {
      const allies = seats.filter(({ number, role }) =>
        number !== player.number && role.alignment === 'team.evil' && role.id !== 'oberon',
      )
      return allies.length
        ? privateInfo('evilClue', allies)
        : privateInfo('noTeammates')
    }
    return privateInfo('noIdentities')
  },
}
