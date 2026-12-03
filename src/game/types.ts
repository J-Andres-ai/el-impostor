// Tipos del estado del juego (docs/blueprint.md §4.1).

export type PlayerId = string // crypto.randomUUID()
export interface Player { id: PlayerId; name: string }

export type Category =
  | 'comida' | 'animales' | 'lugares' | 'objetos' | 'profesiones' | 'futbol' | 'peru'

export type RoundKind =
  | 'normal' | 'sin-impostores' | 'todos-impostores' | 'uno-contra-todos' | 'caos' | 'broma'

export type Role = 'inocente' | 'impostor'

export interface Seat { // un jugador dentro de una ronda
  playerId: PlayerId
  role: Role
  word: string | null // null si es impostor
  alive: boolean
}

export interface VoteRecord { // una votación terminada
  vuelta: number
  votes: Record<PlayerId, PlayerId> // votante -> votado
  tally: Record<PlayerId, number>
  expelled: PlayerId | null // null = empate
  announcement: Announcement
}

export type Announcement =
  | 'empate'
  | 'no-era-impostor'
  | 'era-impostor-quedan'
  | 'era-impostor'

export type Winner =
  | { type: 'inocentes' }
  | { type: 'impostores'; survivors: PlayerId[] }
  | { type: 'inocente-solitario'; playerId: PlayerId } // Uno contra todos
  | { type: 'nadie' } // Sin impostores / Todos impostores

export type Phase =
  | { name: 'home' }
  | { name: 'setup' }
  | { name: 'reveal'; index: number; showing: boolean } // index en revealOrder
  | { name: 'reveal-done' } // botón Empezar
  | { name: 'clues'; index: number } // index en clueOrder (solo vivos)
  | { name: 'vote'; index: number; picking: boolean; selected: PlayerId | null }
  | { name: 'result' }
  | { name: 'end'; winner: Winner }

export interface Round {
  seed: number
  kind: RoundKind
  category: Category | null // null en La broma
  seats: Seat[] // en orden de nombres (= revealOrder = voteOrder)
  clueOrder: PlayerId[] // barajado una vez por ronda
  vuelta: number // empieza en 1
  pendingVotes: Record<PlayerId, PlayerId>
  history: VoteRecord[]
}

export interface GameState {
  version: 1
  players: Player[] // persisten entre rondas
  categories: Category[] // seleccionadas en Setup (mín. 1)
  surprisesEnabled: boolean
  usedWords: Record<Category, string[]> // no repetir hasta agotar la categoría
  round: Round | null
  phase: Phase
}
