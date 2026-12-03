import { useRef, useState } from 'react'
import { ChevronLeft, CircleHelp, RotateCcw, Vibrate, VibrateOff, Volume2, VolumeX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { RulesSheet } from '@/components/RulesSheet'
import { IslandAction, StatusIsland } from '@/components/StatusIsland'
import { useBackGuard } from '@/hooks/useBackGuard'
import { isVibrationOn, setVibrationOn } from '@/lib/haptics'
import { isMuted, setMuted } from '@/lib/sound'
import { statusLabel } from '@/game/status'
import type { Action, Dispatch } from '@/game/engine'
import type { GameState } from '@/game/types'

type Props = { state: GameState; dispatch: Dispatch }

/** Barra superior: volver (solo en Jugadores) y la isla de estado con el menú. */
export function GameMenu({ state, dispatch }: Props) {
  const [dialog, setDialog] = useState<'restart' | 'exit' | null>(null)
  const [open, setOpen] = useState(false)
  const [muted, setMutedState] = useState(isMuted)
  const [vibration, setVibrationState] = useState(isVibrationOn)
  const pill = useRef<HTMLButtonElement>(null)
  const inRound = state.round !== null
  // Atrás del celular: primero cierra la isla; con ella cerrada, pide confirmar la salida.
  useBackGuard(inRound, () => (open ? setOpen(false) : setDialog('exit')))

  const run = (action: Action) => {
    setDialog(null)
    dispatch(action)
  }
  // Al cerrar Reglas o un diálogo, el foco vuelve a la isla (sus acciones ya no se ven).
  const focusPill = (e: Event) => {
    e.preventDefault()
    pill.current?.focus()
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 mx-auto flex min-h-[calc(max(0.5rem,env(safe-area-inset-top))+3.75rem)] max-w-(--columna) items-start px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-3 bg-[linear-gradient(var(--color-bg)_calc(100%-1.25rem),transparent)]">
      {state.phase.name === 'setup' && (
        <Button variant="ghost" size="icon" aria-label="Volver al inicio" onClick={() => dispatch({ type: 'GO_HOME' })}>
          <ChevronLeft className="size-6" />
        </Button>
      )}

      <StatusIsland
        label={statusLabel(state) ?? ''}
        open={open}
        onOpenChange={setOpen}
        pillRef={pill}
        className="absolute top-[max(0.5rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2"
      >
        <IslandAction
          icon={muted ? VolumeX : Volume2}
          label="Sonido"
          aria-pressed={!muted}
          onClick={() => { setMuted(!muted); setMutedState(!muted) }}
        />
        <IslandAction
          icon={vibration ? Vibrate : VibrateOff}
          label="Vibración"
          aria-pressed={vibration}
          onClick={() => { setVibrationOn(!vibration); setVibrationState(!vibration) }}
        />
        <RulesSheet onCloseAutoFocus={focusPill}>
          <IslandAction icon={CircleHelp} label="Reglas" onClick={() => setOpen(false)} />
        </RulesSheet>
        {inRound && (
          <IslandAction icon={RotateCcw} label="Reiniciar" onClick={() => { setOpen(false); setDialog('restart') }} />
        )}
      </StatusIsland>

      <Dialog open={dialog !== null} onOpenChange={(isOpen) => !isOpen && setDialog(null)}>
        <DialogContent showCloseButton={false} onCloseAutoFocus={focusPill} className="gap-6 rounded-[var(--radius-card)] border p-6">
          <DialogHeader className="text-left">
            <DialogTitle className="placa text-4xl text-accent">
              {dialog === 'exit' ? '¿Salir de la ronda?' : '¿Reiniciar?'}
            </DialogTitle>
            <DialogDescription className="text-base text-muted">
              {dialog === 'exit' ? 'Se pierde la ronda en curso.' : 'La ronda en curso se pierde.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col gap-3 sm:flex-col">
            {dialog === 'exit' ? (
              <Button variant="destructive" onClick={() => run({ type: 'GO_HOME' })}>Salir</Button>
            ) : (
              <>
                <Button variant="destructive" onClick={() => run({ type: 'RESTART_ROUND' })}>Otra ronda (mismos jugadores)</Button>
                <Button variant="secondary" onClick={() => run({ type: 'NEW_GAME' })}>Nueva partida</Button>
              </>
            )}
            <DialogClose asChild>
              <Button variant="ghost">{dialog === 'exit' ? 'Seguir jugando' : 'Cancelar'}</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  )
}
