import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initialState, reducer, type Action } from '@/game/engine'
import { load, save, STORAGE_KEY } from '@/game/storage'
import type { GameState } from '@/game/types'

const store = new Map<string, string>()
beforeEach(() => {
  store.clear()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  })
})

const players = ['Ana', 'Beto', 'Carla', 'Diego'].map((name, i) => ({ id: `p${i}`, name }))
const play = (...actions: Action[]) => actions.reduce(reducer, initialState)
const midRound = (): GameState => {
  let s = play({ type: 'GO_SETUP' }, { type: 'SET_PLAYERS', players }, { type: 'START_ROUND', seed: 3 })
  while (s.phase.name !== 'clues') s = reducer(s, { type: 'NEXT', expect: s.phase })
  return reducer(s, { type: 'NEXT', expect: s.phase })
}

describe('storage', () => {
  it('una partida guardada con las categorías de antes (comida, perú…) usa las actuales y conserva la ronda', () => {
    const s = midRound()
    const old = { ...s, categories: ['comida', 'peru'], usedWords: { comida: ['Pizza'], peru: ['Combi'] } }
    store.set(STORAGE_KEY, JSON.stringify(old))
    const loaded = load()!
    expect(loaded.categories).toEqual(initialState.categories)
    expect(loaded.usedWords).toEqual(initialState.usedWords)
    expect(loaded.round).toEqual(s.round)
    expect(loaded.phase).toEqual(s.phase)
  })

  it('conserva la categoría vigente y sus palabras usadas, y repara una lista dañada', () => {
    const s = midRound()
    store.set(STORAGE_KEY, JSON.stringify({ ...s, categories: ['comida', 'todo'], usedWords: { todo: ['Goku'] } }))
    expect(load()!.categories).toEqual(['todo'])
    expect(load()!.usedWords).toEqual({ todo: ['Goku'] })
    store.set(STORAGE_KEY, JSON.stringify({ ...s, usedWords: { todo: 'roto' } }))
    expect(load()!.usedWords).toEqual({ todo: [] })
  })

  it('sin nada guardado devuelve null', () => {
    expect(load()).toBeNull()
  })

  it('ida y vuelta: una partida restaurada es igual a la original', () => {
    const s = midRound()
    save(s)
    expect(load()).toEqual(s)
  })

  it('reveal con la tarjeta visible se restaura oculta', () => {
    let s = play({ type: 'GO_SETUP' }, { type: 'SET_PLAYERS', players }, { type: 'START_ROUND' })
    s = reducer(s, { type: 'NEXT', expect: s.phase })
    expect(s.phase).toEqual({ name: 'reveal', index: 0, showing: true })
    save(s)
    expect(load()!.phase).toEqual({ name: 'reveal', index: 0, showing: false })
  })

  it('versión desconocida: arranca en home conservando los jugadores', () => {
    store.set(STORAGE_KEY, JSON.stringify({ ...midRound(), version: 2 }))
    expect(load()).toEqual({ ...initialState, players })
  })

  describe('partida que no se puede mostrar (alterada o rota): vuelve a home con los mismos jugadores', () => {
    type Patch = (s: GameState) => unknown
    const r = (s: GameState) => s.round!
    const dead = (s: GameState, id: string) => r(s).seats.map((seat) => (seat.playerId === id ? { ...seat, alive: false } : seat))
    const cases: [string, Patch][] = [
      ['fase desconocida', (s) => ({ ...s, phase: { name: 'hack' } })],
      ['sin fase', (s) => ({ ...s, phase: undefined })],
      ['categorías que no son lista', (s) => ({ ...s, categories: 'comida' })],
      ['palabras usadas nulas', (s) => ({ ...s, usedWords: null })],
      ['palabras usadas que no son objeto', (s) => ({ ...s, usedWords: 'x' })],
      ['ronda ausente en plena ronda', (s) => ({ ...s, round: null })],
      ['asientos que no son lista', (s) => ({ ...s, round: { ...r(s), seats: 'x' } })],
      ['orden de pistas que no es lista', (s) => ({ ...s, round: { ...r(s), clueOrder: null } })],
      ['historial que no es lista', (s) => ({ ...s, round: { ...r(s), history: {} } })],
      ['ronda sin asientos', (s) => ({ ...s, round: { ...r(s), seats: [] } })],
      ['asiento de alguien que no está en la lista', (s) => ({ ...s, round: { ...r(s), seats: [...r(s).seats, { playerId: 'x' }] } })],
      ['asiento nulo', (s) => ({ ...s, round: { ...r(s), seats: [null] } })],
      ['reparto fuera de rango', (s) => ({ ...s, phase: { name: 'reveal', index: 99, showing: false } })],
      ['reparto con índice no entero', (s) => ({ ...s, phase: { name: 'reveal', index: 0.5, showing: false } })],
      ['voto de alguien fuera de rango', (s) => ({ ...s, phase: { name: 'vote', index: 99, picking: false, selected: null } })],
      ['voto de alguien eliminado', (s) => ({
        ...s, round: { ...r(s), seats: dead(s, r(s).seats[0].playerId) },
        phase: { name: 'vote', index: 0, picking: false, selected: null },
      })],
      ['pista de alguien eliminado', (s) => ({
        ...s, round: { ...r(s), seats: dead(s, r(s).clueOrder[0]) }, phase: { name: 'clues', index: 0 },
      })],
      ['pista fuera de rango', (s) => ({ ...s, phase: { name: 'clues', index: 99 } })],
      ['pista con índice no entero', (s) => ({ ...s, phase: { name: 'clues', index: '0' } })],
      ['resultado sin votaciones', (s) => ({ ...s, phase: { name: 'result' }, round: { ...r(s), history: [] } })],
      ['final sin ganador', (s) => ({ ...s, phase: { name: 'end' } })],
      ['final con ganador desconocido', (s) => ({ ...s, phase: { name: 'end', winner: { type: 'yo' } } })],
    ]
    it.each(cases)('%s', (_, patch) => {
      store.set(STORAGE_KEY, JSON.stringify(patch(midRound())))
      expect(load()).toEqual({ ...initialState, players })
    })

    const record = { vuelta: 1, votes: {}, tally: {}, expelled: null, announcement: 'empate' }
    const valid: [string, Patch][] = [
      ['setup', (s) => ({ ...s, phase: { name: 'setup' }, round: null })],
      ['reveal-done', (s) => ({ ...s, phase: { name: 'reveal-done' } })],
      ['vote', (s) => ({ ...s, phase: { name: 'vote', index: 0, picking: true, selected: null } })],
      ['result', (s) => ({ ...s, phase: { name: 'result' }, round: { ...r(s), history: [record] } })],
      ['end', (s) => ({ ...s, phase: { name: 'end', winner: { type: 'inocentes' } } })],
    ]
    it.each(valid)('%s válida se restaura tal cual', (_, patch) => {
      const s = patch(midRound())
      store.set(STORAGE_KEY, JSON.stringify(s))
      expect(load()).toEqual(s)
    })
  })

  it('JSON corrupto o sin jugadores legibles devuelve null', () => {
    store.set(STORAGE_KEY, '{nope')
    expect(load()).toBeNull()
    store.set(STORAGE_KEY, JSON.stringify({ version: 9, players: 'x' }))
    expect(load()).toBeNull()
  })
})
