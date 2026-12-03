import { describe, expect, it } from 'vitest'
import { WORDS } from '@/game/words'
import { mulberry32, shuffle, weightedPick } from '@/game/rng'
import { IMPOSTOR_ODDS } from '@/game/config'

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

describe('words', () => {
  const all = Object.values(WORDS).flat()

  it('tiene 7 categorías × 40 = 280 entradas únicas', () => {
    expect(Object.keys(WORDS)).toHaveLength(7)
    for (const list of Object.values(WORDS)) expect(list).toHaveLength(40)
    expect(new Set(all.map(norm)).size).toBe(280)
  })

  it('cada entrada tiene de 1 a 3 palabras', () => {
    for (const w of all) expect(w.trim().split(/\s+/).length, w).toBeLessThanOrEqual(3)
  })
})

describe('rng', () => {
  it('mulberry32 es determinista y queda en [0, 1)', () => {
    const a = mulberry32(42), b = mulberry32(42)
    for (let i = 0; i < 1000; i++) {
      const x = a()
      expect(x).toBe(b())
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThan(1)
    }
  })

  it('shuffle devuelve una permutación sin tocar el original', () => {
    const src = [1, 2, 3, 4, 5, 6]
    const out = shuffle(src, mulberry32(7))
    expect(src).toEqual([1, 2, 3, 4, 5, 6])
    expect([...out].sort()).toEqual(src)
  })

  it('weightedPick respeta los pesos', () => {
    const rng = mulberry32(1)
    const counts = [0, 0, 0]
    const { weights } = IMPOSTOR_ODDS[2]
    for (let i = 0; i < 20000; i++) counts[weightedPick([0, 1, 2], weights, rng)]++
    counts.forEach((c, i) => expect(c / 20000).toBeCloseTo(weights[i], 1))
  })
})
