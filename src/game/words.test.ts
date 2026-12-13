import { describe, expect, it } from 'vitest'
import { WORDS } from '@/game/words'
import { mulberry32, shuffle, weightedPick } from '@/game/rng'
import { IMPOSTOR_ODDS, MAX_PLAYERS } from '@/game/config'

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

describe('words', () => {
  const all = Object.values(WORDS).flat()

  it('es una sola categoría de 27 entradas únicas', () => {
    expect(Object.keys(WORDS)).toEqual(['todo'])
    expect(all).toHaveLength(27)
    expect(new Set(all.map(norm)).size).toBe(27)
  })

  // Caos da una palabra distinta a cada inocente, todas de la misma categoría: con 15 jugadores y 1 impostor son 14.
  it('alcanza para Caos con el máximo de jugadores', () => {
    expect(WORDS.todo.length).toBeGreaterThanOrEqual(MAX_PLAYERS - 1)
  })

  it('cada entrada tiene de 1 a 4 palabras', () => {
    for (const w of all) expect(w.trim().split(/\s+/).length, w).toBeLessThanOrEqual(4) // La Tigresa del Oriente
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
