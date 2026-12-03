import { expect, test } from '@playwright/test'
import { expel, next, phase, revealAll, roles, startRound, startRoundWhere, state, main } from './helpers'

test('4 jugadores: expulsan al impostor y ganan los inocentes', async ({ page }) => {
  await startRound(page, { forceKind: 'normal' })
  await revealAll(page)
  const { impostores } = await roles(page)
  expect(impostores).toHaveLength(1)
  await expel(page, impostores[0])
  await expect(main(page)).toContainText('Era impostor.')
  await expect(main(page)).not.toContainText('Todavía quedan')
  await next(page)
  await expect(page.getByRole('heading', { name: 'Ganan los inocentes' })).toBeVisible()
  await expect(main(page)).not.toContainText('Esta ronda era')
})

test('el impostor puede dar la primera pista', async ({ page }) => {
  await startRoundWhere(page, { forceKind: 'normal' }, (s) =>
    s.round!.seats.find((x) => x.playerId === s.round!.clueOrder[0])!.role === 'impostor')
  await revealAll(page)
  const { impostores } = await roles(page)
  await expect(page.locator('h1')).toHaveText(new RegExp(impostores[0], 'i'))
})

test('ganan los impostores al igualar en número', async ({ page }) => {
  await startRound(page, { forceKind: 'normal' })
  await revealAll(page)
  const { inocentes } = await roles(page)
  await expel(page, inocentes[0])
  await expect(main(page)).toContainText('No era impostor.')
  await next(page)
  expect((await phase(page)).name).toBe('clues')
  await expect(main(page)).toContainText('Vuelta 2')
  await expel(page, inocentes[1])
  await next(page)
  await expect(page.getByRole('heading', { name: 'Ganan los impostores' })).toBeVisible()
})

for (const count of [2, 3]) {
  test(`${count} impostores: "Todavía quedan impostores" sin número`, async ({ page }) => {
    const names = ['Ana', 'Beto', 'Carla', 'Diego', 'Eva', 'Fito', 'Gina', 'Hugo', 'Iris', 'Juan']
    await startRoundWhere(page, { names, forceKind: 'normal' }, (s) =>
      s.round!.seats.filter((x) => x.role === 'impostor').length === count)
    await revealAll(page)
    const { impostores } = await roles(page)
    for (let i = 0; i < count - 1; i++) {
      await expel(page, impostores[i])
      await expect(main(page)).toContainText('Era impostor. Todavía quedan impostores.')
      await expect(main(page)).not.toContainText(/\d+ impostor/i)
      await next(page)
    }
    await expel(page, impostores[count - 1])
    await expect(main(page)).toContainText('Era impostor.')
    await expect(main(page)).not.toContainText('Todavía quedan')
    await next(page)
    expect((await state(page)).phase).toEqual({ name: 'end', winner: { type: 'inocentes' } })
  })
}
