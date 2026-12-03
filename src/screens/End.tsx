import { useEffect, type CSSProperties } from 'react'
import { cn } from 'cn'
import { NextButton } from '@/components/NextButton'
import { PlayerTile } from '@/components/PlayerTile'
import { Button } from '@/components/ui/button'
import type { Dispatch } from '@/game/engine'
import { vibrate } from '@/lib/haptics'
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

// Confeti del bando ganador: 14 piezas en abanico, siempre iguales (sin azar). El ancho va en cqi
// para que ninguna pieza salga de la columna.
const CONFETI = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * 2 * Math.PI
  return {
    '--x': `${(Math.cos(a) * (28 + (i % 3) * 6)).toFixed(1)}cqi`,
    '--y': `${(Math.sin(a) * (3 + (i % 3) * 1.5) - 2).toFixed(2)}rem`,
    '--r': `${(i % 2 ? 1 : -1) * (140 + i * 20)}deg`,
  } as CSSProperties
})

/** Fin de ronda: la única pantalla (con Result) que usa colores de equipo y revela el tipo. */
export function End({ state, dispatch }: { state: GameState; dispatch: Dispatch }) {
  const { phase, round, players } = state
  // Las rondas troll (Sin impostores, Todos impostores) no tienen ganador: se burlan de la mesa.
  const troll = phase.name === 'end' && phase.winner.type === 'nadie'
  useEffect(() => {
    play(troll ? 'trombone' : 'fanfare')
    // Vibra cuando aparece el título. El timer con limpieza evita que StrictMode la duplique.
    const t = setTimeout(() => vibrate('final'), 0)
    return () => clearTimeout(t)
  }, [troll])
  if (phase.name !== 'end' || !round) return null

  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? ''
  const caos = round.kind === 'caos'
  const word = round.seats.find((s) => s.word)?.word
  // Celebran los del bando ganador; en una ronda troll, todos niegan con la cabeza.
  const party = round.seats.filter((s) => troll || (phase.winner.type === 'impostores') === (s.role === 'impostor'))

  return (
    // El dock lleva dos botones: más aire abajo para que no tape la última ficha.
    <main className="pantalla pb-[calc(11rem+env(safe-area-inset-bottom))]">
      <div className="relative flex flex-col gap-3">
        {round.kind !== 'normal' && (
          <p className="font-display text-2xl font-black uppercase text-muted">Esta ronda era: {KIND_LABEL[round.kind]}</p>
        )}
        <h1 className={cn('placa placa-pantalla text-accent', troll ? 'burla' : 'celebra')}>{title(phase.winner, round.kind)}</h1>
        {!troll && (
          <span aria-hidden="true" className="confeti" style={{ '--equipo': `var(--color-${phase.winner.type === 'impostores' ? 'impostor' : 'inocente'})` } as CSSProperties}>
            {CONFETI.map((style, i) => <i key={i} style={style} />)}
          </span>
        )}
        {word && !caos && (
          <p className="text-lg">La palabra era <strong className="font-display text-2xl font-black uppercase">{word}</strong></p>
        )}
        {caos && <p className="text-lg">Cada inocente tenía una palabra distinta.</p>}
      </div>

      <ul aria-label="Roles" className="grid grid-cols-2 gap-3 min-[600px]:grid-cols-3">
        {round.seats.map((s) => (
          <li
            key={s.playerId}
            className={cn('grid', party.includes(s) && (troll ? 'niega' : 'salta'))}
            style={{ '--i': party.indexOf(s) } as CSSProperties}
          >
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
