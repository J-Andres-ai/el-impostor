// Persistencia en localStorage con versión (docs/blueprint.md §4.3).
import { initialState } from '@/game/engine'
import type { Category, GameState, Player } from '@/game/types'

export const STORAGE_KEY = 'el-impostor:v1'

const isPlayers = (x: unknown): x is Player[] =>
  Array.isArray(x) && x.every((p) => typeof p?.id === 'string' && typeof p?.name === 'string')

const PHASES: string[] = ['home', 'setup', 'reveal', 'reveal-done', 'clues', 'vote', 'result', 'end']
const WINNERS: string[] = ['inocentes', 'impostores', 'inocente-solitario', 'nadie']

/** ¿Las pantallas pueden mostrar esta partida? Un dato alterado o roto no debe dejar la app en blanco. */
function isPlayable({ phase, round, players, categories, usedWords }: GameState): boolean {
  if (!PHASES.includes(phase?.name) || !Array.isArray(categories) || typeof usedWords !== 'object' || !usedWords) return false
  if (phase.name === 'home' || phase.name === 'setup') return true
  if (!round || !Array.isArray(round.seats) || !Array.isArray(round.clueOrder) || !Array.isArray(round.history)) return false
  const ids = new Set(players.map((p) => p.id))
  if (round.seats.length === 0 || !round.seats.every((s) => ids.has(s?.playerId))) return false
  const seatAt = (i: number) => (Number.isInteger(i) ? round.seats[i] : undefined)
  switch (phase.name) {
    case 'reveal': return !!seatAt(phase.index)
    case 'vote': return !!seatAt(phase.index)?.alive
    case 'clues': return Number.isInteger(phase.index) && round.seats.some((s) => s.playerId === round.clueOrder[phase.index] && s.alive)
    case 'result': return round.history.length > 0
    case 'end': return WINNERS.includes(phase.winner?.type)
    default: return true // reveal-done
  }
}

export function load(): GameState | null {
  let data: Partial<GameState>
  try {
    data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
  } catch {
    return null
  }
  if (!data || !isPlayers(data.players)) return null
  // Versión desconocida o partida que no se puede mostrar: se pierde la ronda, no los nombres.
  if (data.version !== 1 || !isPlayable(data as GameState)) return { ...initialState, players: data.players }

  const state = withCurrentCategories(data as GameState)
  // La tarjeta nunca queda a la vista tras recargar.
  return state.phase.name === 'reveal' ? { ...state, phase: { ...state.phase, showing: false } } : state
}

/**
 * Una partida guardada con categorías de una versión anterior (comida, animales…) ya no tiene palabras:
 * sortear con ellas rompería la app. Se descartan y la ronda en curso sigue intacta.
 */
function withCurrentCategories(state: GameState): GameState {
  const current = Object.keys(initialState.usedWords) as Category[]
  const kept = state.categories.filter((c) => current.includes(c))
  return {
    ...state,
    categories: kept.length > 0 ? kept : initialState.categories,
    usedWords: Object.fromEntries(current.map((c) => [c, Array.isArray(state.usedWords[c]) ? state.usedWords[c] : []])) as Record<Category, string[]>,
  }
}

export function save(state: GameState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
