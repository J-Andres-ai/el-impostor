import { expect, test } from '@playwright/test'
import { islaText, menu, next, phase, pill, startRound } from './helpers'

test('isla de estado: muestra el avance y su menú se cierra sin salir de la ronda', async ({ page }) => {
  await startRound(page)
  await expect.poll(() => islaText(page)).toBe('Reparto · 1 de 4')
  await next(page)
  await expect(page.locator('.boleto')).toBeVisible()
  expect(await islaText(page)).toBe('Reparto · 1 de 4') // abrir la tarjeta no cambia la isla
  const before = await phase(page)
  const acciones = page.locator('#isla-acciones')

  // Abrir: aparecen Sonido, Vibración, Reglas y Reiniciar.
  await pill(page).click()
  await expect(pill(page)).toHaveAttribute('aria-expanded', 'true')
  await expect(acciones.getByRole('button')).toHaveText(['Sonido', 'Vibración', 'Reglas', 'Reiniciar'])

  // Tocar fuera la cierra y no hace nada más.
  await page.mouse.click(8, 500)
  await expect(pill(page)).toHaveAttribute('aria-expanded', 'false')
  // Cerrada, sus acciones quedan inertes: ni toque ni teclado las alcanzan.
  await expect(acciones).toHaveAttribute('inert', '')
  expect(await acciones.getByRole('button', { name: 'Reiniciar' }).evaluate((b: HTMLElement) => { b.focus(); return document.activeElement === b })).toBe(false)
  expect(await phase(page)).toEqual(before)

  // Escape la cierra y devuelve el foco a la píldora.
  await pill(page).click()
  await page.keyboard.press('Escape')
  await expect(pill(page)).toHaveAttribute('aria-expanded', 'false')
  await expect(pill(page)).toBeFocused()

  // Atrás del celular: con la isla abierta solo la cierra; con ella cerrada, pide confirmar la salida.
  await pill(page).click()
  await page.goBack()
  await expect(pill(page)).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.goBack()
  await expect(page.getByRole('heading', { name: '¿Salir de la ronda?' })).toBeVisible()
  await page.getByRole('button', { name: 'Seguir jugando' }).click()
  expect(await phase(page)).toEqual(before)

  // Sonido: se silencia desde la isla y la preferencia se guarda.
  await menu(page, 'Sonido')
  await expect(acciones.getByRole('button', { name: 'Sonido' })).toHaveAttribute('aria-pressed', 'false')
  expect(await page.evaluate(() => localStorage.getItem('impostor:sonido'))).toBe('off')
})
