# DESIGN.md — El Impostor

Sistema de diseño definido en el Paso 2 del blueprint con `/ui-ux-pro-max` (insumos de paleta, tipografía y UX móvil) e `impeccable` (dirección, roll y crítica). El contrato de dirección vive en `.impeccable/surfaces/src-app-tsx.md`. Los tokens están en `src/index.css` (`@theme`). Jerarquía de criterio: `docs/blueprint.md` > este archivo > impeccable > el resto.

## Dirección: Letrero de combi

La ronda es un recorrido de combi: los turnos son paraderos y la app es el cobrador que canta quién sube. El mundo sale de las placas de ruta pintadas a mano y de los vinilos de las combis de Lima: placa amarilla, letra condensada negra con sombra roja pintada y boleto de papel. Así se siente como un juego de fiesta de aquí, sin neón morado ni look de formulario.

- **Escena física:** amigos en una sala con poca luz, de noche, mirando el celular de reojo o una pantalla proyectada. Por eso el tema es **oscuro y único** (no hay tema claro).
- **Estrategia de color:** contenida. Asfalto cálido de fondo, una sola placa amarilla como acento y el rojo solo como sombra de la rotulación. Los colores de equipo aparecen únicamente en Result y End.
- **Decisiones de /ui-ux-pro-max descartadas:** "Retro-Futurism" (neón y scanlines, el look de IA que el brief prohíbe), la paleta rosa sobre fondo claro (no sirve de noche) y Fredoka/Nunito (infantil). Se tomaron sus guías UX: áreas táctiles, `touch-action`, `prefers-reduced-motion`, sin emojis como iconos y 8 px entre controles.
- **Roll de impeccable:** degradado (telemetría apagada, sin challengers). Asignó el candidato 5 de 7 ("Letrero de combi") y lo aprobó el usuario en la página de decisión. Construcción guiada por código, sin comps.

## Tokens (§7.2)

| Token | Valor | Rol |
|---|---|---|
| `--color-bg` | `#16120F` | Asfalto nocturno cálido, fondo de la app |
| `--color-surface` | `#231D18` | Fichas, sheet, botón secundario |
| `--color-surface-raised` | `#F2EBDC` | Papel del boleto (tarjeta secreta) |
| `--color-border` | `#3D342C` | Bordes y divisores |
| `--color-text` | `#F4EFE4` | Texto principal |
| `--color-muted` | `#A89D8F` | Texto secundario e interruptor sorpresa |
| `--color-accent` | `#F5C518` | Placa amarilla: botón principal, foco, voto elegido, jugador de turno |
| `--color-accent-ink` | `#16120F` | Texto sobre la placa |
| `--color-impostor` | `#F2564B` | Rol impostor, **solo Result y End** |
| `--color-inocente` | `#4FA8F0` | Rol inocente, **solo Result y End** |
| `--color-destructive` | `#B42324` | Confirmar Reiniciar, **solo en su diálogo** |
| `--font-display` | Big Shoulders (variable, 900) | Títulos, nombres de turno y palabra secreta |
| `--font-body` | Atkinson Hyperlegible Next (variable) | Texto corrido y controles |
| `--radius-control` | `0.625rem` (10 px) | Botones e inputs |
| `--radius-card` | `0.875rem` (14 px) | Fichas y sheet |
| `--radius-secret` | `0.375rem` (6 px) | Boleto (esquinas de papel cortado) |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Toda la UI |
| `--duration-fast` | `140ms` | Presión de botones y cambios de estado |
| `--duration-base` | `180ms` | Transición entre pantallas (fijada por §9 Paso 7) |
| `--duration-reveal` | `320ms` | Aparición del boleto (igual para todos los roles) |

Tokens auxiliares fuera de §7.2: `--color-ink` (`#16120F`, tinta sobre el boleto) y `--color-paint` (`#D7261E`, sombra de la letra pintada, nunca usado como texto). Utilidades: `placa` (letra de rótulo con sombra roja) y `boleto` (papel con troquel lateral). Las variables de shadcn (`primary`, `background`, `ring`…) son alias de estos tokens.

Fuentes autoalojadas con `@fontsource-variable/big-shoulders` y `@fontsource-variable/atkinson-hyperlegible-next`. Atkinson Hyperlegible está hecha para distinguir letras a baja visión, lo que sirve para leer de reojo y a distancia.

## Reglas de estilo

1. **La placa manda.** El nombre del jugador de turno y los títulos van con `placa`, en tamaño fluido `clamp(2.25rem, 16cqi, 6rem)` dentro de un contenedor (`@container`). Nunca más de 6rem, y el corte de palabra (`overflow-wrap: anywhere`) queda solo como último recurso.
2. **Un solo amarillo por pantalla con peso.** El acento marca lo accionable o lo actual: el botón principal, el jugador de turno y el voto seleccionado. No se usa como decoración.
3. **El rojo pintado es sombra, no texto.** `--color-paint` solo aparece en el `text-shadow` de `placa`. Así no se confunde con `--color-impostor` antes de End.
4. **El boleto es idéntico para todos los roles.** Mismo papel, troquel, tamaño, tipografía y animación. Solo cambia el texto, que siempre va en tinta `--color-ink` y nunca en `--color-muted` (2.2:1 sobre el papel). Sin etiquetas encima de la palabra.
5. **Botón principal = placa amarilla fija abajo.** Va a ancho completo, mide 56 px (`Button size="lg"`), en display mayúscula y por encima de `env(safe-area-inset-bottom)`. Los secundarios miden 48 px. Las sombras de caja duras están prohibidas: la profundidad viene del color de superficie.
6. **Sin adornos de IA.** Nada de gradientes, glass, kickers o eyebrows, emojis ni barras laterales de color. Los iconos son de lucide, con un solo trazo.
7. **Movimiento corto y neutral.** Se animan `transform` y `opacity` con `--ease-out`. Con `prefers-reduced-motion: reduce` solo quedan fundidos. Ninguna duración ni curva depende del rol o del tipo de ronda.
8. **Proyección.** Desde 1024 × 700 px el `font-size` raíz escala con la altura (`clamp(16px, 2.2vh, 30px)`). La columna de 30rem (~480 px) crece en proporción y se lee desde el sofá.

## Verificación (Paso 2)

Contraste WCAG medido sobre los valores finales:

| Par | Ratio | Uso |
|---|---|---|
| text / bg | 16.24 | Texto principal |
| text / surface | 14.53 | Texto en fichas |
| muted / bg | 6.99 | Texto secundario |
| muted / surface | 6.26 | Texto secundario en fichas |
| accent-ink / accent | 11.43 | Texto del botón principal |
| accent / bg | 11.43 | Jugador de turno en amarillo |
| ink / surface-raised | 15.69 | Palabra del boleto |
| impostor / surface | 4.93 | Rol impostor (AA texto normal) |
| inocente / surface | 6.50 | Rol inocente |
| text / destructive | 5.71 | Botón Reiniciar del diálogo |
| muted al 58 % / bg | ≈ 3.1 | `SurpriseToggle`: bajo contraste, pero cumple el mínimo de 3:1 para controles (WCAG 1.4.11) |

Restricciones de §7.3 comprobadas en la página de prueba (capturas en `.impeccable/review/paso2*`, a 320, 360 y 1440 px):

- La tarjeta secreta comparte componente y estilo en sus dos variantes.
- El color de equipo no aparece antes de Result.
- Las fuentes son locales.
- El layout aguanta 320 px sin desbordes y crece en proyección.
- El botón principal mide 56 px y los controles, 48 px o más.
- `prefers-reduced-motion` queda en `src/index.css`.
- La palabra del boleto mide 44 px o más a 360 px.


## Componentes construidos (Pasos 8–12)

- **Placa de pantalla:** `placa text-[clamp(2.25rem,16cqi,6rem)] text-accent`, una por pantalla. Es el único amarillo grande además del botón principal.
- **Boleto (`SecretCard`):** `boleto` + `t-panel-slide` (transitions.dev 07): 320 ms, 1.5 rem de subida y 2 px de blur. No recibe el rol.
- **Ficha (`PlayerTile`):** `surface`, `radius-card`, `border`. Seleccionada: anillo `accent` de 3 px. Propia: opacidad 50 % y nota "Tú". El nombre va en display con `clamp(1.125rem,6cqi,1.5rem)`.
- **Chips de categoría:** `ToggleGroup` outline de 48 px. Encendido: fondo `accent` y tinta `accent-ink`. Setup los oculta mientras haya una sola categoría (hoy: `todo`).
- **Dock y menú:** los dos fijos, con un degradado hacia `bg` para que el contenido pase por debajo sin chocar.
- **Result:** el anuncio va arriba y aterriza tras la pausa de suspenso (900 ms desde diciembre de 2026; ver Vibración y game feel); las barras crecen en ola (0, 40, 70, 92… tope 160 ms). Tiempos idénticos para los cuatro anuncios.
- **`NextButton`:** ignora los toques de sus primeros 300 ms tras cada cambio de fase, sin cambio visual.

## Hallazgos del Paso 14 (resueltos)

| Origen | Hallazgo | Resolución |
|---|---|---|
| make-interfaces-feel-better | `active:scale` no se animaba: Tailwind v4 usa la propiedad `scale` y la transición nombraba `transform` | La transición nombra `scale`; presión a 0.96 en botones, chips y fichas |
| mobile-native | Faltaban `theme-color`, `interactive-widget` y `user-select` en controles, y el sheet encadenaba el scroll | Meta tags en `index.html`; `user-select:none` y sin callout en `button` y `[role=switch]`; `overscroll-contain` en las reglas |
| break-ui | Numeración 10–15 cortada; nombre de 20 W fuera de la ruta de pistas; nombres partidos en fichas a 320 px | `w-7`; `max-w-full` + `overflow-wrap:anywhere`; nombre fluido con `cqi` |
| break-ui | El contenido pasaba por debajo del menú fijo transparente | Degradado de fondo en el menú, simétrico al dock |
| impeccable critique | El anuncio quedaba bajo el pliegue con 15 votantes | El anuncio va arriba del conteo |
| hallmark audit | `transition-all` en `ui/switch` (sin uso); scrollbar sin tema; falta `overflow-x: clip`; meta con punto medio | Borrados `switch` y `checkbox`; `scrollbar-color`; `overflow-x: clip` en `html` y `body`; "Votos de la vuelta N" |

**Excepciones registradas:** las etiquetas en mayúsculas ("Vuelta 1", "Categorías") usan la letra de placa sin tracking. Son parte de la dirección "Letrero de combi" (Hallmark gate 54). El stamp de Hallmark (gate 20) no aplica: esto fue una auditoría, no una página construida con Hallmark.

**Gusto aprendido:** en este juego el movimiento sirve a la privacidad antes que al lucimiento. Todo dura lo mismo sea cual sea el rol, la tarjeta se va sin animación y los pasos repetidos solo funden.

## Paleta clara y sonido (diciembre 2026)

A pedido del usuario, la paleta oscura "Letrero de combi" pasa a **blanco y azul eléctrico**. Se mantienen la letra de placa, el boleto troquelado y la coreografía.

| Token | Valor | Contraste |
|---|---|---|
| `bg` / `surface` | `#f5f7ff` / `#ffffff` | — |
| `text` | `#0b1233` | 17.1:1 sobre el fondo |
| `muted` | `#4a5578` | 6.9:1 |
| `accent` (títulos y botón principal) | `#2346e8`, con texto blanco | 6.3:1 sobre el fondo; 6.8:1 con blanco |
| `paint` (sombra de la placa) | `#ffc83d` | decorativa, nunca como texto |
| `surface-raised` (tarjeta secreta) | `#ffd84d` con tinta `#0b1233` | 13.2:1 |
| `border` | `#7f8bba` | 3.1:1: los campos se distinguen (WCAG 1.4.11) |
| `impostor` / `inocente` | `#c8211b` / `#0a7a45` | 5.3:1 / 5.1:1 |
| `destructive` | `#c21f1f`, con texto blanco | 6.0:1 |

El inocente pasa de azul a verde para no confundirse con el acento.

**Sonido** (`src/lib/sound.ts`): sintetizado con Web Audio, sin archivos ni red. Clic en cada botón, dos notas al mostrar la tarjeta, redoble de 400 ms en Result que remata con el anuncio, y arpegio en End. Ningún sonido depende del rol ni del tipo de ronda. Se silencia desde el menú y la preferencia se guarda en `localStorage`.

## Isla de estado ("floating notch")

Cápsula flotante arriba al centro, al estilo de la Dynamic Island: `src/components/StatusIsland.tsx`, estilos `.isla` en `src/index.css`, texto en `src/game/status.ts`.

- **Dónde:** en todas las pantallas menos Inicio. En Jugadores, el botón ‹ se queda aparte a la izquierda porque es navegación principal.
- **Cerrada:** muestra en qué punto va la partida: `5 jugadores`, `Reparto · 2 de 5`, `Reparto listo`, `Vuelta 1 · Pista 2 de 5`, `Vuelta 1 · Voto 3 de 5`, `Vuelta 1 · Resultado`, `Fin de la ronda`.
- **Abierta:** muestra Sonido, Vibración, Reglas y Reiniciar (este solo durante la ronda), cada una con ícono y nombre. Las acciones se reparten el ancho: cuatro caben a 320 px.
- **Cierre:** al tocar fuera, con Escape, al tocar la píldora o con Atrás del celular. Durante la ronda, Atrás primero cierra la isla y la siguiente vez pide confirmar la salida.
- **Privacidad:** el texto depende solo de la fase y del avance de turnos, nunca del rol ni del tipo de ronda. Lo prueban `status.test.ts` (las 5 rondas sorpresa dan los mismos textos que una normal) y el E2E de indistinguibilidad.
- **Color:** azul marino `--color-text` con texto `--color-bg` (16:1). El foco va en claro dentro de la isla porque el anillo azul no contrasta sobre el marino.
- **Movimiento:**
  - un solo fondo que se recorta con `clip-path`, sin animar ancho ni alto;
  - abre con resorte (`--ease-spring`: `linear()` con rebote 0.2 y 1.5 % de sobrepaso; `--duration-spring` 500 ms) y cierra en 180 ms ease-out;
  - las acciones aparecen 80 ms después de que empieza a crecer;
  - presionar la píldora hunde toda la isla (`scale` 0.97);
  - al cambiar el texto, solo un fundido de 140 ms;
  - con movimiento reducido no crece y solo funde.

## Vibración y game feel (diciembre 2026)

**Vibración** (`src/lib/haptics.ts`, librería `web-haptics`): es el único punto de la app que vibra, y solo en estos momentos.

| Momento | Pantalla | Patrón |
|---|---|---|
| Tocar a un jugador para votar | Vote | `selection` (muy suave) |
| Confirmar voto | Vote | `light` (suave) |
| Aterriza el anuncio de expulsión o empate | Result, a los 900 ms | `medium` |
| Aparece el ganador | End | `success` |

- Nunca vibra al mostrar u ocultar la tarjeta, en el reparto, en las pantallas de turno ni en las pistas.
- La vibración depende solo de lo que ya muestra la pantalla, nunca del rol ni del tipo de ronda: los cuatro anuncios vibran igual.
- El interruptor "Vibración" va en la isla. Está activado por defecto y la preferencia se guarda en `localStorage` (`impostor:vibracion`), como la del sonido.
- En Android la intensidad se simula con pulsos cortos. En iPhone (iOS 18 o superior), la librería activa el interruptor nativo del sistema.
- Lo prueban `e2e/vibracion.spec.ts` (nada en el reparto ni en las pistas, y nada con el interruptor apagado) y el E2E de indistinguibilidad (mismas vibraciones en las 5 rondas sorpresa).

**Game feel** (skill `game-feel`, solo en Result y End):

- **Pausa de suspenso:**
  - `SUSPENSE_MS` = 900 ms, en `src/lib/sound.ts`; en CSS es `--suspenso`.
  - Las barras crecen, todo queda quieto mientras sube el redoble, y el anuncio aterriza con el golpe del redoble y la vibración.
  - Dura lo mismo para cualquier resultado y tipo de ronda.
  - Con movimiento reducido la pausa se mantiene, porque no es movimiento.
- **Impacto de expulsión:** "Sale X" se sacude 180 ms con una oscilación amortiguada de 6 px como máximo. Es igual sea quien sea el expulsado. En un empate no hay sacudida.
- **End con ganador:**
  - el título entra con sobrepaso (`--ease-back`, 480 ms);
  - salta confeti: 14 piezas fijas, en el color del bando, amarillo y azul, durante 1,1 s, sin salir de la columna;
  - las fichas del bando ganador brincan en ola (60 ms entre una y otra, tope de 8);
  - suena el arpegio.
- **End troll** (Sin impostores, Todos impostores): el letrero se tambalea (900 ms), todas las fichas niegan con la cabeza y suena un trombón triste.
- **Dónde no hay:** en el reparto, en las pistas ni en los botones Siguiente.
- **Movimiento reducido:** sin sacudidas, saltos ni confeti; los títulos de End solo funden.
