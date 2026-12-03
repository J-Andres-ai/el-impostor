import { cn } from 'cn'
import { NextButton } from '@/components/NextButton'
import type { Dispatch } from '@/game/engine'
import type { GameState } from '@/game/types'

export function Clues({ state, dispatch }: { state: GameState; dispatch: Dispatch }) {
  const { phase, round, players } = state
  if (phase.name !== 'clues' || !round) return null

  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? ''
  // La ruta de la vuelta: clueOrder sin expulsados, como paraderos.
  const route = round.clueOrder
    .map((id, i) => ({ id, i, alive: round.seats.some((s) => s.playerId === id && s.alive) }))
    .filter((r) => r.alive)
  const current = round.clueOrder[phase.index]
  const isLast = route.at(-1)!.i === phase.index

  return (
    <main className="pantalla">
      <p className="font-display text-2xl font-black uppercase text-muted">Vuelta {round.vuelta}</p>

      <div className="flex flex-1 flex-col justify-center gap-2">
        <p className="text-lg text-muted">Da su pista</p>
        <h1 key={phase.index} className="animate-in fade-in-0 duration-(--duration-fast) placa text-[clamp(2.25rem,16cqi,6rem)] text-accent [overflow-wrap:anywhere]">{nameOf(current)}</h1>
      </div>

      <ol aria-label="Orden de la vuelta" className="flex flex-wrap gap-x-3 gap-y-1 font-display text-xl font-bold uppercase">
        {route.map((r) => (
          <li
            key={r.id}
            aria-current={r.i === phase.index ? 'step' : undefined}
            className={cn('max-w-full [overflow-wrap:anywhere]', r.i < phase.index ? 'text-muted line-through' : r.i === phase.index && 'text-accent')}
          >
            {nameOf(r.id)}
          </li>
        ))}
      </ol>

      <div className="dock">
        <NextButton key={JSON.stringify(phase)} onPress={() => dispatch({ type: 'NEXT', expect: phase })}>
          {isLast ? 'Votar' : 'Siguiente'}
        </NextButton>
      </div>
    </main>
  )
}
