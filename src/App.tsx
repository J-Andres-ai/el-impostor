import { useEffect, useReducer } from 'react'
import { initialState, reducer, debugAllowed } from '@/game/engine'
import { load, save } from '@/game/storage'
import { GameMenu } from '@/components/GameMenu'
import { useWakeLock } from '@/hooks/useWakeLock'
import { play } from '@/lib/sound'
import { Home } from '@/screens/Home'
import { Setup } from '@/screens/Setup'
import { Reveal } from '@/screens/Reveal'
import { Clues } from '@/screens/Clues'
import { Vote } from '@/screens/Vote'
import { Result } from '@/screens/Result'
import { End } from '@/screens/End'

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, () => load() ?? initialState)
  useEffect(() => {
    save(state)
    if (debugAllowed()) window.__impostorDebug = { state, dispatch }
  }, [state])
  useWakeLock(state.round !== null)
  // Clic en cualquier botón activo (los deshabilitados no disparan click).
  useEffect(() => {
    const onClick = (e: MouseEvent) => (e.target as Element).closest('button') && play('tap')
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  const props = { state, dispatch }
  // Fundido por sub-paso (votante, turno de reparto), igual para todos los roles. La tarjeta
  // (showing) y el índice de pistas no re-montan: tienen su propio movimiento.
  const { phase } = state
  const step = phase.name === 'vote' ? `vote-${phase.index}-${phase.picking}`
    : phase.name === 'reveal' ? `reveal-${phase.index}` : phase.name
  const screen = (() => {
    switch (state.phase.name) {
      case 'home': return <Home dispatch={dispatch} />
      case 'setup': return <Setup {...props} />
      case 'reveal':
      case 'reveal-done': return <Reveal {...props} />
      case 'clues': return <Clues {...props} />
      case 'vote': return <Vote {...props} />
      case 'result': return <Result {...props} />
      case 'end': return <End {...props} />
    }
  })()

  return (
    <>
      {state.phase.name !== 'home' && <GameMenu {...props} />}
      {/* Fundido de 180 ms al cambiar de pantalla (no en cada Siguiente). Sin transform: rompería el dock fijo. */}
      <div key={step} className="animate-in fade-in-0 duration-(--duration-base) ease-(--ease-out)">
        {screen}
      </div>
    </>
  )
}
