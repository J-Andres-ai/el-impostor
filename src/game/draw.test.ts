import { describe, expect, it } from 'vitest'
import { draw } from '@/game/draw'
import { WORDS } from '@/game/words'
import { IMPOSTOR_ODDS, MAX_PLAYERS, MIN_PLAYERS } from '@/game/config'
import type { Category, Player, Round, RoundKind } from '@/game/types'

const CATS = Object.keys(WORDS) as Category[]
const emptyUsed = () => Object.fromEntries(CATS.map((c) => [c, []])) as unknown as Record<Category, string[]>
const players = (n: number): Player[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Jugador ${i + 1}` }))

const SEEDS = 10_000
const sizes = Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, i) => i + MIN_PLAYERS)

function run(n: number, seed: number, opts: { forceKind?: RoundKind; surprisesEnabled?: boolean } = {}) {
  return draw({
    players: players(n), categories: CATS, surprisesEnabled: opts.surprisesEnabled ?? false,
    usedWords: emptyUsed(), seed, forceKind: opts.forceKind,
  }).round
}

const count = (r: Round) => {
  const imp = r.seats.filter((s) => s.role === 'impostor')
  return { imp: imp.length, ino: r.seats.length - imp.length, impIds: new Set(imp.map((s) => s.playerId)) }
}
const maxImpostors = (n: number) => IMPOSTOR_ODDS.find((o) => n <= o.upTo)!.weights.length

function checkCommon(r: Round, n: number) {
  expect(r.seats).toHaveLength(n)
  expect(r.seats.map((s) => s.playerId)).toEqual(players(n).map((p) => p.id)) // orden de nombres
  expect([...r.clueOrder].sort()).toEqual(players(n).map((p) => p.id).sort())
  expect(r.vuelta).toBe(1)
  expect(r.history).toEqual([])
  for (const s of r.seats) {
    expect(s.alive).toBe(true)
    if (s.role === 'impostor') expect(s.word).toBeNull()
    else expect(s.word).toBeTruthy()
  }
}

describe('draw: invariantes (§4.4), 10 000 semillas por cada n de 4 a 15', () => {
  it.each(['normal', 'caos'] as const)('%s: 1 ≤ impostores ≤ máximo e inocentes ≥ impostores + 2', (kind) => {
    const bad: string[] = []
    for (const n of sizes) {
      for (let seed = 0; seed < SEEDS; seed++) {
        const r = run(n, seed, { forceKind: kind })
        const { imp, ino } = count(r)
        if (imp < 1 || imp > maxImpostors(n) || ino < imp + 2) bad.push(`n=${n} seed=${seed} imp=${imp}`)
        if (seed % 500 === 0) checkCommon(r, n)
        const words = r.seats.filter((s) => s.word).map((s) => s.word!)
        const inCategory = words.every((w) => WORDS[r.category!].includes(w))
        const distinct = new Set(words).size
        if (!inCategory || distinct !== (kind === 'caos' ? words.length : 1)) bad.push(`n=${n} seed=${seed} words`)
      }
    }
    expect(bad).toEqual([])
  })

  it('sin-impostores, todos-impostores, uno-contra-todos y broma fijan sus impostores', () => {
    for (const n of sizes) {
      for (let seed = 0; seed < SEEDS; seed += 5) {
        const sin = run(n, seed, { forceKind: 'sin-impostores' })
        expect(count(sin).imp).toBe(0)
        const todos = run(n, seed, { forceKind: 'todos-impostores' })
        expect(count(todos).imp).toBe(n)
        const uno = run(n, seed, { forceKind: 'uno-contra-todos' })
        expect(count(uno).ino).toBe(1)
        const broma = run(n, seed, { forceKind: 'broma' })
        const b = count(broma)
        expect(b.imp).toBe(1)
        expect(broma.category).toBeNull()
        const victim = players(n).find((p) => b.impIds.has(p.id))!
        for (const s of broma.seats) if (s.role === 'inocente') expect(s.word).toBe(victim.name)
        if (seed % 1000 === 0) for (const r of [sin, todos, uno, broma]) checkCommon(r, n)
      }
    }
  })

  it('con el interruptor apagado nunca hay sorpresa; encendido ronda 1/6 (±2 %)', () => {
    let off = 0, on = 0, total = 0
    for (const n of sizes) {
      for (let seed = 0; seed < SEEDS; seed++) {
        if (run(n, seed).kind !== 'normal') off++
        if (run(n, seed, { surprisesEnabled: true }).kind !== 'normal') on++
        total++
      }
    }
    expect(off).toBe(0)
    expect(Math.abs(on / total - 1 / 6)).toBeLessThan(0.02)
  })

  it('el tipo sorpresa se reparte entre los 5 tipos', () => {
    const seen = new Set<RoundKind>()
    for (let seed = 0; seed < 2000; seed++) seen.add(run(8, seed, { surprisesEnabled: true }).kind)
    expect(seen).toEqual(new Set(['normal', 'sin-impostores', 'todos-impostores', 'uno-contra-todos', 'caos', 'broma']))
  })

  it('el impostor queda primero en clueOrder una fracción no nula de rondas', () => {
    let first = 0
    for (let seed = 0; seed < SEEDS; seed++) {
      const r = run(6, seed)
      if (count(r).impIds.has(r.clueOrder[0])) first++
    }
    expect(first).toBeGreaterThan(0)
  })
})

describe('draw: palabras y categorías', () => {
  it('no repite palabras hasta agotar la categoría y luego reinicia la lista', () => {
    let used = emptyUsed()
    const seen: string[] = []
    for (let i = 0; i < 40; i++) {
      const { round, usedWords } = draw({ players: players(5), categories: ['animales'], surprisesEnabled: false, usedWords: used, seed: i, forceKind: 'normal' })
      seen.push(round.seats.find((s) => s.word)!.word!)
      used = usedWords
    }
    expect(new Set(seen).size).toBe(40)
    const next = draw({ players: players(5), categories: ['animales'], surprisesEnabled: false, usedWords: used, seed: 99, forceKind: 'normal' })
    expect(next.usedWords.animales).toHaveLength(1)
  })

  it('Caos reinicia la categoría si no quedan palabras suficientes', () => {
    const used = { ...emptyUsed(), comida: WORDS.comida.slice(0, 35) }
    const { round, usedWords } = draw({ players: players(15), categories: ['comida'], surprisesEnabled: false, usedWords: used, seed: 3, forceKind: 'caos' })
    const words = round.seats.filter((s) => s.word).map((s) => s.word!)
    expect(new Set(words).size).toBe(words.length)
    expect(usedWords.comida).toHaveLength(words.length)
  })

  it('solo usa las categorías elegidas y es determinista con la misma semilla', () => {
    for (let seed = 0; seed < 500; seed++) {
      const r = draw({ players: players(7), categories: ['futbol', 'peru'], surprisesEnabled: true, usedWords: emptyUsed(), seed })
      if (r.round.category) expect(['futbol', 'peru']).toContain(r.round.category)
    }
    expect(run(9, 1234, { surprisesEnabled: true })).toEqual(run(9, 1234, { surprisesEnabled: true }))
  })

  it('una ronda de Todos impostores no gasta palabras', () => {
    const { usedWords } = draw({ players: players(6), categories: ['lugares'], surprisesEnabled: false, usedWords: emptyUsed(), seed: 5, forceKind: 'todos-impostores' })
    expect(usedWords.lugares).toEqual([])
  })
})
