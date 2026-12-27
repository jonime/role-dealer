import { expect, it, vi } from 'vitest'
import { loadSetup } from '../storage/preferences'
import { gamesByName } from './registry'

vi.mock('./mafia', async (importOriginal) => {
  const { mafia } = await importOriginal<typeof import('./mafia')>()
  return { mafia: { ...mafia, name: 'aardvark' } }
})

it('sorts a title before Avalon without changing the first-run selection', () => {
  expect(gamesByName.slice(0, 2).map(({ name }) => name)).toEqual(['aardvark', 'Avalon'])
  const emptyStorage = { getItem: () => null, setItem: vi.fn() }
  expect(loadSetup(emptyStorage).gameId).toBe('avalon')
})
