import { avalon } from './avalon'
import { resistance } from './resistance'
import { secretHitler } from './secret-hitler'
import { werewolf } from './werewolf'
import { spyfall } from './spyfall'
import { mafia } from './mafia'

export const games = [avalon, resistance, secretHitler, werewolf, spyfall, mafia] as const
export const defaultGame = avalon
export const gamesByName = [...games].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'accent' }))
