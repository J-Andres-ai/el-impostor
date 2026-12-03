import { useEffect } from 'react'
import { NextButton } from '@/components/NextButton'
import { PlayerTile } from '@/components/PlayerTile'
import { Button } from '@/components/ui/button'
import type { Dispatch } from '@/game/engine'
import { play } from '@/lib/sound'
import type { GameState, RoundKind, Winner } from '@/game/types'

const KIND_LABEL: Record<Exclude<RoundKind, 'normal'>, string> = {
  'sin-impostores': 'Sin impostores',
  'todos-impostores': 'Todos impostores',
  'uno-contra-todos': 'Uno contra todos',
  caos: 'Caos',
  broma: 'La broma',
}

function title(winner: Winner, kind: RoundKind) {
  switch (winner.type) {
    case 'inocentes': return 'Ganan los inocentes'
    case 'impostores': return 'Ganan los impostores'
    case 'inocente-solitario': return 'Gana el inocente'
    case 'nadie': return kind === 'sin-impostores' ? '¡No había impostor!' : '¡Todos eran impostores!'
  }
}

/** Fin de ronda: la única pantalla (con Result) que usa colores de equipo y revela el tipo. */
export function End({ state, dispatch }: { state: GameState; dispatch: Dispatch }) {
  const { phase, round, players } = state
  useEffect(() => play('fanfare'), [])
  if (phase.name !== 'end' || !round) return null

  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? ''
  const caos = round.kind === 'caos'
  const word = round.seats.find((s) => s.word)?.word

  return (
    // El dock lleva dos botones: más aire abajo para que no tape la última ficha.
    <main className="pantalla pb-[calc(11rem+env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-3">
        {round.kind !== 'normal' && (
          <p className="font-display text-2xl font-black uppercase text-muted">Esta ronda era: {KIND_LABEL[round.kind]}</p>
        )}
        <h1 className="placa placa-pantalla text-accent">{title(phase.winner, round.kind)}</h1>
        {word && !caos && (
          <p className="text-lg">La palabra era <strong className="font-display text-2xl font-black uppercase">{word}</strong></p>
        )}
        {caos && <p className="text-lg">Cada inocente tenía una palabra distinta.</p>}
      </div>

      <ul aria-label="Roles" className="grid grid-cols-2 gap-3 min-[600px]:grid-cols-3">
        {round.seats.map((s) => (
          <li key={s.playerId} className="contents">
            <PlayerTile name={nameOf(s.playerId)} note={s.alive ? undefined : 'Fuera'}>
              <span className={`font-bold ${s.role === 'impostor' ? 'text-impostor' : 'text-inocente'}`}>
                {s.role === 'impostor' ? 'Impostor' : 'Inocente'}
              </span>
              {caos && s.word && <span className="text-sm">{s.word}</span>}
            </PlayerTile>
          </li>
        ))}
      </ul>

      <div className="dock">
        <NextButton key="end" onPress={() => dispatch({ type: 'RESTART_ROUND' })}>Otra ronda</NextButton>
        <Button variant="secondary" onClick={() => dispatch({ type: 'NEW_GAME' })}>Nueva partida</Button>
      </div>
    </main>
  )
}
