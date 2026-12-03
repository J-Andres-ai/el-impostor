import { expect, test, type Page } from '@playwright/test'
import { expel, menu, mockVibrate, next, phase, revealAll, roles, startRound, vibrations } from './helpers'

// Lo que web-haptics le pasa a navigator.vibrate en cada momento (simula la intensidad con pulsos).
const ELEGIR = '[2,6]' // selection: muy suave
const CONFIRMAR = '[6,9]' // light: suave
const ANUNCIO = '[14,6,4,1]' // medium
const FINAL = '[10,10,5,65,40]' // success

test.beforeEach(({ page }) => page.addInitScript(mockVibrate))

/** Una vuelta de pistas en la que todos votan al impostor. Termina en Result. */
const voteOutImpostor = async (page: Page) => expel(page, (await roles(page)).impostores[0])

test('vibra solo al elegir, al confirmar, en el anuncio y en el final; nunca en el reparto ni en las pistas', async ({ page }) => {
  await startRound(page)
  await revealAll(page)
  expect(await vibrations(page)).toEqual([]) // reveal y reveal-done: ni una vibración
  await voteOutImpostor(page)
  // Log exacto: las pistas y los Siguiente no vibraron. La pausa del anuncio la mide el E2E de indistinguibilidad.
  const votes = Array.from({ length: 4 }, () => [ELEGIR, CONFIRMAR]).flat()
  await expect.poll(() => vibrations(page)).toEqual([...votes, ANUNCIO])

  await next(page)
  await expect.poll(async () => (await phase(page)).name).toBe('end')
  await expect.poll(() => vibrations(page)).toEqual([...votes, ANUNCIO, FINAL])
})

test('con Vibración apagada no vibra nunca, y el interruptor sobrevive a recargar', async ({ page }) => {
  await startRound(page)
  // Locator por CSS: con la isla cerrada sus acciones son inertes y no salen por rol.
  const toggle = page.locator('#isla-acciones button', { hasText: 'Vibración' })
  await expect(toggle).toHaveAttribute('aria-pressed', 'true') // activada por defecto
  await menu(page, 'Vibración')
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  expect(await page.evaluate(() => localStorage.getItem('impostor:vibracion'))).toBe('off')
  await page.reload()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')

  await revealAll(page)
  await voteOutImpostor(page)
  await page.waitForTimeout(1200) // deja pasar la pausa de suspenso: el anuncio tampoco vibra
  await next(page)
  await expect.poll(async () => (await phase(page)).name).toBe('end')
  await page.waitForTimeout(300)
  expect(await vibrations(page)).toEqual([])
})
