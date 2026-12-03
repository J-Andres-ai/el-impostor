import { expect, test } from '@playwright/test'

// Build de producción: sin __impostorDebug, todo por la UI.
test('sin red tras la primera carga, la app carga y se juega', async ({ page, context }) => {
  // CSP (CN-006): se anota cualquier recurso bloqueado; al final no debe haber ninguno.
  await page.addInitScript(() => {
    const w = window as typeof window & { __csp?: string[] }
    document.addEventListener('securitypolicyviolation', (e) => (w.__csp ??= []).push(`${e.violatedDirective} ${e.blockedURI}`))
  })
  await page.goto('./')
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1)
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

  // Diálogo de reglas: Radix inserta un <style> al bloquear el scroll (lo permite la CSP).
  await page.getByRole('button', { name: /^Menú/ }).click()
  await page.locator('#isla-acciones').getByRole('button', { name: 'Reglas' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await page.evaluate(() => (window as typeof window & { __csp?: string[] }).__csp ?? [])).toEqual([])
})
