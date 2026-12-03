// Sorteo de una ronda (docs/blueprint.md §1.4 y §9 Paso 4).
import { IMPOSTOR_ODDS, SURPRISE_CHANCE } from '@/game/config'
import { mulberry32, shuffle, weightedPick, type Rng } from '@/game/rng'
import { WORDS } from '@/game/words'
import type { Category, Player, Round, RoundKind, Seat } from '@/game/types'

const SURPRISES: RoundKind[] = ['sin-impostores', 'todos-impostores', 'uno-contra-todos', 'caos', 'broma']

const pick = <T,>(items: readonly T[], rng: Rng): T => items[Math.floor(rng() * items.length)]

function impostorCount(kind: RoundKind, n: number, rng: Rng): number {
  switch (kind) {
    case 'sin-impostores': return 0
    case 'todos-impostores': return n
    case 'uno-contra-todos': return n - 1
    case 'broma': return 1
    default: {
      const { weights } = IMPOSTOR_ODDS.find((o) => n <= o.upTo)!
      return weightedPick(weights.map((_, i) => i + 1), weights, rng)
    }
  }
}

/** Toma `count` palabras no usadas de la categoría; si no alcanzan, reinicia su lista. */
function takeWords(category: Category, count: number, used: string[], rng: Rng) {
  const fresh = WORDS[category].filter((w) => !used.includes(w))
  const pool = fresh.length >= count ? fresh : WORDS[category]
  const words = shuffle(pool, rng).slice(0, count)
  return { words, used: [...(pool === fresh ? used : []), ...words] }
}

export function draw(input: {
  players: Player[]; categories: Category[]; surprisesEnabled: boolean
  usedWords: Record<Category, string[]>; seed: number; forceKind?: RoundKind
}): { round: Round; usedWords: Record<Category, string[]> } {
  const { players, categories, seed } = input
  const rng = mulberry32(seed)
  const surprise = input.surprisesEnabled && rng() < SURPRISE_CHANCE
  const kind = input.forceKind ?? (surprise ? pick(SURPRISES, rng) : 'normal')

  const n = players.length
  const impostors = new Set(shuffle(players, rng).slice(0, impostorCount(kind, n, rng)).map((p) => p.id))
  const innocents = n - impostors.size

  let category: Category | null = null
  let words: string[] = []
  let usedWords = input.usedWords
  if (kind === 'broma') {
    words = [players.find((p) => impostors.has(p.id))!.name]
  } else {
    category = pick(categories, rng)
    const needed = innocents === 0 ? 0 : kind === 'caos' ? innocents : 1
    const taken = takeWords(category, needed, usedWords[category], rng)
    words = taken.words
    usedWords = { ...usedWords, [category]: taken.used }
  }

  let w = 0
  const seats: Seat[] = players.map((p) => {
    const impostor = impostors.has(p.id)
    const word = impostor ? null : kind === 'caos' ? words[w++] : words[0]
    return { playerId: p.id, role: impostor ? 'impostor' : 'inocente', word, alive: true }
  })

  return {
    round: {
      seed, kind, category, seats,
      clueOrder: shuffle(players.map((p) => p.id), rng),
      vuelta: 1, pendingVotes: {}, history: [],
    },
    usedWords,
  }
}
