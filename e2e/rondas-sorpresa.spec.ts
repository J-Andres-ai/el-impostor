import { expect, test, type Page } from '@playwright/test'
import { expel, next, revealAll, roles, startRound, main } from './helpers'

const ending = async (page: Page, title: string, kind: string) => {
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
  await expect(main(page)).toContainText(`Esta ronda era: ${kind}`)
}

test('Sin impostores: todos ven la palabra y termina con 2 vivos', async ({ page }) => {
  await startRound(page, { forceKind: 'sin-impostores' })
  const cards: string[] = []
  await revealAll(page, (_, text) => cards.push(text))
  expect(new Set(cards).size).toBe(1)
  expect(cards[0]).not.toMatch(/impostor/i)
  const { inocentes } = await roles(page)
  await expel(page, inocentes[0])
  await expect(main(page)).toContainText('No era impostor.')
  await next(page)
  await expel(page, inocentes[1])
  await expect(main(page)).toContainText('No era impostor.')
  await next(page)
  await ending(page, '¡No había impostor!', 'Sin impostores')
})

test('Todos impostores: todos ven "Eres el impostor" y termina con 2 vivos', async ({ page }) => {
  await startRound(page, { forceKind: 'todos-impostores' })
  const cards: string[] = []
  await revealAll(page, (_, text) => cards.push(text))
  expect(cards.every((c) => /eres el impostor/i.test(c))).toBe(true)
  const { impostores } = await roles(page)
  await expel(page, impostores[0])
  await expect(main(page)).toContainText('Era impostor. Todavía quedan impostores.')
  await next(page)
  await expel(page, impostores[1])
  await next(page)
  await ending(page, '¡Todos eran impostores!', 'Todos impostores')
})

test('Uno contra todos: el inocente llega al 1 contra 1 y gana', async ({ page }) => {
  await startRound(page, { forceKind: 'uno-contra-todos' })
  const cards: string[] = []
  await revealAll(page, (_, text) => cards.push(text))
  expect(cards.filter((c) => !/eres el impostor/i.test(c))).toHaveLength(1)
  const { impostores } = await roles(page)
  await expel(page, impostores[0])
  await expect(main(page)).toContainText('Era impostor. Todavía quedan impostores.')
  await next(page)
  await expel(page, impostores[1])
  await next(page)
  await ending(page, 'Gana el inocente', 'Uno contra todos')
})

test('Uno contra todos: expulsan al inocente y ganan los impostores', async ({ page }) => {
  await startRound(page, { forceKind: 'uno-contra-todos' })
  await revealAll(page)
  const { inocentes } = await roles(page)
  await expel(page, inocentes[0])
  await expect(main(page)).toContainText('No era impostor.')
  await next(page)
  await ending(page, 'Ganan los impostores', 'Uno contra todos')
})

test('Caos: cada inocente ve una palabra distinta', async ({ page }) => {
  await startRound(page, { names: ['Ana', 'Beto', 'Carla', 'Diego', 'Eva'], forceKind: 'caos' })
  const cards: Record<string, string> = {}
  await revealAll(page, (player, text) => { cards[player] = text })
  const { impostores, inocentes } = await roles(page)
  const words = inocentes.map((n) => cards[n.toUpperCase()])
  expect(new Set(words).size).toBe(inocentes.length)
  for (const n of impostores) expect(cards[n.toUpperCase()]).toMatch(/eres el impostor/i)
  for (const n of impostores) { await expel(page, n); await next(page) }
  await ending(page, 'Ganan los inocentes', 'Caos')
  for (const w of words) await expect(main(page)).toContainText(w, { ignoreCase: true })
})

test('La broma: la palabra es el nombre del único impostor', async ({ page }) => {
  await startRound(page, { forceKind: 'broma' })
  const cards: Record<string, string> = {}
  await revealAll(page, (player, text) => { cards[player] = text })
  const { impostores, inocentes } = await roles(page)
  expect(impostores).toHaveLength(1)
  const victim = impostores[0]
  expect(cards[victim.toUpperCase()]).toMatch(/eres el impostor/i)
  for (const n of inocentes) expect(cards[n.toUpperCase()]).toBe(victim.toUpperCase())
  await expel(page, victim)
  await next(page)
  await ending(page, 'Ganan los inocentes', 'La broma')
  await expect(main(page)).toContainText(`La palabra era ${victim}`, { ignoreCase: true })
})
