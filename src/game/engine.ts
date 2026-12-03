// Motor de reglas: reducer puro (docs/blueprint.md §5).
import { MAX_NAME_LENGTH, MAX_PLAYERS, MIN_PLAYERS } from '@/game/config'
import { draw } from '@/game/draw'
import { randomSeed } from '@/game/rng'
import { WORDS } from '@/game/words'
import type { Category, GameState, Phase, Player, PlayerId, Round, RoundKind, VoteRecord, Winner } from '@/game/types'

export type Action =
  | { type: 'GO_SETUP' }
  | { type: 'SET_PLAYERS'; players: Player[] }
  | { type: 'SET_CATEGORIES'; categories: Category[] }
  | { type: 'TOGGLE_SURPRISES' }
  | { type: 'START_ROUND'; seed?: number; forceKind?: RoundKind }
  | { type: 'NEXT'; expect: Phase }
  | { type: 'SELECT_VOTE'; targetId: PlayerId }
  | { type: 'CONFIRM_VOTE'; expect: Phase }
  | { type: 'RESTART_ROUND' }
  | { type: 'NEW_GAME' }
  | { type: 'GO_HOME' }

export type Dispatch = (action: Action) => void

const CATEGORIES = Object.keys(WORDS) as Category[]

export const initialState: GameState = {
  version: 1,
  players: [],
  categories: CATEGORIES,
  surprisesEnabled: false,
  usedWords: Object.fromEntries(CATEGORIES.map((c) => [c, []])) as unknown as Record<Category, string[]>,
  round: null,
  phase: { name: 'home' },
}

const normalize = (name: string) => name.trim().normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Errores de nombre para la validación en línea de Setup y para START_ROUND. */
export function nameErrors(players: Player[]): Record<PlayerId, 'vacio' | 'repetido'> {
  const seen = new Set<string>()
  const errors: Record<PlayerId, 'vacio' | 'repetido'> = {}
  for (const p of players) {
    const key = normalize(p.name)
    if (!key) errors[p.id] = 'vacio'
    else if (seen.has(key)) errors[p.id] = 'repetido'
    seen.add(key)
  }
  return errors
}

/** Semilla, tipo forzado y window.__impostorDebug: solo en desarrollo o con VITE_E2E=1. */
export const debugAllowed = () => import.meta.env.DEV || import.meta.env.VITE_E2E === '1'

function newRound(state: GameState, seed?: number, forceKind?: RoundKind): GameState {
  const debug = debugAllowed()
  const { round, usedWords } = draw({
    players: state.players, categories: state.categories, surprisesEnabled: state.surprisesEnabled,
    usedWords: state.usedWords, seed: debug && seed !== undefined ? seed : randomSeed(), forceKind: debug ? forceKind : undefined,
  })
  return { ...state, round, usedWords, phase: { name: 'reveal', index: 0, showing: false } }
}

const alive = (round: Round, id: PlayerId) => round.seats.some((s) => s.playerId === id && s.alive)

/** Siguiente posición en `clueOrder` con un jugador vivo, o -1. */
const nextClue = (round: Round, from: number) => round.clueOrder.findIndex((id, i) => i >= from && alive(round, id))
/** Siguiente asiento vivo (orden de nombres) para votar, o -1. */
const nextVoter = (round: Round, from: number) => round.seats.findIndex((s, i) => i >= from && s.alive)

const votePhase = (index: number): Phase => ({ name: 'vote', index, picking: false, selected: null })

export function resolveVote(round: Round): VoteRecord {
  const tally: Record<PlayerId, number> = {}
  for (const target of Object.values(round.pendingVotes)) tally[target] = (tally[target] ?? 0) + 1
  const max = Math.max(0, ...Object.values(tally))
  const leaders = Object.keys(tally).filter((id) => tally[id] === max)
  const base = { vuelta: round.vuelta, votes: round.pendingVotes, tally }
  if (leaders.length !== 1) return { ...base, expelled: null, announcement: 'empate' }

  const expelled = leaders[0]
  const seat = round.seats.find((s) => s.playerId === expelled)!
  if (seat.role === 'inocente') return { ...base, expelled, announcement: 'no-era-impostor' }
  const left = round.seats.some((s) => s.alive && s.role === 'impostor' && s.playerId !== expelled)
  return { ...base, expelled, announcement: left ? 'era-impostor-quedan' : 'era-impostor' }
}

export function checkEnd(round: Round): Winner | null {
  const vivos = round.seats.filter((s) => s.alive)
  const imp = vivos.filter((s) => s.role === 'impostor').map((s) => s.playerId)
  const ino = vivos.filter((s) => s.role === 'inocente').map((s) => s.playerId)
  switch (round.kind) {
    case 'sin-impostores':
    case 'todos-impostores':
      return vivos.length === 2 ? { type: 'nadie' } : null
    case 'uno-contra-todos':
      if (ino.length === 0) return { type: 'impostores', survivors: imp }
      return vivos.length === 2 ? { type: 'inocente-solitario', playerId: ino[0] } : null
    default:
      if (imp.length === 0) return { type: 'inocentes' }
      return imp.length >= ino.length ? { type: 'impostores', survivors: imp } : null
  }
}

function next(state: GameState, round: Round): GameState {
  const { phase } = state
  const go = (p: Phase, r: Round = round): GameState => ({ ...state, round: r, phase: p })
  switch (phase.name) {
    case 'reveal':
      if (!phase.showing) return go({ ...phase, showing: true })
      return go(phase.index + 1 < round.seats.length ? { name: 'reveal', index: phase.index + 1, showing: false } : { name: 'reveal-done' })
    case 'reveal-done':
      return go({ name: 'clues', index: nextClue(round, 0) })
    case 'clues': {
      const i = nextClue(round, phase.index + 1)
      return go(i === -1 ? votePhase(nextVoter(round, 0)) : { name: 'clues', index: i })
    }
    case 'vote':
      return phase.picking ? state : go({ ...phase, picking: true })
    case 'result': {
      const winner = round.history.at(-1)!.expelled ? checkEnd(round) : null
      if (winner) return go({ name: 'end', winner })
      const r = { ...round, vuelta: round.vuelta + 1 }
      return go({ name: 'clues', index: nextClue(r, 0) }, r)
    }
    default:
      return state
  }
}

function confirmVote(state: GameState, round: Round): GameState {
  const { phase } = state
  if (phase.name !== 'vote' || !phase.selected) return state
  const voter = round.seats[phase.index].playerId
  const r = { ...round, pendingVotes: { ...round.pendingVotes, [voter]: phase.selected } }
  const i = nextVoter(r, phase.index + 1)
  if (i !== -1) return { ...state, round: r, phase: votePhase(i) }

  const record = resolveVote(r)
  const seats = r.seats.map((s) => (s.playerId === record.expelled ? { ...s, alive: false } : s))
  return { ...state, round: { ...r, seats, pendingVotes: {}, history: [...r.history, record] }, phase: { name: 'result' } }
}

const samePhase = (a: Phase, b: Phase) => JSON.stringify(a) === JSON.stringify(b)

export function reducer(state: GameState, action: Action): GameState {
  const { phase, round } = state
  switch (action.type) {
    case 'GO_SETUP':
      return phase.name === 'home' ? { ...state, phase: { name: 'setup' } } : state
    case 'SET_PLAYERS': {
      const ok = phase.name === 'setup' && action.players.length <= MAX_PLAYERS &&
        action.players.every((p) => p.name.length <= MAX_NAME_LENGTH)
      return ok ? { ...state, players: action.players } : state
    }
    case 'SET_CATEGORIES':
      return phase.name === 'setup' && action.categories.length > 0 ? { ...state, categories: action.categories } : state
    case 'TOGGLE_SURPRISES':
      return phase.name === 'setup' ? { ...state, surprisesEnabled: !state.surprisesEnabled } : state
    case 'START_ROUND': {
      const players = state.players.map((p) => ({ ...p, name: p.name.trim() }))
      const ok = (phase.name === 'setup' || phase.name === 'end') && players.length >= MIN_PLAYERS &&
        Object.keys(nameErrors(players)).length === 0
      return ok ? newRound({ ...state, players }, action.seed, action.forceKind) : state
    }
    case 'NEXT':
      return round && samePhase(action.expect, phase) ? next(state, round) : state
    case 'SELECT_VOTE': {
      if (!round || phase.name !== 'vote' || !phase.picking) return state
      const ok = action.targetId !== round.seats[phase.index].playerId && alive(round, action.targetId)
      return ok ? { ...state, phase: { ...phase, selected: action.targetId } } : state
    }
    case 'CONFIRM_VOTE':
      return round && samePhase(action.expect, phase) ? confirmVote(state, round) : state
    case 'RESTART_ROUND':
      return round ? newRound(state) : state
    case 'NEW_GAME':
      return { ...state, round: null, phase: { name: 'setup' } }
    case 'GO_HOME':
      return { ...state, round: null, phase: { name: 'home' } }
  }
}
