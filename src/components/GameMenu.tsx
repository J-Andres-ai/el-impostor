import { useState } from 'react'
import { ChevronLeft, CircleHelp, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { RulesSheet } from '@/components/RulesSheet'
import { useBackGuard } from '@/hooks/useBackGuard'
import type { Action, Dispatch } from '@/game/engine'
import type { GameState } from '@/game/types'

type Props = { state: GameState; dispatch: Dispatch }

export function GameMenu({ state, dispatch }: Props) {
  const [dialog, setDialog] = useState<'restart' | 'exit' | null>(null)
  const inRound = state.round !== null
  useBackGuard(inRound, () => setDialog('exit'))

  const run = (action: Action) => {
    setDialog(null)
    dispatch(action)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 mx-auto flex max-w-[30rem] items-center gap-1 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-3 bg-[linear-gradient(var(--color-bg)_calc(100%-1.25rem),transparent)]">
      {state.phase.name === 'setup' && (
        <Button variant="ghost" size="icon" aria-label="Volver al inicio" onClick={() => dispatch({ type: 'GO_HOME' })}>
          <ChevronLeft className="size-6" />
        </Button>
      )}
      <div className="ml-auto flex gap-1">
        <RulesSheet>
          <Button variant="ghost" size="icon" aria-label="Reglas">
            <CircleHelp className="size-6" />
          </Button>
        </RulesSheet>
        {inRound && (
          <Button variant="ghost" size="icon" aria-label="Reiniciar" onClick={() => setDialog('restart')}>
            <RotateCcw className="size-6" />
          </Button>
        )}
      </div>

      <Dialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent showCloseButton={false} className="gap-6 rounded-[var(--radius-card)] border p-6">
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
