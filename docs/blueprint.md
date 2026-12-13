# El Impostor — Blueprint

> Generado por The Architect el 2026-12-03
> Arquetipo: Web App de un solo dispositivo (juego de fiesta). Es una adaptación del arquetipo SaaS / Web App **sin backend, sin base de datos y sin cuentas**.
> Fuente de verdad de las reglas: la sección 1.4 de este documento.

---

## 1. Visión del Proyecto

### 1.1 Visión
**El Impostor** es una app web para jugar al juego viral del impostor entre amigos, en persona y con **un solo dispositivo** (celular o computadora). La app reparte en secreto una palabra a todos menos al impostor, marca los turnos de pistas, recoge los votos uno por uno y anuncia los resultados. No es un producto para el mercado: es para un grupo de amigos, pero con un **diseño excepcional**, que se sienta como una app nativa de celular.

Todo corre en el navegador: no hay servidor, ni cuentas, ni red durante la partida. El estado se guarda en el dispositivo, así que recargar la página no borra la ronda.

### 1.2 Objetivos
- Jugar una ronda completa de 4 a 15 jugadores sin papel, sin moderador obligatorio y sin discusiones sobre las reglas.
- Que ninguna pantalla filtre información: ni quién es impostor, ni cuántos hay, ni si la ronda es sorpresa.
- Que se sienta como app nativa: transiciones cuidadas, botones al alcance del pulgar y funcionamiento sin conexión.
- Que sea robusta ante el uso real en una fiesta: toques dobles, recargas, botón Atrás y empates repetidos.

### 1.3 Métricas de éxito
- Una ronda de 6 jugadores se juega de principio a fin sin que nadie pregunte "¿y ahora qué?".
- Todos los escenarios E2E de la sección 13 pasan en Playwright con viewport de celular.
- 10 000 sorteos seguidos cumplen las invariantes de la sección 4.4 (test unitario).
- Lighthouse en móvil: Performance ≥ 95 y Accessibility ≥ 95.

### 1.4 Reglas del juego (fuente de verdad)

#### Vocabulario
- **Ronda:** una palabra secreta, desde el reparto hasta que gana un bando.
- **Vuelta de pistas:** cada jugador en juego dice una pista una vez.
- **Votación:** después de cada vuelta, todos los jugadores en juego votan para expulsar a alguien.
- **Ronda sorpresa:** una ronda con reglas ocultas que solo se revelan en la pantalla final.

#### Personas en la mesa
| Persona | Qué ve en su tarjeta | Qué sabe | Objetivo |
|---|---|---|---|
| Inocente | La palabra secreta | La palabra. No sabe quién es impostor ni cuántos hay | Expulsar a todos los impostores sin revelar la palabra |
| Impostor | "Eres el impostor", **sin pista ni categoría** | Solo que es impostor. Nunca sabe si hay más ni quiénes son | Pasar desapercibido hasta igualar en número a los inocentes |
| Moderador (opcional) | Toda la pantalla | Todo | Maneja el dispositivo y pulsa Siguiente. Si ve las tarjetas, no juega |
| Espectador / expulsado | Toda la pantalla | Lo que vea | No habla ni señala durante las pistas y la votación |

Hay dos formas de usar el dispositivo: **pantalla fija con moderador**, donde los jugadores dan la espalda y el moderador llama a cada uno, o **pasando el teléfono**, donde no hace falta moderador. La app no distingue entre ambas: funciona igual.

#### Secuencia de una ronda
1. **Sorteo (no se ve):** palabra, número de impostores, quiénes son, orden de pistas y tipo de ronda.
2. **Reparto, jugador por jugador, en el orden en que se escribieron los nombres:**
   - Pantalla "Turno de Ana" → **Siguiente** → se muestra su tarjeta → **Siguiente** → la tarjeta se oculta y aparece "Turno de Beto".
   - Después del último jugador aparece el botón **Empezar**.
3. **Vuelta de pistas:** la pantalla muestra a quién le toca, en un **orden al azar** (el impostor también puede ser el primero). Cada jugador dice su pista en voz alta y se pulsa **Siguiente**. Se usa el mismo orden en todas las vueltas, saltando a los expulsados. Tras el último jugador aparece **Votar**.
4. **Votación por turnos:** pantalla "Turno de votar: Ana" → **Siguiente** → cuadrícula de jugadores al estilo Among Us → tocar uno → **Confirmar voto**. Votar es obligatorio: no se puede saltar el voto ni votarse a uno mismo. Los votantes van en el orden de los nombres.
5. **Resultado:** se muestran cuántos votos recibió cada uno y quién votó a quién.
   - Empate en el primer lugar: "Empate: nadie sale". Se juega otra vuelta con la misma palabra. No hay límite de vueltas.
   - Si no hay empate, sale el más votado (mayoría simple) y se anuncia:
     - "No era impostor."
     - "Era impostor. Todavía quedan impostores." (nunca se dice cuántos)
     - "Era impostor." (si no queda ninguno)
6. **¿Terminó la ronda?** Si no, se vuelve al paso 3.
7. **Fin de ronda:** ganador, palabra, quién era impostor, tipo de ronda y la palabra de cada uno en Caos. Botones **Otra ronda** (mismos jugadores) y **Nueva partida**.

#### Condiciones de victoria (ronda normal, Caos y La broma)
Se evalúan después de cada expulsión:
1. No queda ningún impostor → **ganan los inocentes**.
2. Impostores vivos ≥ inocentes vivos → **ganan los impostores**.
3. En otro caso → otra vuelta de pistas.

No hay "última oportunidad" para adivinar la palabra, ni puntos: cada ronda vale sola.

#### Número de impostores (lógica interna, nunca visible)
Regla del código: **inocentes ≥ impostores + 2**. Por eso el mínimo es 4 jugadores.

| Jugadores | Impostores posibles | Sorteo |
|---|---|---|
| 4 a 5 | 1 | 1 (100 %) |
| 6 a 7 | 1 o 2 | 1 (75 %), 2 (25 %) |
| 8 a 15 | 1 a 3 | 1 (65 %), 2 (25 %), 3 (10 %) |

Esta regla no aplica a las rondas sorpresa, que fijan sus propios impostores.

#### Rondas sorpresa
- Se activan con un interruptor discreto en una esquina de la pantalla Jugadores. Debe tener un tamaño normal pero bajo contraste, para que solo lo note el buen observador.
- Activarlo no garantiza nada: con el interruptor encendido, cada ronda tiene **1/6 de probabilidad** de ser sorpresa, y el tipo se elige al azar entre los 5 con igual probabilidad.
- Hasta la pantalla final, una ronda sorpresa **se ve idéntica** a una normal: mismas tarjetas, mismos anuncios, mismos tiempos y animaciones.

| Tipo | Qué ve cada uno | Cómo termina |
|---|---|---|
| Sin impostores | Todos ven la palabra | Cada expulsado: "No era impostor." Al quedar 2 vivos termina: "¡No había impostor!" Sin ganador |
| Todos impostores | Todos ven "Eres el impostor" | Cada expulsado: "Era impostor. Todavía quedan impostores." Al quedar 2 termina: "¡Todos eran impostores!" Sin ganador |
| Uno contra todos | Uno ve la palabra; el resto, "Eres el impostor" | Si el inocente llega a quedar 1 contra 1 (2 vivos), **gana el inocente**. Si lo expulsan antes, **ganan los impostores que sigan en juego** |
| Caos | Cada inocente ve una palabra **distinta** de la misma categoría; los impostores, su tarjeta normal | Igual que una ronda normal, con el número de impostores sorteado como siempre |
| La broma | La palabra es **el nombre de un jugador presente**, y ese jugador es el único impostor | Igual que una ronda normal |

En Uno contra todos y Todos impostores, una expulsión de impostor se anuncia igual que en una ronda normal con varios impostores. La condición de paridad no aplica a esos dos tipos ni a Sin impostores.

#### Reglas visibles (texto exacto de la pantalla Reglas)
1. Todos reciben la misma palabra secreta, menos el impostor. Puede haber más de un impostor: nadie sabe cuántos, ni siquiera ellos.
2. Por turnos, cada uno dice una sola palabra relacionada con la secreta.
3. No vale decir la palabra secreta ni una parte de ella, traducirla ni repetir una pista ya dicha.
4. No vale explicar la pista, hacer mímica ni comentar mientras otro habla.
5. Después de cada vuelta, todos votan en secreto. El más votado sale y se revela si era impostor.
6. Si hay empate, nadie sale y se juega otra vuelta.
7. Ganan los inocentes si expulsan a todos los impostores. Ganan los impostores si llegan a ser tantos como los inocentes.
8. Los espectadores y los expulsados no hablan, no dan pistas ni señalan a nadie durante las pistas y la votación.
9. Si algo sale mal, el botón Reiniciar empieza de nuevo.
10. A veces pasan cosas raras.

La pantalla Reglas **nunca** menciona las rondas sorpresa, la regla de inocentes ≥ impostores + 2 ni los porcentajes.

### 1.5 Decisiones tomadas por defecto
El builder no debe preguntar por esto. Son constantes en `src/game/config.ts` y se pueden ajustar después.

| Tema | Decisión |
|---|---|
| Frecuencia de rondas sorpresa | 1/6 por ronda con el interruptor activado |
| Empates sin fin | Sin límite de vueltas. La salida es Reiniciar |
| Alguien se va a mitad de ronda | No hay botón para retirarlo en v1. Se usa Reiniciar → Nueva partida |
| Al revelar votos | Se muestran el conteo y quién votó a quién |
| Broma preparada por el moderador | Fuera de v1 (backlog, sección 16) |
| Nombre de la app | "El Impostor" |
| Idioma | Español de Perú, tuteo |

---

## 2. Tech Stack

| Capa | Tecnología | Por qué |
|------|-----------|---------|
| Build / dev server | Vite 6 | Arranque instantáneo, build estático, sin servidor |
| Framework UI | React 19 | Lo exige shadcn/ui, y las skills de animación y diseño lo asumen |
| Lenguaje | TypeScript 5 (strict) | El motor de reglas tiene muchos estados; los tipos evitan errores de lógica |
| Estilos | Tailwind CSS v4 | Tokens en CSS (`@theme`), utility-first y mobile-first |
| Componentes | shadcn/ui (Button, Dialog, Sheet, Switch, Checkbox, Input) | Accesibles y editables: el código queda en el repo |
| Estado | `useReducer` + reducer puro en `src/game/engine.ts` | Sin librería de estado. Ponytail: lo nativo primero |
| Persistencia | `localStorage` (una sola clave) | Sobrevive recargas, sin dependencias |
| Navegación | Sin router: la fase del motor decide la pantalla | Es una sola página. Un router sería sobreingeniería |
| Animación | CSS transitions/keyframes y transitions.dev. Opcional: `motion` (motion.dev) solo para la coreografía de Resultado | Movimiento de calidad sin cargar el bundle |
| Fuentes | Las que elija `/ui-ux-pro-max` en el Paso 2, autoalojadas con `@fontsource` | Funcionan sin internet |
| Iconos | `lucide-react` (viene con shadcn) | Consistentes y livianos |
| Offline / instalable | `vite-plugin-pwa` | Se añade a la pantalla de inicio y funciona sin señal |
| Tests unitarios | Vitest | El motor es puro: se prueba sin navegador |
| Tests E2E | Playwright | Flujos completos y escenarios no idóneos en viewport de celular |
| Hosting | Vercel (Hobby) o GitHub Pages | Sitio estático gratuito |
| Package manager | pnpm | Rápido y eficiente |

**No usar:** Next.js, ningún backend o base de datos, ningún sistema de auth, Redux, Zustand, React Router, librerías de analytics ni boneyard (no hay pantallas de carga).

---

## 3. Estructura de Directorios

```
el-impostor/
├── CLAUDE.md                      # Instrucciones para Claude Code (sección 15)
├── docs/
│   └── blueprint.md               # Este archivo, copiado tal cual
├── index.html                     # <html lang="es-PE">, meta viewport, theme-color
├── public/
│   └── icons/                     # icon-192.png, icon-512.png, apple-touch-icon.png
├── src/
│   ├── main.tsx                   # Monta <App/>, importa fuentes y CSS
│   ├── App.tsx                    # useReducer(engine) + persistencia + switch de pantalla por fase
│   ├── index.css                  # Tailwind v4 + tokens del sistema de diseño (@theme)
│   ├── game/                      # MOTOR DE REGLAS: TypeScript puro, sin React
│   │   ├── types.ts               # Tipos del estado (sección 4)
│   │   ├── config.ts              # Constantes ajustables (probabilidades, frecuencia, mínimos)
│   │   ├── rng.ts                 # PRNG con semilla (mulberry32) + shuffle + pick ponderado
│   │   ├── words.ts               # Banco de palabras por categoría
│   │   ├── draw.ts                # Sorteo de una ronda (tipo, impostores, palabras, orden)
│   │   ├── engine.ts              # Reducer: acciones, votos, empates, expulsiones, fin
│   │   ├── storage.ts             # load/save en localStorage con versión
│   │   ├── draw.test.ts           # Invariantes del sorteo (10 000 sorteos)
│   │   └── engine.test.ts         # Cada transición y cada condición de fin, por tipo de ronda
│   ├── screens/                   # Una pantalla por fase
│   │   ├── Home.tsx               # Jugar / Reglas
│   │   ├── Setup.tsx              # Nombres, categorías, interruptor sorpresa, Empezar
│   │   ├── Reveal.tsx             # "Turno de X" ↔ tarjeta secreta
│   │   ├── Clues.tsx              # Turno de pista
│   │   ├── Vote.tsx               # "Turno de votar: X" ↔ cuadrícula + confirmar
│   │   ├── Result.tsx             # Conteo, quién votó a quién, anuncio
│   │   └── End.tsx                # Ganador, palabra, roles, tipo de ronda
│   ├── components/
│   │   ├── ui/                    # Generados por shadcn (no editar a mano salvo estilos)
│   │   ├── SecretCard.tsx         # Tarjeta del reparto: IDÉNTICA para todos los roles
│   │   ├── PlayerTile.tsx         # Ficha de jugador (voto, resultado, fin)
│   │   ├── GameMenu.tsx           # Botón ? (reglas) + Reiniciar con confirmación
│   │   ├── RulesSheet.tsx         # Texto de reglas visibles (sección 1.4)
│   │   └── SurpriseToggle.tsx     # Interruptor discreto de esquina
│   └── hooks/
│       ├── useWakeLock.ts         # navigator.wakeLock mientras hay ronda activa
│       └── useBackGuard.ts        # Atrás del navegador → diálogo "¿Salir de la ronda?"
├── e2e/
│   ├── helpers.ts                 # Arrancar con semilla/tipo forzado, jugar una vuelta, votar
│   ├── ronda-normal.spec.ts
│   ├── rondas-sorpresa.spec.ts
│   └── escenarios-no-idoneos.spec.ts
├── playwright.config.ts           # Proyectos: Pixel 7 y iPhone 13 (+ 320×568)
├── vite.config.ts                 # React, Tailwind, PWA
├── vitest.config.ts               # Opcional: puede vivir en vite.config.ts
├── components.json                # Config de shadcn
└── package.json
```

---

## 4. Modelo de Datos (estado del juego)

No hay base de datos. Todo el estado es un objeto serializable que vive en `useReducer` y se guarda en `localStorage` bajo la clave `el-impostor:v1`.

### 4.1 Tipos

```ts
// src/game/types.ts
export type PlayerId = string;                       // crypto.randomUUID()
export interface Player { id: PlayerId; name: string }

export type Category = 'todo'; // una sola categoría desde diciembre de 2026 (ver §9 Paso 3)

export type RoundKind =
  | 'normal' | 'sin-impostores' | 'todos-impostores' | 'uno-contra-todos' | 'caos' | 'broma';

export type Role = 'inocente' | 'impostor';

export interface Seat {                               // un jugador dentro de una ronda
  playerId: PlayerId;
  role: Role;
  word: string | null;                                // null si es impostor
  alive: boolean;
}

export interface VoteRecord {                         // una votación terminada
  vuelta: number;
  votes: Record<PlayerId, PlayerId>;                  // votante -> votado
  tally: Record<PlayerId, number>;
  expelled: PlayerId | null;                          // null = empate
  announcement: Announcement;
}

export type Announcement =
  | 'empate'
  | 'no-era-impostor'
  | 'era-impostor-quedan'
  | 'era-impostor';

export type Winner =
  | { type: 'inocentes' }
  | { type: 'impostores'; survivors: PlayerId[] }
  | { type: 'inocente-solitario'; playerId: PlayerId } // Uno contra todos
  | { type: 'nadie' };                                 // Sin impostores / Todos impostores

export type Phase =
  | { name: 'home' }
  | { name: 'setup' }
  | { name: 'reveal'; index: number; showing: boolean } // index en revealOrder
  | { name: 'reveal-done' }                             // botón Empezar
  | { name: 'clues'; index: number }                    // index en clueOrder (solo vivos)
  | { name: 'vote'; index: number; picking: boolean; selected: PlayerId | null }
  | { name: 'result' }
  | { name: 'end'; winner: Winner };

export interface Round {
  seed: number;
  kind: RoundKind;
  category: Category | null;                          // null en La broma
  seats: Seat[];                                      // en orden de nombres (= revealOrder = voteOrder)
  clueOrder: PlayerId[];                              // barajado una vez por ronda
  vuelta: number;                                     // empieza en 1
  pendingVotes: Record<PlayerId, PlayerId>;
  history: VoteRecord[];
}

export interface GameState {
  version: 1;
  players: Player[];                                  // persisten entre rondas
  categories: Category[];                             // seleccionadas en Setup (mín. 1)
  surprisesEnabled: boolean;
  usedWords: Record<Category, string[]>;              // no repetir hasta agotar la categoría
  round: Round | null;
  phase: Phase;
}
```

### 4.2 Relaciones
- `GameState.players` es la lista maestra. `Round.seats` referencia jugadores por `playerId`, en el mismo orden.
- `clueOrder` es una permutación de los `playerId` de la ronda. Al recorrerla se saltan los asientos con `alive: false`.
- `history` crece una entrada por votación, incluidos los empates.

### 4.3 Persistencia
- `storage.ts` exporta `load(): GameState | null` y `save(state)`. Se guarda en cada cambio de estado (un `useEffect` en App).
- Si el JSON no parsea o `version !== 1`, se descarta y se arranca en `home`, conservando `players` si son legibles.
- Recargar en cualquier fase devuelve exactamente a la misma pantalla. Excepción: si la fase era `reveal` con `showing: true`, se restaura con `showing: false`, para que la tarjeta no quede a la vista al recargar.

### 4.4 Invariantes del sorteo (test obligatorio)
Para todo `n` entre 4 y 15 y 10 000 semillas:
- Ronda `normal` o `caos`: 1 ≤ impostores ≤ máximo de la tabla, e inocentes ≥ impostores + 2.
- `sin-impostores`: 0 impostores. `todos-impostores`: n impostores. `uno-contra-todos`: exactamente 1 inocente. `broma`: exactamente 1 impostor, y la palabra de los inocentes es el nombre de ese impostor.
- `caos`: todas las palabras de los inocentes son distintas y de la misma categoría.
- Los impostores siempre tienen `word: null`.
- La frecuencia de sorpresas con el interruptor activado ronda 1/6 (tolerancia ±2 %) y es exactamente 0 con el interruptor apagado.
- `clueOrder` es una permutación válida, y el impostor queda primero en una fracción de rondas que no es cero.

---

## 5. API del motor de reglas

No hay endpoints HTTP. La "API" es el reducer puro. **Toda acción que avanza la pantalla lleva la fase que esperaba**. Si no coincide con la actual, el reducer devuelve el estado sin cambios. Eso hace idempotentes los toques dobles.

### 5.1 Acciones

| Acción | Payload | Válida en | Efecto |
|---|---|---|---|
| `GO_SETUP` | — | home | → setup |
| `SET_PLAYERS` | `players: Player[]` | setup | Valida nombres (trim, no vacíos, únicos sin distinguir mayúsculas ni tildes, máx. 20 caracteres, máx. 15 jugadores) |
| `SET_CATEGORIES` | `categories` | setup | Mínimo 1 |
| `TOGGLE_SURPRISES` | — | setup | Invierte `surprisesEnabled` |
| `START_ROUND` | `seed?`, `forceKind?` | setup, end | Requiere ≥ 4 jugadores. Llama a `draw()` → `reveal {index:0, showing:false}` |
| `NEXT` | `expect: Phase` | reveal, reveal-done, clues, vote (pantalla de turno), result | Avanza según la sección 1.4 |
| `SELECT_VOTE` | `targetId` | vote (`picking`) | Marca la selección. No se puede elegir a uno mismo ni a un expulsado |
| `CONFIRM_VOTE` | `expect` | vote con `selected` | Registra el voto. Pasa al siguiente votante vivo o, si es el último, resuelve la votación → result |
| `RESTART_ROUND` | — | cualquiera con ronda | Nuevo sorteo con los mismos jugadores → reveal |
| `NEW_GAME` | — | cualquiera | `round = null` → setup (conserva nombres y categorías) |
| `GO_HOME` | — | cualquiera | `round = null` → home |

`forceKind` y `seed` solo se aceptan cuando `import.meta.env.DEV` es true o `VITE_E2E === '1'`. En producción se ignoran.

### 5.2 Funciones clave

```ts
// draw.ts
export function draw(input: {
  players: Player[]; categories: Category[]; surprisesEnabled: boolean;
  usedWords: Record<Category, string[]>; seed: number; forceKind?: RoundKind;
}): { round: Round; usedWords: Record<Category, string[]> };

// engine.ts
export function reducer(state: GameState, action: Action): GameState;
export function resolveVote(round: Round): VoteRecord;   // tally, empate, expulsado, anuncio
export function checkEnd(round: Round): Winner | null;   // sección 5.3
```

### 5.3 `checkEnd` por tipo de ronda
```
vivos = seats.filter(alive); imp = vivos con role impostor; ino = vivos con role inocente
normal | caos | broma:
  imp == 0            → { type: 'inocentes' }
  imp >= ino          → { type: 'impostores', survivors: imp.ids }
sin-impostores | todos-impostores:
  vivos == 2          → { type: 'nadie' }
uno-contra-todos:
  ino == 0            → { type: 'impostores', survivors: imp.ids }
  vivos == 2          → { type: 'inocente-solitario', playerId: ino[0].id }
en otro caso          → null
```
`checkEnd` solo se evalúa después de una expulsión, nunca después de un empate.

### 5.4 Anuncio de expulsión (`resolveVote`)
```
máximo de votos compartido por ≥ 2 jugadores → 'empate' (expelled = null, vuelta + 1)
expulsado inocente                            → 'no-era-impostor'
expulsado impostor y quedan impostores vivos  → 'era-impostor-quedan'
expulsado impostor y no queda ninguno         → 'era-impostor'
```
Los textos de los anuncios son exactamente los de la sección 1.4. Desde `result`, `NEXT` va a `end` si `checkEnd` devolvió ganador, y si no, a `clues {index: primer vivo}`.

---

## 6. Arquitectura Frontend

### 6.1 Pantallas (dirigidas por `phase.name`, sin router)

| Fase | Pantalla | Qué muestra | Acción principal (botón inferior, ancho completo) |
|---|---|---|---|
| home | Home | Logotipo tipográfico "El Impostor" y menú | Jugar · Reglas (secundario) |
| setup | Setup | Lista editable de nombres, chips de categorías (ocultos con una sola), interruptor sorpresa en la esquina superior derecha | Empezar (desactivado con < 4 nombres válidos, con ayuda "Faltan N jugadores") |
| reveal (showing=false) | Reveal | "Turno de **Ana**" e indicación "Que los demás miren a otro lado" | Siguiente |
| reveal (showing=true) | Reveal | `SecretCard` con la palabra o "Eres el impostor" | Siguiente (oculta y pasa al siguiente) |
| reveal-done | Reveal | "Todos vieron su tarjeta" | Empezar |
| clues | Clues | Jugador de turno muy grande, fila con el orden de la vuelta (pasados atenuados) y "Vuelta N" | Siguiente; en el último, Votar |
| vote (picking=false) | Vote | "Turno de votar: **Ana**" | Siguiente |
| vote (picking=true) | Vote | Cuadrícula de `PlayerTile` (2 columnas; 3 desde 600 px). El propio jugador aparece desactivado y marcado "Tú" | Confirmar voto (desactivado sin selección) |
| result | Result | Barras o fichas con votos, quién votó a quién y el anuncio | Siguiente |
| end | End | Ganador, palabra(s), lista de roles, "Esta ronda era: Caos" si aplica | Otra ronda · Nueva partida |

`GameMenu` está fijo arriba en todas las pantallas desde setup: botón **?** (abre `RulesSheet`) y **Reiniciar**, que abre un diálogo con "Otra ronda (mismos jugadores)", "Nueva partida" y "Cancelar".

### 6.2 Jerarquía de componentes

```
App
├── GameMenu                       (desde setup en adelante)
│   ├── RulesSheet                 (shadcn Sheet, desde abajo)
│   └── RestartDialog              (shadcn Dialog)
└── <Pantalla según phase>
    ├── Setup
    │   ├── SurpriseToggle         (esquina, bajo contraste)
    │   ├── PlayerNameList         (Input + botón quitar, agregar con Enter)
    │   └── CategoryChips          (shadcn Toggle / Checkbox estilizado)
    ├── Reveal
    │   └── SecretCard
    ├── Vote
    │   └── PlayerTile × n
    └── Result / End
        └── PlayerTile × n
```

### 6.3 Flujo de estado
- `App` contiene `const [state, dispatch] = useReducer(reducer, undefined, () => load() ?? initialState)`.
- `useEffect(() => save(state), [state])`.
- Las pantallas reciben `state` y `dispatch`. No hay contexto global. Si el prop drilling pasa de 2 niveles, se usa un solo `GameContext`.
- Cada botón Siguiente hace `dispatch({ type: 'NEXT', expect: state.phase })`.

### 6.4 Privacidad en pantalla (crítico)
- `SecretCard` es **idéntica** para inocentes e impostores: mismo color, tamaño, borde, animación de entrada y duración. Solo cambia el texto. Nada de rojo para el impostor, ni vibración, ni sonido distinto.
- Al recargar o al volver a la pestaña con la tarjeta visible, la tarjeta se oculta.
- Las pantallas de turno, pistas, votación y resultado no muestran nunca el número de impostores, el tipo de ronda ni ninguna marca de ronda sorpresa.
- El anuncio "Todavía quedan impostores" no lleva número.
- `SurpriseToggle` usa el mismo estilo encendido o apagado en todas las demás pantallas: el estado solo se ve en Setup.

---

## 7. Sistema de Diseño

**Los valores visuales (paleta, tipografías, radios, sombras, curvas de animación) NO se fijan en este blueprint.** Los define el builder en el Paso 2 con `/ui-ux-pro-max` e `impeccable`, a partir del brief de abajo. Los registra en `DESIGN.md` y los aplica como tokens en `src/index.css` (`@theme`). Este blueprint solo fija el brief, los nombres de los tokens y las restricciones funcionales, que no son negociables.

### 7.1 Brief para las skills de diseño
- **Producto:** juego de fiesta de deducción social, en español, para jugar en persona entre amigos (18–35 años), pasando el celular de mano en mano.
- **Contexto de uso:** reuniones, a menudo de noche y con poca luz; pantalla vista de reojo por varias personas; sesiones de 30–90 minutos.
- **Tono:** tensión divertida, misterio y risa. Tiene que sentirse como un juego cuidado, no como un formulario ni como una landing page.
- **Momentos clave a diseñar con más cuidado:** la tarjeta secreta, el conteo de votos con el anuncio, y la pantalla final con la revelación del ganador y del tipo de ronda.
- **Evitar:** el "look hecho con IA" (gradientes morados genéricos, glassmorphism decorativo, etiquetas de adorno, emojis como iconos), y cualquier estética corporativa o de SaaS.
- **Referencia de sensación:** app nativa de celular, no web.

### 7.2 Tokens obligatorios (el código solo usa estos nombres)
| Token | Rol |
|---|---|
| `--color-bg` | Fondo de la app |
| `--color-surface` | Tarjetas, fichas, sheet |
| `--color-surface-raised` | Tarjeta secreta, elementos activos |
| `--color-border` | Bordes y divisores |
| `--color-text` | Texto principal |
| `--color-muted` | Texto secundario, interruptor sorpresa |
| `--color-accent` / `--color-accent-ink` | Botón principal, foco, selección de voto / texto sobre el acento |
| `--color-impostor` | Rol impostor. **Solo en Result y End** |
| `--color-inocente` | Rol inocente. **Solo en Result y End** |
| `--color-destructive` | Confirmar Reiniciar |
| `--font-display` / `--font-body` | Títulos y palabra secreta / texto corrido |
| `--radius-control`, `--radius-card`, `--radius-secret` | Botones e inputs / fichas y sheet / tarjeta secreta |
| `--ease-out`, `--duration-fast`, `--duration-base`, `--duration-reveal` | Movimiento de UI y aparición de la tarjeta |

Si la skill propone un tema claro y uno oscuro, ambos deben definir todos los tokens. Si propone uno solo, se usa uno solo.

### 7.3 Restricciones funcionales (no negociables, independientes de la estética)
- **Privacidad:** la tarjeta secreta usa exactamente los mismos colores, tamaño, borde y animación para inocentes e impostores. `--color-impostor` y `--color-inocente` no aparecen antes de Result.
- **Contraste:** WCAG AA como mínimo (texto normal ≥ 4.5:1 y texto grande ≥ 3:1), verificado en el Paso 2.
- **Fuentes:** autoalojadas con paquetes `@fontsource` (o archivos en `public/`), sin Google Fonts ni CDN, porque la app debe funcionar sin internet.
- **Legibilidad a distancia:** la palabra secreta y el nombre del jugador de turno se leen a un brazo de distancia. Como guía, la palabra mide al menos 44 px en un celular de 360 px.
- **Layout:** mobile-first desde 360 px, sin romperse a 320 px, ancho máximo de unos 480 px centrado, `env(safe-area-inset-*)`, `100dvh` y `viewport-fit=cover`.
- **Pulgar:** botón principal de ancho completo, fijo abajo y de al menos 52 px de alto. Toda área táctil mide ≥ 48 px.
- **Movimiento:** nunca delata el rol ni el tipo de ronda. Las acciones repetidas (Siguiente en pistas) animan poco. `prefers-reduced-motion: reduce` deja solo fundidos.
- **Interruptor sorpresa:** tamaño táctil normal (≥ 40 × 40 px) pero bajo contraste, en una esquina de Setup, sin texto visible y con `aria-label="Rondas sorpresa"`. Encendido, cambia de forma sutil y solo se nota en Setup.
- **Destructivo:** el color destructivo solo aparece dentro del diálogo de Reiniciar.

---

## 8. Autenticación y Autorización

**No aplica.** No hay cuentas, login, sesiones ni roles de sistema. La única "autorización" es física: quién tiene el dispositivo.

Los roles del juego (inocente e impostor) son datos de la ronda, no permisos. Ver la sección 6.4 para las reglas de privacidad en pantalla, que reemplazan a esta sección.

---

## 9. Orden de Construcción

Antes de cada paso: ponytail está activo. Antes de crear archivos, funciones o dependencias nuevas, consulta graphify para ver si ya existe algo equivalente. Después de cada paso: corre `/ponytail-review` sobre el diff y aplica la lista de cosas a borrar si tiene sentido.

**Paso 0: Comprobar el agente**
Las skills de la sección 14 ya están instaladas. Solo comprueba que ponytail está activo y que graphify responde antes de empezar. No instales nada.

**Paso 1: Scaffolding**
```bash
pnpm create vite@latest el-impostor -- --template react-ts
cd el-impostor
pnpm add tailwindcss @tailwindcss/vite lucide-react
pnpm dlx shadcn@latest init        # estilo base, alias @/, CSS en src/index.css
pnpm dlx shadcn@latest add button dialog sheet switch checkbox input
pnpm add -D vitest @playwright/test vite-plugin-pwa
pnpm exec playwright install --with-deps chromium webkit
```
Configurar `tsconfig` en modo strict y el alias `@/` → `src/`. Copiar este blueprint a `docs/blueprint.md` y la sección 15 a `CLAUDE.md`. Scripts: `dev`, `build`, `preview`, `test`, `test:e2e` y `lint`.
Al terminar, corre la **indexación completa inicial con graphify** sobre el repo, incluidos `CLAUDE.md` y `docs/blueprint.md`. graphify no queda listo solo con estar instalado: necesita esta primera pasada.
**Entregable:** `pnpm dev` muestra una pantalla vacía, y graphify tiene indexados el código y el blueprint.

**Paso 2: Sistema de diseño con las skills**
Con el brief de la sección 7.1, usa `/ui-ux-pro-max` para elegir estilo, paleta, emparejamiento tipográfico y guías UX para un juego móvil. Usa `impeccable` para fijar la dirección visual y criticar la propuesta. Resultado:
1. `DESIGN.md` con la dirección elegida, los valores de todos los tokens de la sección 7.2 y 5–8 reglas de estilo.
2. Los tokens en `src/index.css` (`@theme`) y las fuentes elegidas instaladas con `@fontsource`.
3. La verificación de contrastes y de las restricciones de la sección 7.3.
4. Una página de prueba temporal con botón principal, secundario, tarjeta secreta (en las dos variantes de texto) y fichas de jugador, que se borra al final del paso.

**Entregable:** `DESIGN.md` completo y tokens aplicados. Ninguna pantalla se construye antes de este paso.

**Paso 3: Tipos, configuración, PRNG y banco de palabras**
Crea `types.ts` (sección 4.1), `config.ts` (probabilidades, 1/6, mínimo de 4, máximo de 15, largo máximo de nombre 20) y `rng.ts` (mulberry32, `shuffle` Fisher–Yates y `weightedPick`). Llena `words.ts` con **una sola categoría (`todo`) de 27 palabras** que eligió el usuario (diciembre de 2026): Messi, Cristiano Ronaldo, Alianza Lima, Universitario, Real Madrid, Barcelona, Goku, Shrek, Bob Esponja, Los Simpson, Peppa Pig, Rayo McQueen, GTA 6, Minecraft, Fortnite, Free Fire, Roblox, Titanic, Spider-Man, Doomsday, Tongo, La Tigresa del Oriente, Susy Díaz, Taylor Swift, Yape, UNT y Samanamud. Pueden tener hasta 4 palabras. Va en una sola categoría porque Caos reparte una palabra distinta a cada inocente, todas de la misma categoría (hasta 14 con 15 jugadores): partirla en categorías más chicas lo rompería. Mientras haya una sola categoría, Setup no muestra los chips. Las 7 categorías originales de 40 palabras se reemplazaron por completo.
**Entregable:** los tipos compilan y `words.ts` tiene 280 entradas únicas (test).

**Paso 4: Sorteo (`draw.ts`) con TDD**
Implementa el sorteo de la sección 1.4:
1. Tipo: si el interruptor está apagado → `normal`. Si está encendido → `rng() < 1/6` ? uno de 5 al azar : `normal`.
2. Número de impostores según la tabla, para `normal` y `caos`.
3. Asignación de roles al azar.
4. Categoría al azar entre las elegidas.
5. Palabra no usada. Si la categoría se agota, se reinicia su lista.
6. En Caos, n palabras distintas de la misma categoría.
7. En La broma, el nombre de la víctima.
8. `clueOrder` barajado.

Escribe primero `draw.test.ts` con las invariantes de la sección 4.4.
**Entregable:** `pnpm test` en verde.

**Paso 5: Motor (`engine.ts`) con TDD**
Implementa `reducer`, `resolveVote` y `checkEnd` (secciones 5.1–5.4), con la regla del `expect` para la idempotencia. Tests mínimos por tipo de ronda: victoria de inocentes, victoria de impostores, empate seguido de otra vuelta, 3 empates seguidos, el anuncio "quedan" con 2 y 3 impostores, voto propio rechazado, voto a un expulsado rechazado, toque doble ignorado, y los finales de Sin impostores, Todos impostores, Uno contra todos (las dos salidas), Caos y La broma.
**Entregable:** cobertura de ramas de `engine.ts` y `draw.ts` ≥ 95 %.

**Paso 6: Persistencia**
Implementa `storage.ts` (sección 4.3) y conéctalo en `App.tsx`. Prueba en Vitest que una partida serializada y restaurada es igual a la original, y que `reveal.showing` se restaura en `false`.
**Entregable:** recargar a mitad de una ronda vuelve a la misma pantalla.

**Paso 7: Shell de la app**
Crea `App.tsx` con el switch por fase y la transición de 180 ms entre pantallas. Crea `GameMenu` con `RulesSheet` y `RestartDialog`. Crea `useWakeLock`, que pide `navigator.wakeLock.request('screen')` si existe, la libera fuera de ronda y la vuelve a pedir en `visibilitychange`. Crea `useBackGuard`: con ronda activa, `history.pushState`, y en `popstate` muestra el diálogo "¿Salir de la ronda?".
**Entregable:** se puede navegar entre home y setup, y el menú abre las reglas y el diálogo de reinicio.

**Paso 8: Home y Setup**
En Home, título tipográfico grande, Jugar y Reglas. En Setup, agregar nombres con Enter, quitar, validación en línea de nombres vacíos y repetidos, chips de categoría (mínimo 1), `SurpriseToggle` en la esquina y el botón Empezar con el contador "Faltan N jugadores". Usa `/shadcn` para los componentes y `impeccable` para la jerarquía visual.
**Entregable:** se puede iniciar una ronda con 4–15 nombres válidos.

**Paso 9: Reparto (Reveal)**
Alterna "Turno de X" y `SecretCard` con Siguiente. Al terminar, la pantalla "Todos vieron su tarjeta" con Empezar. Aplica la regla de privacidad de la sección 6.4. Usa `transitions.dev` para la aparición de la tarjeta, con la misma animación para todos los roles.
**Entregable:** reparto completo de 15 jugadores sin filtraciones visuales.

**Paso 10: Pistas (Clues)**
Jugador de turno en grande, fila del orden con los pasados atenuados y los expulsados ocultos, y "Vuelta N". Siguiente y, en el último, Votar.
**Entregable:** las vueltas saltan correctamente a los expulsados.

**Paso 11: Votación (Vote)**
Pantalla de turno y cuadrícula de `PlayerTile`, con el jugador propio desactivado y marcado "Tú". Selección con anillo de acento y Confirmar voto. El voto desaparece antes de pasar al siguiente votante.
**Entregable:** una votación completa produce el `VoteRecord` correcto.

**Paso 12: Resultado y Fin**
Result: conteo con coreografía (usa `emil` choreograph; `motion` solo si hace falta), quién votó a quién y el anuncio con su texto exacto. End: ganador según el tipo, palabra(s), lista de roles con colores de equipo, "Esta ronda era: …" para sorpresas, y los botones Otra ronda y Nueva partida.
**Entregable:** todos los finales de la sección 1.4 se ven correctamente.

**Paso 13: Pase de movimiento**
Aplica `/find-animation-opportunities` y `/animate` de emil. Revisa con `/review-animations`. Comprueba `prefers-reduced-motion`. Confirma que ninguna animación delata el rol ni el tipo de ronda.
**Entregable:** sin jank (60 fps en un Android de gama media, perfil de Chrome DevTools con CPU ×4).

**Paso 14: Sensación nativa y pulido**
Aplica `/mobile-native` y `/gestures` (solo si encaja: por ejemplo, el sheet de reglas que se cierra deslizando). Haz la pasada de detalles con `make-interfaces-feel-better`. Crítica final con `impeccable`. Audita con `hallmark` en modo auditoría (no rediseñar) y corrige lo que marque como "look de IA". Prueba con datos extremos usando `/break-ui`: nombres de 20 caracteres, 15 jugadores y palabras largas de Caos.
**Entregable:** lista de hallazgos resuelta y anotada en `DESIGN.md` (usa `/learn-taste`).

**Paso 15: E2E con Playwright**
Escribe los specs de la sección 13 y ejecútalos en Pixel 7, iPhone 13 y 320×568.
**Entregable:** `pnpm test:e2e` en verde.

**Paso 16: PWA y despliegue**
Configura `vite-plugin-pwa` (manifest: nombre "El Impostor", `display: standalone`, colores tomados de los tokens de `DESIGN.md`, iconos 192/512 y precache de todo el bundle con las fuentes). Prueba offline en `pnpm preview` con la red desactivada. Despliega en Vercel o GitHub Pages. Corre `/ponytail-audit` sobre todo el repo y la detección de código duplicado de graphify. Revisa cada hallazgo a mano antes de fusionar nada, y elimina lo sobrante.
**Entregable:** URL pública que se puede añadir a la pantalla de inicio y que funciona en modo avión.

---

## 10. Setup del Entorno

### Prerequisitos
- Node.js 22 LTS
- pnpm 9+ (`corepack enable`)
- Claude Code con el plugin ponytail y las skills de la sección 14

### Variables de entorno
| Variable | Descripción | De dónde |
|---|---|---|
| `VITE_E2E` | `1` solo al construir para E2E: habilita `seed` y `forceKind` | Lo fija `playwright.config.ts` en su `webServer` |

No hay secretos ni claves.

### Comandos iniciales
```bash
pnpm install
pnpm dev            # http://localhost:5173 (usar --host para probar en el celular por la red local)
pnpm test           # Vitest
pnpm test:e2e       # Playwright (levanta vite con VITE_E2E=1)
pnpm build && pnpm preview
```

---

## 11. Dependencias

### Core
| Paquete | Propósito |
|---|---|
| react, react-dom | UI |
| tailwindcss, @tailwindcss/vite | Estilos y tokens |
| shadcn/ui (código copiado) + sus dependencias (radix, class-variance-authority, clsx, tailwind-merge) | Componentes accesibles |
| lucide-react | Iconos |
| @fontsource(-variable)/<fuentes elegidas en el Paso 2> | Fuentes autoalojadas |
| motion (opcional) | Solo si la coreografía de Result no sale bien con CSS |

### Dev
| Paquete | Propósito |
|---|---|
| vite, @vitejs/plugin-react, typescript | Build |
| vite-plugin-pwa | Instalable y offline |
| vitest, @vitest/coverage-v8 | Tests del motor |
| @playwright/test | E2E |
| eslint + typescript-eslint | Lint |

Cualquier dependencia nueva fuera de esta lista requiere una línea de justificación en el commit. Ponytail lo vigila.

---

## 12. Despliegue

### Hosting
Sitio estático. Recomendado: **Vercel Hobby**, que detecta Vite (build `pnpm build`, salida `dist/`). Alternativa: GitHub Pages con `base` configurada en `vite.config.ts`.

### CI/CD
GitHub Actions opcional: en cada push corre `pnpm test` y `pnpm test:e2e` en Chromium. Vercel hace los deploys de preview y de producción desde `main`.

### Dominio
No hace falta. La URL de Vercel basta. En el celular: abrir la URL → Compartir → "Añadir a pantalla de inicio".

### Entornos
Solo `dev` (local) y `producción`. El modo E2E es un build de dev con `VITE_E2E=1`.

---

## 13. Testing

### Unitarios (Vitest)
- `draw.test.ts`: invariantes de la sección 4.4 con 10 000 semillas por cada `n` de 4 a 15.
- `engine.test.ts`: cada acción, la idempotencia del `expect`, cada anuncio y cada final de los 6 tipos de ronda.
- `storage.test.ts`: ida y vuelta, versión desconocida y JSON corrupto.

### E2E (Playwright, viewport de celular)
Helpers: `startRound(page, {names, seed, forceKind})`, `revealAll(page)`, `playVuelta(page)` y `voteAll(page, targetsByVoter)`. Con semillas fijas se sabe quién es impostor leyendo `window.__impostorDebug` (expuesto solo con `VITE_E2E=1`).

Rondas completas:
- Ronda normal con 4 jugadores en la que ganan los inocentes, y otra en la que el impostor da la primera pista.
- Ronda en la que ganan los impostores al igualar en número.
- Rondas con 2 y 3 impostores, con el anuncio "Todavía quedan impostores".
- Cada ronda sorpresa forzada, de principio a fin, con su pantalla final.

Escenarios no idóneos:
- Recargar la página en cada fase (y que la tarjeta quede oculta tras recargar en el reparto).
- Varios empates seguidos (5 o más vueltas).
- Intentar empezar con 3 jugadores, con nombres vacíos o con nombres repetidos (incluso "Ana" y "ána").
- Doble toque rápido en Siguiente durante el reparto (nadie se salta).
- Botón Atrás del navegador a mitad del reparto.
- Reiniciar a mitad de la votación, tanto Otra ronda como Nueva partida.
- Pantalla de 320 px de ancho y celular en horizontal.
- **Indistinguibilidad:** en una ronda normal y en una sorpresa con la misma semilla visual, las capturas de reveal (oculto), clues, vote y result son idénticas salvo nombres y palabras. Se compara el DOM sin textos o se usan capturas con máscara.
- Offline: con el contexto sin red tras la primera carga (en el build de preview), la app carga y se juega.

### Accesibilidad
Revisión con `@axe-core/playwright` en Home, Setup, Vote y End, sin violaciones serias. Es opcional pero recomendado.

---

## 14. Skills a Usar Durante la Construcción

| Skill | Cuándo usar | Por qué |
|---|---|---|
| **ponytail** | **Siempre activo** desde el Paso 0. `/ponytail-review` al cerrar cada paso. `/ponytail-audit` en el Paso 16 | Obliga a reutilizar lo que ya existe, usar lo nativo y no sobreconstruir |
| `/ui-ux-pro-max` | Paso 2 (y cuando haga falta un valor nuevo) | **Define** paleta, tipografía y estilo a partir del brief de la sección 7.1 |
| `impeccable` | Pasos 2, 8 y 14 | Director de diseño: fija la dirección, la jerarquía y hace la crítica final |
| `/shadcn` (shadcn-ui/ui) | Pasos 1 y 8 | Añadir y personalizar componentes |
| `transitions.dev` | Pasos 9, 12 y 13 | Transiciones CSS listas: aparición de tarjeta, diálogos y confirmaciones |
| emil: `/animate`, `/choreograph`, `/find-animation-opportunities`, `/review-animations` | Pasos 12 y 13 | Curvas y duraciones correctas, y coreografía del conteo de votos |
| emil: `/mobile-native`, `/gestures` | Paso 14 | Que la web se sienta como app nativa del celular |
| emil: `/break-ui`, `/learn-taste` | Paso 14 | Datos extremos y guardar correcciones de diseño en `DESIGN.md` |
| `make-interfaces-feel-better` | Paso 14 | Detalles: alineación óptica, radios concéntricos, áreas táctiles y estados |
| `hallmark` (solo modo auditoría) | Paso 14 | Linter de "look hecho con IA". No usar sus temas para rediseñar |
| Playwright (`/playwright-cli` o plugin) | Paso 15 | E2E y escenarios no idóneos |
| **graphify** | Indexación completa al final del Paso 1. Antes de crear cualquier archivo, función, tipo o componente nuevo. Detección de duplicados en el Paso 16 | Comprueba si algo ya existe (código y blueprint) antes de crearlo. Complementa a ponytail |

**No usar:** `taste-skill` (orientada a webs de empresas, chocaría con impeccable) ni `boneyard` (no hay pantallas de carga).

**Jerarquía de criterio si dos skills se contradicen:** este blueprint > `DESIGN.md` > impeccable > el resto.

---

## 15. CLAUDE.md para el Proyecto

```markdown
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
```

---

## 16. Reglas No Negociables

1. **Las reglas de la sección 1.4 son ley.** Ningún "mejoramiento" del juego sin que el usuario lo pida: nada de puntos, temporizadores, pistas para el impostor ni "última oportunidad".
2. **Indistinguibilidad total hasta la pantalla final:** mismas tarjetas, colores, anuncios, animaciones y tiempos en rondas normales y sorpresa, para cualquier rol.
3. **Nunca se muestra el número de impostores** antes de End, ni siquiera de forma indirecta (por ejemplo, "quedan 2").
4. **Sorteo íntegro:** el azar solo sale de `rng.ts`. En producción la semilla sale de `crypto.getRandomValues`. Forzar el tipo de ronda o la semilla solo es posible en dev o E2E.
5. **Motor puro y testeado:** `src/game/` sin React ni DOM, con todas las condiciones de fin cubiertas por tests.
6. **Mobile-first real:** usable a 320 px, botón principal al alcance del pulgar, áreas táctiles ≥ 48 px y safe areas.
7. **Offline y sin servidor:** sin llamadas de red en tiempo de ejecución, con fuentes autoalojadas.
8. **Robustez de fiesta:** toques dobles idempotentes, recarga sin pérdida de estado (con la tarjeta oculta tras recargar) y botón Atrás protegido.
9. **Ponytail:** reutilizar antes de crear, lo nativo antes que una dependencia. Sin dependencias fuera de la sección 11 sin justificarlas.
10. **Accesibilidad:** foco visible con el token de acento, contraste AA o superior, `aria-label` en los botones de icono y `prefers-reduced-motion`.

### Backlog (fuera de v1, no construir)
- Broma preparada: el moderador elige a la víctima y escribe la palabra (por ejemplo, "la prima de X") desde la esquina discreta, y la siguiente ronda es esa broma.
- Botón para retirar a un jugador a mitad de ronda.
- Palabras propias del grupo.
- Algo especial tras 3 empates seguidos.
