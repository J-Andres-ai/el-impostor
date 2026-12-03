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

  it('JSON corrupto o sin jugadores legibles devuelve null', () => {
    store.set(STORAGE_KEY, '{nope')
    expect(load()).toBeNull()
    store.set(STORAGE_KEY, JSON.stringify({ version: 9, players: 'x' }))
    expect(load()).toBeNull()
  })
})
