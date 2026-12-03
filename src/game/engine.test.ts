import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkEnd, initialState, nameErrors, reducer, resolveVote, type Action } from '@/game/engine'
import type { GameState, PlayerId, Round, RoundKind } from '@/game/types'

const names = (n: number) => ['Ana', 'Beto', 'Carla', 'Diego', 'Eva', 'Fito', 'Gina', 'Hugo', 'Iris'].slice(0, n)
const players = (n: number) => names(n).map((name, i) => ({ id: `p${i}`, name }))

const apply = (s: GameState, ...actions: Action[]) => actions.reduce(reducer, s)
const next = (s: GameState) => reducer(s, { type: 'NEXT', expect: s.phase })

function start(n: number, forceKind: RoundKind = 'normal', seed = 1): GameState {
  return apply(initialState, { type: 'GO_SETUP' }, { type: 'SET_PLAYERS', players: players(n) }, { type: 'START_ROUND', seed, forceKind })
}

/** Busca una semilla con el número pedido de impostores (normal/Caos). */
function startWith(n: number, impostors: number, kind: RoundKind = 'normal'): GameState {
  for (let seed = 0; seed < 5000; seed++) {
    const s = start(n, kind, seed)
    if (ids(s, 'impostor').length === impostors) return s
  }
  throw new Error('sin semilla')
}

const ids = (s: GameState, role: 'impostor' | 'inocente') =>
  s.round!.seats.filter((x) => x.role === role && x.alive).map((x) => x.playerId)

/** Avanza reparto y pistas hasta la primera pantalla de voto. */
function toVote(s: GameState): GameState {
  while (s.phase.name !== 'vote') s = next(s)
  return s
}

/** Todos los vivos votan según `target(voter)`; deja la app en result. */
function voteAll(s: GameState, target: (voter: PlayerId) => PlayerId): GameState {
  s = toVote(s)
  while (s.phase.name === 'vote') {
    const voter = s.round!.seats[s.phase.index].playerId
    s = next(s)
    s = apply(s, { type: 'SELECT_VOTE', targetId: target(voter) }, { type: 'CONFIRM_VOTE', expect: s.phase })
  }
  return s
}

/** Expulsa a `victim` (todos votan por él; él vota por otro vivo). */
function expel(s: GameState, victim: PlayerId): GameState {
  const other = s.round!.seats.find((x) => x.alive && x.playerId !== victim)!.playerId
  return voteAll(s, (v) => (v === victim ? other : victim))
}

const lastRecord = (s: GameState) => s.round!.history.at(-1)!

afterEach(() => vi.unstubAllEnvs())

describe('setup', () => {
  it('GO_SETUP solo desde home', () => {
    const s = reducer(initialState, { type: 'GO_SETUP' })
    expect(s.phase).toEqual({ name: 'setup' })
    expect(reducer(s, { type: 'GO_SETUP' })).toBe(s)
  })

  it('SET_PLAYERS guarda nombres y rechaza más de 15 o nombres de más de 20', () => {
    const s = reducer(initialState, { type: 'GO_SETUP' })
    expect(reducer(s, { type: 'SET_PLAYERS', players: players(4) }).players).toHaveLength(4)
    const many = Array.from({ length: 16 }, (_, i) => ({ id: `x${i}`, name: `N${i}` }))
    expect(reducer(s, { type: 'SET_PLAYERS', players: many })).toBe(s)
    expect(reducer(s, { type: 'SET_PLAYERS', players: [{ id: 'a', name: 'x'.repeat(21) }] })).toBe(s)
    expect(reducer(initialState, { type: 'SET_PLAYERS', players: players(4) })).toBe(initialState)
  })

  it('nameErrors marca vacíos y repetidos sin distinguir mayúsculas ni tildes', () => {
    const errs = nameErrors([{ id: 'a', name: 'Ana' }, { id: 'b', name: ' ÁNA ' }, { id: 'c', name: '  ' }, { id: 'd', name: 'Beto' }])
    expect(errs).toEqual({ b: 'repetido', c: 'vacio' })
  })

  it('SET_CATEGORIES exige al menos una y TOGGLE_SURPRISES invierte', () => {
    const s = reducer(initialState, { type: 'GO_SETUP' })
    expect(reducer(s, { type: 'SET_CATEGORIES', categories: [] })).toBe(s)
    expect(reducer(s, { type: 'SET_CATEGORIES', categories: ['peru'] }).categories).toEqual(['peru'])
    expect(reducer(s, { type: 'TOGGLE_SURPRISES' }).surprisesEnabled).toBe(true)
    expect(reducer(initialState, { type: 'TOGGLE_SURPRISES' })).toBe(initialState)
    expect(reducer(initialState, { type: 'SET_CATEGORIES', categories: ['peru'] })).toBe(initialState)
  })

  it('START_ROUND exige 4 nombres válidos y recorta espacios', () => {
    const s = apply(initialState, { type: 'GO_SETUP' }, { type: 'SET_PLAYERS', players: players(3) })
    expect(reducer(s, { type: 'START_ROUND' })).toBe(s)
    const dup = reducer(s, { type: 'SET_PLAYERS', players: [...players(3), { id: 'z', name: 'ana' }] })
    expect(reducer(dup, { type: 'START_ROUND' })).toBe(dup)
    const ok = reducer(s, { type: 'SET_PLAYERS', players: [...players(3), { id: 'z', name: '  Zoe ' }] })
    const r = reducer(ok, { type: 'START_ROUND' })
    expect(r.phase).toEqual({ name: 'reveal', index: 0, showing: false })
    expect(r.players.at(-1)!.name).toBe('Zoe')
    expect(r.round!.kind).toBe('normal')
  })

  it('seed y forceKind se ignoran fuera de dev y E2E', () => {
    vi.stubEnv('DEV', false)
    vi.stubEnv('VITE_E2E', '0')
    const a = start(6, 'todos-impostores', 7)
    expect(a.round!.kind).toBe('normal')
    vi.stubEnv('VITE_E2E', '1')
    expect(start(6, 'todos-impostores', 7).round!.kind).toBe('todos-impostores')
  })
})

describe('reparto, pistas y toques dobles', () => {
  it('alterna turno y tarjeta, y termina en reveal-done', () => {
    let s = start(4)
    const seen: string[] = []
    while (s.phase.name === 'reveal') { seen.push(`${s.phase.index}${s.phase.showing ? 'T' : 't'}`); s = next(s) }
    expect(seen).toEqual(['0t', '0T', '1t', '1T', '2t', '2T', '3t', '3T'])
    expect(s.phase).toEqual({ name: 'reveal-done' })
  })

  it('un toque doble (expect viejo) no salta a nadie', () => {
    const s = start(4)
    const once = next(s)
    expect(reducer(once, { type: 'NEXT', expect: s.phase })).toBe(once)
  })

  it('NEXT sin ronda o en setup no hace nada', () => {
    const s = reducer(initialState, { type: 'GO_SETUP' })
    expect(reducer(s, { type: 'NEXT', expect: s.phase })).toBe(s)
  })

  it('las pistas siguen clueOrder, saltan expulsados y pasan a votar', () => {
    let s = start(5)
    while (s.phase.name !== 'clues') s = next(s)
    const order: PlayerId[] = []
    while (s.phase.name === 'clues') { order.push(s.round!.clueOrder[s.phase.index]); s = next(s) }
    expect(order).toEqual(s.round!.clueOrder)
    expect(s.phase).toEqual({ name: 'vote', index: 0, picking: false, selected: null })

    const victim = s.round!.clueOrder[0]
    s = expel(s, victim)
    s = next(s) // result → clues
    expect(s.round!.vuelta).toBe(2)
    const second: PlayerId[] = []
    while (s.phase.name === 'clues') { second.push(s.round!.clueOrder[s.phase.index]); s = next(s) }
    expect(second).toEqual(s.round!.clueOrder.filter((id) => id !== victim))
  })
})

describe('votación', () => {
  it('no se puede votar a uno mismo ni a un expulsado, y confirmar exige selección', () => {
    let s = toVote(start(5))
    s = next(s) // picking
    const me = s.round!.seats[0].playerId
    expect(reducer(s, { type: 'SELECT_VOTE', targetId: me })).toBe(s)
    expect(reducer(s, { type: 'SELECT_VOTE', targetId: 'nadie' })).toBe(s)
    expect(reducer(s, { type: 'CONFIRM_VOTE', expect: s.phase })).toBe(s)
    expect(reducer(s, { type: 'NEXT', expect: s.phase })).toBe(s)
    expect(reducer(initialState, { type: 'SELECT_VOTE', targetId: 'p1' })).toBe(initialState)

    const s2 = next(expel(toVote(start(5)), 'p1')) // p1 fuera
    let v = toVote(s2)
    expect(v.round!.seats[v.phase.name === 'vote' ? v.phase.index : -1].playerId).toBe('p0')
    v = next(v)
    expect(reducer(v, { type: 'SELECT_VOTE', targetId: 'p1' })).toBe(v)
  })

  it('el voto se limpia antes del siguiente votante y los expulsados no votan', () => {
    let s = next(expel(start(6), 'p2'))
    s = next(toVote(s))
    s = apply(s, { type: 'SELECT_VOTE', targetId: 'p3' })
    const confirmed = reducer(s, { type: 'CONFIRM_VOTE', expect: s.phase })
    expect(confirmed.phase).toEqual({ name: 'vote', index: 1, picking: false, selected: null })
    expect(reducer(confirmed, { type: 'CONFIRM_VOTE', expect: s.phase })).toBe(confirmed) // doble toque
    const done = voteAll(confirmed, (v) => (v === 'p3' ? 'p0' : 'p3'))
    expect(Object.keys(lastRecord(done).votes)).not.toContain('p2')
    expect(Object.keys(lastRecord(done).votes)).toHaveLength(5)
  })

  it('una votación completa produce el VoteRecord correcto', () => {
    const s = expel(start(4), 'p3')
    const rec = lastRecord(s)
    expect(rec.vuelta).toBe(1)
    expect(rec.tally).toEqual({ p3: 3, p0: 1 })
    expect(rec.votes).toEqual({ p0: 'p3', p1: 'p3', p2: 'p3', p3: 'p0' })
    expect(rec.expelled).toBe('p3')
    expect(s.round!.seats[3].alive).toBe(false)
    expect(s.round!.pendingVotes).toEqual({})
    expect(s.phase).toEqual({ name: 'result' })
  })

  it('empate: nadie sale, otra vuelta con la misma palabra; 3 empates seguidos', () => {
    let s = start(4)
    const word = s.round!.seats.find((x) => x.word)!.word
    for (let i = 1; i <= 3; i++) {
      // 2 votos para p0 y 2 para p1: empate
      s = voteAll(s, (v) => ({ p0: 'p1', p1: 'p0', p2: 'p1', p3: 'p0' })[v]!)
      const rec = lastRecord(s)
      expect(rec.announcement).toBe('empate')
      expect(rec.expelled).toBeNull()
      expect(rec.vuelta).toBe(i)
      s = next(s)
      expect(s.phase.name).toBe('clues')
      expect(s.round!.vuelta).toBe(i + 1)
    }
    expect(s.round!.seats.every((x) => x.alive)).toBe(true)
    expect(s.round!.seats.find((x) => x.word)!.word).toBe(word)
    expect(s.round!.history).toHaveLength(3)
  })
})

describe('finales por tipo de ronda', () => {
  it('normal: ganan los inocentes al expulsar al impostor', () => {
    let s = startWith(5, 1)
    s = expel(s, ids(s, 'impostor')[0])
    expect(lastRecord(s).announcement).toBe('era-impostor')
    s = next(s)
    expect(s.phase).toEqual({ name: 'end', winner: { type: 'inocentes' } })
  })

  it('normal: ganan los impostores al igualar en número', () => {
    let s = startWith(4, 1)
    const imp = ids(s, 'impostor')[0]
    s = expel(s, ids(s, 'inocente')[0])
    expect(lastRecord(s).announcement).toBe('no-era-impostor')
    s = next(expel(next(s), ids(s, 'inocente')[0]))
    expect(s.phase).toEqual({ name: 'end', winner: { type: 'impostores', survivors: [imp] } })
  })

  it.each([2, 3])('anuncia "quedan" con %i impostores', (k) => {
    let s = startWith(9, k)
    s = expel(s, ids(s, 'impostor')[0])
    expect(lastRecord(s).announcement).toBe('era-impostor-quedan')
    s = next(s)
    expect(s.phase.name).toBe('clues')
  })

  it('caos y broma terminan como una ronda normal', () => {
    let c = startWith(6, 1, 'caos')
    c = next(expel(c, ids(c, 'impostor')[0]))
    expect(c.phase).toEqual({ name: 'end', winner: { type: 'inocentes' } })
    let b = start(5, 'broma')
    b = next(expel(b, ids(b, 'impostor')[0]))
    expect(b.phase).toEqual({ name: 'end', winner: { type: 'inocentes' } })
  })

  it('sin impostores: "No era impostor" hasta quedar 2, sin ganador', () => {
    let s = start(4, 'sin-impostores')
    s = expel(s, 'p0')
    expect(lastRecord(s).announcement).toBe('no-era-impostor')
    s = next(s)
    expect(s.phase.name).toBe('clues')
    s = next(expel(s, 'p1'))
    expect(s.phase).toEqual({ name: 'end', winner: { type: 'nadie' } })
  })

  it('todos impostores: "quedan" en cada expulsión, termina con 2 vivos', () => {
    let s = start(4, 'todos-impostores')
    s = expel(s, 'p0')
    expect(lastRecord(s).announcement).toBe('era-impostor-quedan')
    s = next(expel(next(s), 'p1'))
    expect(lastRecord(s).announcement).toBe('era-impostor-quedan')
    expect(s.phase).toEqual({ name: 'end', winner: { type: 'nadie' } })
  })

  it('uno contra todos: gana el inocente si llega a 1 contra 1', () => {
    let s = start(4, 'uno-contra-todos')
    const ino = ids(s, 'inocente')[0]
    const [a, b] = ids(s, 'impostor')
    s = expel(s, a)
    expect(lastRecord(s).announcement).toBe('era-impostor-quedan')
    s = next(expel(next(s), b))
    expect(s.phase).toEqual({ name: 'end', winner: { type: 'inocente-solitario', playerId: ino } })
  })

  it('uno contra todos: si expulsan al inocente ganan los impostores vivos', () => {
    let s = start(5, 'uno-contra-todos')
    s = next(expel(s, ids(s, 'inocente')[0]))
    expect(s.phase.name).toBe('end')
    expect(s.phase.name === 'end' && s.phase.winner).toEqual({ type: 'impostores', survivors: ids(s, 'impostor') })
  })

  it('checkEnd y resolveVote sueltos', () => {
    const r = start(6, 'sin-impostores').round as Round
    expect(checkEnd(r)).toBeNull()
    expect(resolveVote({ ...r, pendingVotes: {} }).announcement).toBe('empate')
  })
})

describe('reinicios', () => {
  it('RESTART_ROUND sortea otra ronda con los mismos jugadores; sin ronda no hace nada', () => {
    const s = toVote(start(5))
    const r = reducer(s, { type: 'RESTART_ROUND' })
    expect(r.phase).toEqual({ name: 'reveal', index: 0, showing: false })
    expect(r.players).toEqual(s.players)
    expect(r.round).not.toBe(s.round)
    expect(reducer(initialState, { type: 'RESTART_ROUND' })).toBe(initialState)
  })

  it('NEW_GAME vuelve a setup conservando nombres y categorías; GO_HOME a home', () => {
    const s = apply(start(5), { type: 'SET_CATEGORIES', categories: ['peru'] })
    const g = reducer(s, { type: 'NEW_GAME' })
    expect(g.phase).toEqual({ name: 'setup' })
    expect(g.round).toBeNull()
    expect(g.players).toEqual(s.players)
    const h = reducer(s, { type: 'GO_HOME' })
    expect(h.phase).toEqual({ name: 'home' })
    expect(h.round).toBeNull()
  })

  it('Otra ronda desde end', () => {
    let s = startWith(5, 1)
    s = next(expel(s, ids(s, 'impostor')[0]))
    expect(next(s)).toBe(s) // en end, Siguiente no existe
    const again = reducer(s, { type: 'START_ROUND' })
    expect(again.phase).toEqual({ name: 'reveal', index: 0, showing: false })
  })
})
