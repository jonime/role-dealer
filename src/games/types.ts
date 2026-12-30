import type { StaticKey } from '../i18n/translate'

export type Setup = {
  gameId: string
  playerCount: number
  names: string[]
  options: string[]
}

export type RoleName = Exclude<Extract<StaticKey, `role.${string}`>, `${string}.description`>
export type LocationId = Extract<StaticKey, `place.${string}`>

export type Role = {
  id: string
  name: RoleName
  description: StaticKey
  alignment?: Extract<StaticKey, `team.${string}`>
}

export type Seat = {
  number: number
  name: string
  role: Role
}

export type PrivateInfo = {
  message?: StaticKey | { key: 'location'; place: LocationId }
  players: readonly (Pick<Seat, 'number' | 'name'> & { roleName?: RoleName })[]
}

export type ConfigurationError = StaticKey | { key: 'evilCapacity'; values: { evilCount: number; playerCount: number } }

export type Configuration =
  | { error: ConfigurationError }
  | { roles: readonly Role[] }

export type Game = {
  id: string
  name: string
  teamOnlyRoles?: boolean
  requiresModerator?: boolean
  setupNote?: StaticKey
  handoffNote?: StaticKey
  locations?: readonly LocationId[]
  minPlayers: number
  maxPlayers: number
  defaultSetup: Setup
  options: readonly { id: string; name: StaticKey; description: StaticKey }[]
  presets?: readonly { id: string; name: StaticKey; options: readonly string[]; description: StaticKey }[]
  configure(setup: Setup): Configuration
  knowledge(seats: readonly Seat[], player: Seat, location?: LocationId): PrivateInfo
}
