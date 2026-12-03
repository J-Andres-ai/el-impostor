import { useEffect, type CSSProperties } from 'react'
import { NextButton } from '@/components/NextButton'
import type { Dispatch } from '@/game/engine'
import { vibrate } from '@/lib/haptics'
import { play, SUSPENSE_MS } from '@/lib/sound'
import type { Announcement, GameState } from '@/game/types'

// Textos exactos de §1.4.
const ANNOUNCEMENT: Record<Announcement, string> = {
  empate: 'Empate: nadie sale',
  'no-era-impostor': 'No era impostor.',
  'era-impostor-quedan': 'Era impostor. Todavía quedan impostores.',
  'era-impostor': 'Era impostor.',
}

// Ola de barras: huecos que se acortan (0, 40, 70, 92… tope 160 ms).
const delay = (i: number) => ({ '--delay': `${Math.round(160 * (1 - 0.75 ** i))}ms` }) as CSSProperties

export function Result({ state, dispatch }: { state: GameState; dispatch: Dispatch }) {
  const { phase, round, players } = state
  const record = round?.history.at(-1)
  // Suspenso (game-feel): mismo redoble, misma pausa y misma vibración para cualquier anuncio y
  // cualquier tipo de ronda. El anuncio aterriza a los SUSPENSE_MS y en ese instante vibra.
  useEffect(() => {
    play('drum')
    const t = setTimeout(() => vibrate('anuncio'), SUSPENSE_MS)
    return () => clearTimeout(t)
  }, [])
  if (phase.name !== 'result' || !record) return null

  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? ''
  const tally = Object.entries(record.tally).sort((a, b) => b[1] - a[1])
  const max = tally[0][1]
  const tone = record.announcement === 'no-era-impostor' ? 'text-inocente' : 'text-impostor'

  return (
    <main className="pantalla" style={{ '--suspenso': `${SUSPENSE_MS}ms` } as CSSProperties}>
      <p className="font-display text-2xl font-black uppercase text-muted">Votos de la vuelta {record.vuelta}</p>

      {/* El anuncio va arriba: con 15 votantes el conteo baja del pliegue. Aterriza tras la pausa de
          suspenso, cuando la ola de barras ya terminó. La expulsión lleva además un impacto de 180 ms. */}
      <section aria-live="polite" className="anuncio flex flex-col gap-2 py-2">
        {record.expelled ? (
          <>
            <h1 className="impacto placa placa-pantalla text-accent [overflow-wrap:anywhere]">Sale {nameOf(record.expelled)}</h1>
            <p className={`font-display text-3xl font-black uppercase text-balance ${tone}`}>{ANNOUNCEMENT[record.announcement]}</p>
          </>
        ) : (
          <h1 className="placa placa-pantalla text-accent">{ANNOUNCEMENT.empate}</h1>
        )}
      </section>

      <ol aria-label="Conteo de votos" className="flex flex-col gap-2">
        {tally.map(([id, n], i) => (
          <li key={id} className="grid grid-cols-[minmax(0,7rem)_1fr_2ch] items-center gap-3">
            <span className="truncate font-bold">{nameOf(id)}</span>
            <span className="h-3 overflow-hidden rounded-full bg-surface">
              <span className="conteo-barra block h-full rounded-full bg-text" style={{ ...delay(i), width: `${(n / max) * 100}%` }} />
            </span>
            <span className="text-right font-display text-xl font-black tabular-nums">{n}</span>
          </li>
        ))}
      </ol>

      <section className="anuncio-fondo flex flex-col gap-2">
        <h2 className="font-display text-xl font-black uppercase text-muted">Quién votó a quién</h2>
        <ul className="grid grid-cols-1 gap-x-4 gap-y-1 min-[400px]:grid-cols-2">
          {Object.entries(record.votes).map(([voter, target]) => (
            <li key={voter} className="truncate">
              {nameOf(voter)} <span className="text-muted" aria-label="votó a">→</span> {nameOf(target)}
            </li>
          ))}
        </ul>
      </section>

      <div className="dock">
        <NextButton key={round!.history.length} onPress={() => dispatch({ type: 'NEXT', expect: phase })}>Siguiente</NextButton>
      </div>
    </main>
  )
}
