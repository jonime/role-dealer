import { describe, expect, it, vi } from 'vitest'
import { shuffle, uniformIndex } from './shuffle'

describe('RD-04 shuffle', () => {
  it('handles empty and single-item decks without a random draw', () => {
    const random = vi.fn(() => 0)
    expect(shuffle([], random)).toEqual([])
    expect(shuffle(['a'], random)).toEqual(['a'])
    expect(random).not.toHaveBeenCalled()
  })

  it('shuffles a copy with deterministic draws', () => {
    const input = ['a', 'b', 'c']
    expect(shuffle(input, () => 0)).toEqual(['b', 'c', 'a'])
    expect(input).toEqual(['a', 'b', 'c'])
  })

  it('rejects the incomplete range of uint32 values', () => {
    const draw = vi.fn().mockReturnValueOnce(0xffffffff).mockReturnValueOnce(5)
    expect(uniformIndex(3, draw)).toBe(2)
    expect(draw).toHaveBeenCalledTimes(2)
  })
})
