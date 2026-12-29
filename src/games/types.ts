export type Setup = {
  gameId: string
  playerCount: number
  names: string[]
  options: string[]
}

export type Role = {
  id: string
  name: string
  description: string
  alignment?: string
}

export type Seat = {
  number: number
  name: string
  role: Role
}

export type PrivateInfo = {
  message: string
  players: readonly (Pick<Seat, 'number' | 'name'> & { roleName?: string })[]
}

export type Configuration =
  | { error: string }
  | { roles: readonly Role[] }

export type Game = {
  id: string
  name: string
  teamOnlyRoles?: boolean
  requiresModerator?: boolean
  setupNote?: string
  handoffNote?: string
  locations?: readonly string[]
  minPlayers: number
  maxPlayers: number
  defaultSetup: Setup
  options: readonly { id: string; name: string; description: string }[]
  presets?: readonly { id: string; name: string; options: readonly string[]; description: string }[]
  configure(setup: Setup): Configuration
  knowledge(seats: readonly Seat[], player: Seat, location?: string): PrivateInfo
}
