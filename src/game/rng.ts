// Todo el azar del juego sale de aquí (docs/blueprint.md §16.4).

export type Rng = () => number

/** PRNG mulberry32: misma semilla, misma secuencia. Devuelve números en [0, 1). */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Semilla de producción, sacada de la Web Crypto. */
export const randomSeed = (): number => crypto.getRandomValues(new Uint32Array(1))[0]

/** Fisher–Yates sobre una copia. */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Elige un elemento según pesos que suman 1. */
export function weightedPick<T>(items: readonly T[], weights: readonly number[], rng: Rng): T {
  let r = rng()
  for (let i = 0; i < items.length - 1; i++) {
    r -= weights[i]
    if (r < 0) return items[i]
  }
  return items[items.length - 1]
}
