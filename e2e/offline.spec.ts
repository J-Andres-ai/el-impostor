import { expect, test } from '@playwright/test'

// Build de producción: sin __impostorDebug, todo por la UI.
test('sin red tras la primera carga, la app carga y se juega', async ({ page, context }) => {
  await page.goto('./')
  // Espera a que el service worker controle la página (precache completo).
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: /El\s*Impostor/i })).toBeVisible()
  expect(await page.evaluate(() => document.fonts.check('900 32px "Big Shoulders Variable"'))).toBe(true)

  await page.getByRole('button', { name: 'Jugar' }).click()
  const add = page.getByRole('textbox', { name: 'Agregar jugador' })
  for (const n of ['Ana', 'Beto', 'Carla', 'Diego']) { await add.fill(n); await add.press('Enter') }
  await page.getByRole('button', { name: 'Empezar' }).click()
  await page.locator('.dock [data-armed]').click()
  await expect(page.locator('.boleto')).toBeVisible()
})
