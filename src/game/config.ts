// Constantes ajustables del juego (docs/blueprint.md §1.4 y §1.5).

export const MIN_PLAYERS = 4
export const MAX_PLAYERS = 15
export const MAX_NAME_LENGTH = 20

/** Probabilidad de que una ronda sea sorpresa con el interruptor encendido. */
export const SURPRISE_CHANCE = 1 / 6

/**
 * Sorteo del número de impostores (rondas normal y Caos). `weights[i]` es la
 * probabilidad de i + 1 impostores. La tabla ya respeta inocentes ≥ impostores + 2.
 */
export const IMPOSTOR_ODDS: { upTo: number; weights: number[] }[] = [
  { upTo: 5, weights: [1] },
  { upTo: 7, weights: [0.75, 0.25] },
  { upTo: MAX_PLAYERS, weights: [0.65, 0.25, 0.1] },
]
