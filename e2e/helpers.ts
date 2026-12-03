import { expect, type Page } from '@playwright/test'
import type { GameState, Phase, RoundKind } from '../src/game/types'

export const NAMES4 = ['Ana', 'Beto', 'Carla', 'Diego']
export const main = (page: Page) => page.locator('main')

/** Estado del juego vía window.__impostorDebug (solo con VITE_E2E=1). */
export const state = (page: Page) => page.evaluate(() => window.__impostorDebug!.state)
export const phase = async (page: Page): Promise<Phase> => (await state(page)).phase

/** Botón principal del dock, ya armado (ignora toques en sus primeros 300 ms). */
export const next = (page: Page) => page.locator('.dock [data-armed]').first().click()

declare global { interface Window { __vib?: { p: string; t: number }[] } }

/**
 * Simulacro de navigator.vibrate que anota cada patrón y su instante. Se instala con
 * page.addInitScript(mockVibrate): web-haptics decide si hay vibración al cargar la app.
 */
export function mockVibrate() {
  const log: { p: string; t: number }[] = []
  window.__vib = log
  Object.defineProperty(navigator, 'vibrate', {
    configurable: true,
    value: (p: VibratePattern) => { log.push({ p: JSON.stringify(p), t: performance.now() }); return true },
  })
}
export const vibrationLog = (page: Page) => page.evaluate(() => window.__vib ?? [])
export const vibrations = async (page: Page) => (await vibrationLog(page)).map((v) => v.p)

/** Isla de estado: la píldora y su texto. */
export const pill = (page: Page) => page.getByRole('button', { name: /^Menú/ })
export const islaText = (page: Page) => page.locator('.isla-pastilla').textContent()

/** Abre la isla y toca una de sus acciones (Sonido, Reglas, Reiniciar). */
export async function menu(page: Page, action: string) {
  await pill(page).click()
  await page.locator('#isla-acciones').getByRole('button', { name: action }).click()
}

/** Roles de la ronda por nombre: { impostores, inocentes }. */
export async function roles(page: Page) {
  const s = await state(page)
  const name = (id: string) => s.players.find((p) => p.id === id)!.name
  const seats = s.round!.seats
  return {
    impostores: seats.filter((x) => x.role === 'impostor').map((x) => name(x.playerId)),
    inocentes: seats.filter((x) => x.role === 'inocente').map((x) => name(x.playerId)),
    vivos: seats.filter((x) => x.alive).map((x) => name(x.playerId)),
  }
}

/** Carga los nombres por la UI y arranca con semilla y tipo fijos. */
export async function startRound(page: Page, { names = NAMES4, seed = 1, forceKind }: { names?: string[]; seed?: number; forceKind?: RoundKind } = {}) {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.getByRole('button', { name: 'Jugar' }).click()
  const add = page.getByRole('textbox', { name: 'Agregar jugador' })
  for (const n of names) { await add.fill(n); await add.press('Enter') }
  await expect(page.getByRole('button', { name: 'Empezar' })).toBeEnabled()
  await page.evaluate(({ seed, forceKind }) => window.__impostorDebug!.dispatch({ type: 'START_ROUND', seed, forceKind }), { seed, forceKind })
  await expect.poll(async () => (await state(page)).round?.seed).toBe(seed)
}

/** Busca una semilla cuya ronda cumpla `ok` (vuelve a Setup y reintenta). */
export async function startRoundWhere(page: Page, opts: { names?: string[]; forceKind?: RoundKind }, ok: (s: GameState) => boolean) {
  await startRound(page, opts)
  for (let seed = 1; seed < 500; seed++) {
    await page.evaluate(([seed, forceKind]) => {
      const d = window.__impostorDebug!
      d.dispatch({ type: 'NEW_GAME' })
      d.dispatch({ type: 'START_ROUND', seed, forceKind })
    }, [seed, opts.forceKind] as const)
    await expect.poll(async () => (await state(page)).round?.seed).toBe(seed)
    if (ok(await state(page))) return seed
  }
  throw new Error('Ninguna semilla cumple la condición')
}

/** Reparto completo: turno → tarjeta → siguiente, hasta "Todos vieron su tarjeta" → Empezar. */
export async function revealAll(page: Page, onCard?: (player: string, text: string) => void) {
  while ((await phase(page)).name === 'reveal') {
    const turn = (await page.locator('h1').innerText()).trim()
    await next(page)
    const card = page.locator('.boleto')
    await expect(card).toBeVisible()
    onCard?.(turn, (await card.innerText()).trim())
    await next(page)
  }
  await expect(page.getByRole('heading', { name: 'Todos vieron su tarjeta' })).toBeVisible()
  await next(page)
  await expect.poll(async () => (await phase(page)).name).toBe('clues')
}

/** Una vuelta de pistas completa, hasta la pantalla de voto. */
export async function playVuelta(page: Page) {
  while ((await phase(page)).name === 'clues') {
    const before = JSON.stringify(await phase(page))
    await next(page)
    await expect.poll(async () => JSON.stringify(await phase(page))).not.toBe(before)
  }
  expect((await phase(page)).name).toBe('vote')
}

/** Cada votante (por nombre) vota a su objetivo (por nombre). Termina en result. */
export async function voteAll(page: Page, targetFor: (voter: string) => string, onGrid?: () => Promise<void>) {
  while ((await phase(page)).name === 'vote') {
    const s = await state(page)
    const p = s.phase as Extract<Phase, { name: 'vote' }>
    const voter = s.players.find((x) => x.id === s.round!.seats[p.index].playerId)!.name
    await next(page) // "Turno de votar" → cuadrícula
    await onGrid?.()
    const tile = page.locator('main [aria-pressed]').filter({ hasText: new RegExp(`^${targetFor(voter)}$`, 'i') })
    await tile.click()
    await next(page) // Confirmar voto
    await expect.poll(async () => JSON.stringify(await phase(page))).not.toBe(JSON.stringify(p))
  }
  expect((await phase(page)).name).toBe('result')
}

/** Vuelta completa en la que todos votan a `target` (y `target` vota a otro vivo). */
export async function expel(page: Page, target: string) {
  const { vivos } = await roles(page)
  const other = vivos.find((n) => n !== target)!
  await playVuelta(page)
  await voteAll(page, (voter) => (voter === target ? other : target))
}

/** Estructura de la pantalla sin textos: etiquetas y clases. Dos pantallas que solo difieren en nombres y palabras dan lo mismo. */
export const skeleton = (page: Page) => page.evaluate(() => {
  const walk = (el: Element): string => `${el.tagName}.${el.getAttribute('class') ?? ''}[${[...el.children].map(walk).join(',')}]`
  return walk(document.getElementById('root')!)
})
