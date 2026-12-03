# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Grupos de amigos de 18 a 35 años que se juntan en persona, a menudo de noche y con poca luz. Juegan de 4 a 15 personas (mínimo 4) con **un solo dispositivo**: un celular que pasa de mano en mano, o una laptop o PC cuya pantalla se proyecta para todos, con un moderador opcional que la maneja. Las sesiones duran de 30 a 90 minutos.

## Product Purpose
Jugar al juego viral del impostor sin papel, sin moderador obligatorio y sin discusiones sobre las reglas. La app reparte en secreto la palabra, marca los turnos de pistas, recoge los votos uno por uno y anuncia los resultados. El éxito es que una ronda de 6 jugadores se juegue entera sin que nadie pregunte "¿y ahora qué?".

## Positioning
No es un producto para el mercado: es para un grupo de amigos, pero con un diseño excepcional que se sienta como una app nativa. Tiene rondas sorpresa ocultas que se ven idénticas a una normal hasta la pantalla final.

## Operating Context
- Pantalla vista de reojo por varias personas; también proyectada a distancia en laptop o PC.
- Dos usos: pantalla fija con moderador (los jugadores dan la espalda) o pasando el teléfono. La app funciona igual en ambos.
- Uso real de fiesta: toques dobles, recargas, botón Atrás y empates repetidos.

## Capabilities and Constraints
- Reglas y flujo: `docs/blueprint.md` §1.4 es la fuente de verdad.
- Sin backend, sin cuentas y sin red en tiempo de ejecución. Debe funcionar en modo avión y ser instalable como PWA.
- Ninguna pantalla anterior a la final puede revelar el tipo de ronda, el número de impostores ni quién es impostor.
- Español de Perú, con tuteo.

## Brand Commitments
Nombre: "El Impostor". No hay logo, mascota ni referencias visuales previas: la dirección visual parte de cero (brief en `docs/blueprint.md` §7.1).

## Evidence on Hand
No hay testimonios, métricas ni assets de marca. No se deben inventar.

## Product Principles
1. La privacidad manda: nada en pantalla filtra roles ni el tipo de ronda.
2. Las reglas no se discuten: la app las aplica tal como dice el blueprint.
3. Robustez de fiesta: ningún toque doble, recarga ni botón Atrás rompe la ronda.
4. Se lee a distancia: desde un brazo en el celular o desde el sofá en la proyección.

## Accessibility & Inclusion
WCAG AA como mínimo, `prefers-reduced-motion`, áreas táctiles ≥ 48 px y foco visible.
