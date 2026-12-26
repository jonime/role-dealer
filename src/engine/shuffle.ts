const uint32Range = 2 ** 32
type RandomWord = () => number

function randomWord(): number {
  return globalThis.crypto.getRandomValues(new Uint32Array(1))[0]
}

export function uniformIndex(size: number, draw: RandomWord = randomWord): number {
  const cutoff = uint32Range - (uint32Range % size)
  let word = draw()
  while (word >= cutoff) word = draw()
  return word % size
}

export function shuffle<T>(input: readonly T[], draw = randomWord): T[] {
  const result = [...input]
  for (let index = result.length - 1; index > 0; index--) {
    const other = uniformIndex(index + 1, draw)
    const card = result[index]
    result[index] = result[other]
    result[other] = card
  }
  return result
}
