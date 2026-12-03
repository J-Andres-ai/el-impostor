import { NextButton } from '@/components/NextButton'
import { PlayerTile } from '@/components/PlayerTile'
import type { Dispatch } from '@/game/engine'
import { vibrate } from '@/lib/haptics'
import type { GameState } from '@/game/types'

export function Vote({ state, dispatch }: { state: GameState; dispatch: Dispatch }) {
  const { phase, round, players } = state
  if (phase.name !== 'vote' || !round) return null

  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? ''
  const voter = round.seats[phase.index].playerId
  // Sin `selected` en la key: elegir no rearma el botón; cambiar de votante sí.
  const key = `${phase.index}-${phase.picking}`

  if (!phase.picking) {
    return (
      <main className="pantalla justify-center">
        <div className="flex flex-col gap-2">
          <p className="text-lg text-muted">Turno de votar</p>
          <h1 className="placa placa-pantalla text-accent [overflow-wrap:anywhere]">{nameOf(voter)}</h1>
        </div>
        <p className="text-lg">Vota sin que nadie vea la pantalla.</p>
        <div className="dock">
          <NextButton key={key} onPress={() => dispatch({ type: 'NEXT', expect: phase })}>Siguiente</NextButton>
        </div>
      </main>
    )
  }

  return (
    <main className="pantalla">
      <h1 className="placa placa-pantalla text-accent">¿Quién es?</h1>
      <div role="group" aria-label="Jugadores" className="grid grid-cols-2 gap-3 min-[600px]:grid-cols-3">
        {round.seats.filter((s) => s.alive).map((s) => {
          const self = s.playerId === voter
          return (
            <PlayerTile
              key={s.playerId}
              name={nameOf(s.playerId)}
              note={self ? 'Tú' : undefined}
              disabled={self}
              selected={phase.selected === s.playerId}
              onSelect={() => { vibrate('elegir'); dispatch({ type: 'SELECT_VOTE', targetId: s.playerId }) }}
            />
          )
        })}
      </div>
      <div className="dock">
        <NextButton key={key} disabled={!phase.selected} onPress={() => { vibrate('confirmar'); dispatch({ type: 'CONFIRM_VOTE', expect: phase }) }}>
          Confirmar voto
        </NextButton>
      </div>
    </main>
  )
}
