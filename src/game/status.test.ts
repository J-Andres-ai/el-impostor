import { describe, expect, it } from 'vitest'
import { initialState, reducer, type Action } from '@/game/engine'
import { statusLabel } from '@/game/status'
import type { GameState, PlayerId, RoundKind } from '@/game/types'

const players = (n: number) => ['Ana', 'Beto', 'Carla', 'Diego', 'Eva'].slice(0, n).map((name, i) => ({ id: `p${i}`, name }))
const apply = (s: GameState, ...actions: Action[]) => actions.reduce(reducer, s)
const next = (s: GameState) => reducer(s, { type: 'NEXT', expect: s.phase })
const start = (kind: RoundKind = 'normal') =>
  apply(initialState, { type: 'GO_SETUP' }, { type: 'SET_PLAYERS', players: players(5) }, { type: 'START_ROUND', seed: 3, forceKind: kind })

/** Avanza hasta el próximo resultado anotando la isla en cada paso. `target` decide cada voto. */
function walk(s: GameState, target: (voter: PlayerId) => PlayerId) {
  const labels: string[] = []
  while (s.phase.name !== 'result') {
    labels.push(statusLabel(s)!)
    if (s.phase.name === 'vote' && s.phase.picking) {
      const voter = s.round!.seats[s.phase.index].playerId
      s = reducer(s, { type: 'SELECT_VOTE', targetId: target(voter) })
      s = reducer(s, { type: 'CONFIRM_VOTE', expect: s.phase }) // expect incluye el voto elegido
    } else s = next(s)
  }
  labels.push(statusLabel(s)!)
  return { s, labels }
}

/** Todos votan a `victim`; `victim` vota a otro vivo. */
const against = (s: GameState, victim: PlayerId) => {
  const other = s.round!.seats.find((x) => x.alive && x.playerId !== victim)!.playerId
  return (voter: PlayerId) => (voter === victim ? other : victim)
}
const byRole = (s: GameState, role: 'impostor' | 'inocente') => s.round!.seats.find((x) => x.role === role)!.playerId
const times = (n: number, f: (i: number) => string[]) => Array.from({ length: n }, (_, i) => f(i + 1)).flat()

describe('statusLabel (isla de estado)', () => {
  it('sin isla en Inicio; en Jugadores, el número de jugadores', () => {
    expect(statusLabel(initialState)).toBeNull()
    const setup = (n: number) => statusLabel(apply(initialState, { type: 'GO_SETUP' }, { type: 'SET_PLAYERS', players: players(n) }))
    expect(setup(0)).toBe('0 jugadores')
    expect(setup(1)).toBe('1 jugador')
    expect(setup(5)).toBe('5 jugadores')
  })

  it('primera vuelta: avance del reparto, las pistas y los votos; la tarjeta abierta no cambia nada', () => {
    const s = start()
    expect(walk(s, against(s, 'p0')).labels).toEqual([
      ...times(5, (i) => [`Reparto · ${i} de 5`, `Reparto · ${i} de 5`]), // turno y tarjeta
      'Reparto listo',
      ...times(5, (i) => [`Vuelta 1 · Pista ${i} de 5`]),
      ...times(5, (i) => [`Vuelta 1 · Voto ${i} de 5`, `Vuelta 1 · Voto ${i} de 5`]), // turno y cuadrícula
      'Vuelta 1 · Resultado',
    ])
  })

  it('segunda vuelta: el expulsado ya no cuenta; al final, Fin de la ronda', () => {
    const s = start()
    const victim = byRole(s, 'inocente')
    const first = walk(s, against(s, victim))
    const second = walk(next(first.s), against(first.s, byRole(first.s, 'impostor')))
    expect(second.labels[0]).toBe('Vuelta 2 · Pista 1 de 4')
    expect(second.labels).toContain('Vuelta 2 · Pista 4 de 4')
    expect(second.labels).toContain('Vuelta 2 · Voto 4 de 4')
    expect(second.labels).not.toContain('Vuelta 2 · Voto 5 de 5')
    expect(second.labels.at(-1)).toBe('Vuelta 2 · Resultado')
    expect(statusLabel(next(second.s))).toBe('Fin de la ronda')
  })

  it.each(['sin-impostores', 'todos-impostores', 'uno-contra-todos', 'caos', 'broma'] as const)(
    'privacidad: en %s la isla dice exactamente lo mismo que en una ronda normal',
    (kind) => {
      const vote = (voter: PlayerId) => (voter === 'p0' ? 'p1' : 'p0')
      expect(walk(start(kind), vote).labels).toEqual(walk(start(), vote).labels)
    },
  )
})
