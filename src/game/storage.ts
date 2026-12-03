// Persistencia en localStorage con versión (docs/blueprint.md §4.3).
import { initialState } from '@/game/engine'
import type { GameState, Player } from '@/game/types'

export const STORAGE_KEY = 'el-impostor:v1'

const isPlayers = (x: unknown): x is Player[] =>
  Array.isArray(x) && x.every((p) => typeof p?.id === 'string' && typeof p?.name === 'string')

export function load(): GameState | null {
  let data: Partial<GameState>
  try {
    data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
  } catch {
    return null
  }
  if (!data || !isPlayers(data.players)) return null
  if (data.version !== 1) return { ...initialState, players: data.players }

  const state = data as GameState
  // La tarjeta nunca queda a la vista tras recargar.
  return state.phase.name === 'reveal' ? { ...state, phase: { ...state.phase, showing: false } } : state
}

export function save(state: GameState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
