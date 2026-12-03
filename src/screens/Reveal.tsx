import { useEffect, useRef, useState } from 'react'
import { NextButton } from '@/components/NextButton'
import { SecretCard } from '@/components/SecretCard'
import type { Dispatch } from '@/game/engine'
import type { GameState } from '@/game/types'

export function Reveal({ state, dispatch }: { state: GameState; dispatch: Dispatch }) {
  const { phase, round, players } = state
  // Si la pestaña se oculta con la tarjeta a la vista, al volver se ve otra vez el turno.
  const [covered, setCovered] = useState(false)
  const showing = useRef(false)
  showing.current = phase.name === 'reveal' && phase.showing
  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && showing.current && setCovered(true)
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [])

  const next = () => dispatch({ type: 'NEXT', expect: phase })
  const key = JSON.stringify(phase) + covered

  if (phase.name === 'reveal-done') {
    return (
      <main className="pantalla justify-center">
        <h1 className="placa text-[clamp(2.25rem,16cqi,6rem)] text-accent">Todos vieron su tarjeta</h1>
        <p className="text-lg text-muted">Ahora, las pistas.</p>
        <div className="dock"><NextButton key={key} onPress={next}>Empezar</NextButton></div>
      </main>
    )
  }
  if (phase.name !== 'reveal' || !round) return null

  const seat = round.seats[phase.index]
  const name = players.find((p) => p.id === seat.playerId)?.name ?? ''

  if (phase.showing && !covered) {
    return (
      <main className="pantalla justify-center">
        <SecretCard text={seat.word ?? 'Eres el impostor'} />
        <div className="dock"><NextButton key={key} onPress={next}>Siguiente</NextButton></div>
      </main>
    )
  }

  return (
    <main className="pantalla justify-center">
      <div className="flex flex-col gap-2">
        <p className="text-lg text-muted">Turno de</p>
        <h1 className="placa text-[clamp(2.25rem,16cqi,6rem)] text-accent [overflow-wrap:anywhere]">{name}</h1>
      </div>
      <p className="text-lg">Que los demás miren a otro lado.</p>
      <div className="dock">
        <NextButton key={key} onPress={covered && phase.showing ? () => setCovered(false) : next}>Siguiente</NextButton>
      </div>
    </main>
  )
}
