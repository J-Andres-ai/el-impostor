# El Impostor

Juego del impostor para jugar entre amigos en un solo dispositivo. App web estática: React + Vite, sin backend.

## Comandos
- `pnpm dev` — servidor de desarrollo (`--host` para probar en el celular)
- `pnpm build` / `pnpm preview` — build de producción y vista previa
- `pnpm test` — Vitest (motor de reglas)
- `pnpm test:e2e` — Playwright (Pixel 7, iPhone 13, 320×568)
- `pnpm lint` — ESLint

## Tech Stack
Vite 6 + React 19 + TypeScript strict + Tailwind v4 + shadcn/ui + vite-plugin-pwa + Vitest + Playwright. Sin router, sin librería de estado, sin servidor.

## Fuente de verdad
- Reglas del juego: `docs/blueprint.md` §1.4. Si el código y el blueprint discrepan, gana el blueprint.
- Orden de trabajo: `docs/blueprint.md` §9 (pasos 0–16). Avanza paso a paso y no saltes entregables.
- Decisiones por defecto: §1.5. No preguntes por ellas.

## Arquitectura
- `src/game/` — motor puro en TypeScript (sin React): `types`, `config`, `rng`, `words`, `draw`, `engine`, `storage`.
- `src/screens/` — una pantalla por fase. `App.tsx` elige la pantalla según `state.phase.name`.
- `src/components/` — `SecretCard`, `PlayerTile`, `GameMenu`, `RulesSheet`, `SurpriseToggle` y `ui/` (shadcn).
- Flujo: `useReducer(reducer)` en App → `dispatch` desde las pantallas → `save(state)` en `localStorage` en cada cambio.
- Toda acción que avanza lleva `expect: state.phase`; si no coincide, el reducer no hace nada (toques dobles).
- El azar pasa siempre por `rng.ts` con semilla. `seed` y `forceKind` solo funcionan con `import.meta.env.DEV` o `VITE_E2E=1`.

## Reglas de organización
1. Ponytail activo: antes de crear un archivo, función o dependencia, busca si ya existe algo equivalente o una API nativa.
2. Una pantalla o componente por archivo, máximo 250 líneas.
3. El motor (`src/game/`) no importa nada de React ni del DOM, y todo cambio lleva su test.
4. Alias `@/` → `src/`. Sin barrel exports.
5. Los textos de la UI están en español de Perú, con tuteo. Los anuncios usan exactamente los textos del blueprint.

## Sistema de diseño
- Los valores visuales (colores, fuentes, radios, curvas) viven en `DESIGN.md` y en los tokens de `src/index.css`. Los definieron `/ui-ux-pro-max` e `impeccable` en el Paso 2. Lee `DESIGN.md` antes de tocar la UI.
- En los componentes se usan solo los tokens de `docs/blueprint.md` §7.2. No escribas colores ni tamaños sueltos.
- Restricciones fijas (§7.3): tarjeta secreta idéntica para todos los roles, colores de equipo solo en Result y End, WCAG AA, fuentes autoalojadas, mobile-first 360–480 px, botón principal fijo abajo, áreas táctiles ≥ 48 px y `prefers-reduced-motion`.

## Skills
ponytail (siempre) · graphify (consultar antes de crear; indexado desde el Paso 1) · ui-ux-pro-max · impeccable · shadcn · transitions.dev · emil (animate, choreograph, review-animations, mobile-native, gestures, break-ui, learn-taste) · make-interfaces-feel-better · hallmark (solo auditoría). No usar taste-skill ni boneyard.

## Variables de entorno
| Variable | Descripción |
|---|---|
| `VITE_E2E` | `1` habilita semilla y tipo de ronda forzado para Playwright |

## Reglas No Negociables
1. Ninguna pantalla anterior a End puede revelar el tipo de ronda, el número de impostores ni quién es impostor: ni por texto, ni por color, ni por animación, ni por tiempo.
2. `SecretCard` es idéntica para todos los roles; solo cambia el texto.
3. Sorteo normal y Caos: inocentes ≥ impostores + 2. Mínimo 4 y máximo 15 jugadores.
4. Votar es obligatorio, no se puede votar a uno mismo y un empate no expulsa a nadie.
5. Sin red en tiempo de ejecución: nada de analytics, fuentes externas ni CDN. Debe funcionar en modo avión.
6. TypeScript strict, sin `any`. El motor tiene una cobertura de ramas ≥ 95 %.
7. Toda acción destructiva (Reiniciar, salir de la ronda) pide confirmación.
8. La pantalla Reglas nunca menciona las rondas sorpresa.
