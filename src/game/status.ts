// Texto de la isla de estado (StatusIsland): en qué punto va la partida.
import type { GameState, PlayerId } from '@/game/types'

/**
 * Solo depende de la fase y del avance de turnos, nunca del rol ni del tipo de ronda:
 * se ve igual para inocentes e impostores (CLAUDE.md, regla no negociable 1).
 * `null` en Inicio, donde no hay isla.
 */
export function statusLabel({ phase, round, players }: GameState): string | null {
  const r = round! // en reparto, pistas, voto y resultado siempre hay ronda (storage.ts lo valida)
  const alive = (id: PlayerId) => r.seats.some((s) => s.playerId === id && s.alive)
  switch (phase.name) {
    case 'home': return null
    case 'setup': return players.length === 1 ? '1 jugador' : `${players.length} jugadores`
    case 'reveal': return `Reparto · ${phase.index + 1} de ${r.seats.length}`
    case 'reveal-done': return 'Reparto listo'
    case 'clues': {
      const route = r.clueOrder.filter(alive)
      return `Vuelta ${r.vuelta} · Pista ${route.indexOf(r.clueOrder[phase.index]) + 1} de ${route.length}`
    }
    case 'vote': {
      const voters = r.seats.filter((s) => s.alive)
      return `Vuelta ${r.vuelta} · Voto ${voters.indexOf(r.seats[phase.index]) + 1} de ${voters.length}`
    }
    case 'result': return `Vuelta ${r.history.at(-1)!.vuelta} · Resultado`
    case 'end': return 'Fin de la ronda'
  }
}
