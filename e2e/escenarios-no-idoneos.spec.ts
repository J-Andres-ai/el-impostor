import { expect, test, type Page } from '@playwright/test'
import type { RoundKind } from '../src/game/types'
import { NAMES4, expel, islaText, menu, mockVibrate, next, phase, playVuelta, revealAll, roles, skeleton as skeletonOf, startRound, state, vibrationLog, voteAll, main } from './helpers'

const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)

test('recargar en cada fase conserva la partida y oculta la tarjeta', async ({ page }) => {
  await startRound(page, { forceKind: 'normal' })
  const reloadKeeps = async () => {
    const before = await phase(page)
    await page.reload()
    await expect.poll(() => phase(page)).toEqual(before)
  }
  await reloadKeeps() // turno de reparto
  const turn = (await page.locator('h1').textContent())!
  await next(page)
  await expect(page.locator('.boleto')).toBeVisible()
  await page.reload()
  await expect(page.locator('.boleto')).toHaveCount(0)
  await expect(page.locator('h1')).toHaveText(turn)
  expect(await phase(page)).toEqual({ name: 'reveal', index: 0, showing: false })
  await revealAll(page)
  await reloadKeeps() // pistas
  await playVuelta(page)
  await reloadKeeps() // turno de votar
  const { impostores } = await roles(page)
  await expel(page, impostores[0])
  await reloadKeeps() // resultado
  await expect(main(page)).toContainText('Era impostor.')
  await next(page)
  await reloadKeeps() // fin
  await expect(page.getByRole('heading', { name: 'Ganan los inocentes' })).toBeVisible()
})

test('cinco empates seguidos: nadie sale y la palabra no cambia', async ({ page }) => {
  await startRound(page, { forceKind: 'normal' })
  await revealAll(page)
  const words = (await state(page)).round!.seats.map((s) => s.word)
  const tie: Record<string, string> = { Ana: 'Beto', Beto: 'Ana', Carla: 'Beto', Diego: 'Ana' }
  for (let vuelta = 1; vuelta <= 5; vuelta++) {
    await expect(main(page)).toContainText(`Vuelta ${vuelta}`)
    await playVuelta(page)
    await voteAll(page, (voter) => tie[voter])
    await expect(page.getByRole('heading', { name: 'Empate: nadie sale' })).toBeVisible()
    await next(page)
  }
  const s = await state(page)
  expect(s.round!.vuelta).toBe(6)
  expect(s.round!.history).toHaveLength(5)
  expect(s.round!.seats.every((x) => x.alive)).toBe(true)
  expect(s.round!.seats.map((x) => x.word)).toEqual(words)
})

test('no se puede empezar con 3 jugadores, nombres vacíos ni repetidos', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.getByRole('button', { name: 'Jugar' }).click()
  const add = page.getByRole('textbox', { name: 'Agregar jugador' })
  const empezar = page.getByRole('button', { name: 'Empezar' })
  for (const n of ['Ana', 'Beto', 'Carla']) { await add.fill(n); await add.press('Enter') }
  await expect(empezar).toBeDisabled()
  await expect(page.getByText('Falta 1 jugador')).toBeVisible()
  await add.fill('ána'); await add.press('Enter')
  await expect(page.getByText('Ya hay alguien con ese nombre.')).toHaveCount(1) // se marca el repetido, no el original
  await expect(empezar).toBeDisabled()
  await page.getByRole('textbox', { name: 'Jugador 4' }).fill('   ')
  await expect(page.getByText('Escribe un nombre.')).toBeVisible()
  await expect(empezar).toBeDisabled()
  await page.getByRole('textbox', { name: 'Jugador 4' }).fill('Diego')
  await expect(empezar).toBeEnabled()
  await empezar.click()
  await expect.poll(async () => (await phase(page)).name).toBe('reveal')
})

test('doble toque en Siguiente durante el reparto no salta a nadie', async ({ page }) => {
  await startRound(page)
  await page.locator('.dock [data-armed]').dblclick()
  await expect.poll(() => phase(page)).toEqual({ name: 'reveal', index: 0, showing: true })
  await page.locator('.dock [data-armed]').dblclick()
  await expect.poll(() => phase(page)).toEqual({ name: 'reveal', index: 1, showing: false })
})

test('Atrás del navegador a mitad del reparto pide confirmación', async ({ page }) => {
  await startRound(page)
  await next(page)
  const before = await phase(page)
  await page.goBack()
  await expect(page.getByRole('heading', { name: '¿Salir de la ronda?' })).toBeVisible()
  await page.getByRole('button', { name: 'Seguir jugando' }).click()
  expect(await phase(page)).toEqual(before)
  await page.goBack()
  await page.getByRole('button', { name: 'Salir' }).click()
  await expect.poll(async () => (await phase(page)).name).toBe('home')
})

for (const [option, expected] of [['Otra ronda (mismos jugadores)', 'reveal'], ['Nueva partida', 'setup']] as const) {
  test(`Reiniciar a mitad de la votación: ${option}`, async ({ page }) => {
    await startRound(page)
    await revealAll(page)
    await playVuelta(page)
    await next(page) // cuadrícula
    await menu(page, 'Reiniciar')
    await page.getByRole('button', { name: option }).click()
    await expect.poll(async () => (await phase(page)).name).toBe(expected)
    const s = await state(page)
    expect(s.players.map((p) => p.name)).toEqual(NAMES4)
    if (expected === 'reveal') expect(s.round!.history).toHaveLength(0)
    else expect(s.round).toBeNull()
  })
}

test('celular en horizontal: nada se desborda y la tarjeta cabe sobre el dock', async ({ page }) => {
  const { width, height } = page.viewportSize()!
  await page.setViewportSize({ width: Math.max(width, height), height: Math.min(width, height) })
  await startRound(page, { forceKind: 'caos' })
  expect(await noOverflow(page)).toBe(true)
  await next(page)
  const card = await page.locator('.boleto').boundingBox()
  const dock = await page.locator('.dock').boundingBox()
  expect(card!.y + card!.height).toBeLessThanOrEqual(dock!.y + 1)
  expect(await noOverflow(page)).toBe(true)
  await next(page)
  await revealAll(page)
  expect(await noOverflow(page)).toBe(true)
  await playVuelta(page)
  await next(page)
  expect(await noOverflow(page)).toBe(true)
})

/** Recorre reparto, pistas, voto y resultado guardando la estructura (sin textos) de cada pantalla y el texto de la isla. */
async function walk(page: Page, forceKind: RoundKind) {
  await startRound(page, { seed: 3, forceKind })
  const shots: Record<string, string[]> = { turno: [], tarjeta: [], pistas: [], votoTurno: [], voto: [], resultado: [] }
  const skeleton = async (p: Page) => `${await skeletonOf(p)} | isla: ${await islaText(p)}`
  while ((await phase(page)).name === 'reveal') {
    shots.turno.push(await skeleton(page))
    await next(page)
    await expect(page.locator('.boleto')).toBeVisible()
    shots.tarjeta.push(await skeleton(page))
    await next(page)
  }
  await next(page)
  shots.pistas.push(await skeleton(page))
  await playVuelta(page)
  shots.votoTurno.push(await skeleton(page))
  const { vivos } = await roles(page)
  await voteAll(page, (voter) => (voter === vivos[0] ? vivos[1] : vivos[0]), async () => { shots.voto.push(await skeleton(page)) })
  shots.resultado.push(await skeleton(page))
  // Suspenso: mismos tiempos de animación y mismas vibraciones (8 de los votos + la del anuncio).
  shots.suspenso = [await page.evaluate(() => [...document.querySelectorAll('.anuncio, .anuncio-fondo, .impacto')]
    .map((el) => { const c = getComputedStyle(el); return `${c.animationName} ${c.animationDuration} ${c.animationDelay}` }).join(' | '))]
  await expect.poll(async () => (await vibrationLog(page)).length).toBe(2 * NAMES4.length + 1)
  const log = await vibrationLog(page)
  shots.vibracion = log.map((v) => v.p)
  // La vibración del anuncio llega tras la pausa (900 ms desde el último Confirmar voto, más el render).
  const gap = log.at(-1)!.t - log.at(-2)!.t
  expect(gap, `${forceKind} · pausa de suspenso`).toBeGreaterThanOrEqual(900)
  expect(gap, `${forceKind} · pausa de suspenso`).toBeLessThan(2000)
  return shots
}

test('indistinguible: una ronda sorpresa se ve, suena a tiempo y vibra igual que una normal salvo nombres y palabras', async ({ page }) => {
  await page.addInitScript(mockVibrate)
  const normal = await walk(page, 'normal')
  // Dentro de una ronda normal, la tarjeta del impostor y la del inocente son idénticas.
  // (la isla sí avanza: 1 de 4, 2 de 4…; aquí se compara solo la estructura)
  expect(new Set(normal.tarjeta.map((x) => x.split(' | isla: ')[0])).size).toBe(1)
  for (const kind of ['sin-impostores', 'todos-impostores', 'uno-contra-todos', 'caos', 'broma'] as const) {
    const other = await walk(page, kind)
    for (const screen of ['turno', 'tarjeta', 'pistas', 'votoTurno', 'voto', 'suspenso', 'vibracion'] as const) {
      expect(other[screen], `${kind} · ${screen}`).toEqual(normal[screen]) // turno a turno
    }
  }
})
