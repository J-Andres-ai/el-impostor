import { useState } from 'react'
import { CircleAlert, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { SurpriseToggle } from '@/components/SurpriseToggle'
import { MAX_NAME_LENGTH, MAX_PLAYERS, MIN_PLAYERS } from '@/game/config'
import { nameErrors, type Dispatch } from '@/game/engine'
import type { Category, GameState, Player } from '@/game/types'

const CATEGORY_LABELS: Record<Category, string> = { todo: 'Todo' }
const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[]

const ERROR_TEXT = { vacio: 'Escribe un nombre.', repetido: 'Ya hay alguien con ese nombre.' }

export function Setup({ state, dispatch }: { state: GameState; dispatch: Dispatch }) {
  const { players, categories } = state
  const [draft, setDraft] = useState('')
  const errors = nameErrors(players)
  const setPlayers = (list: Player[]) => dispatch({ type: 'SET_PLAYERS', players: list })
  const full = players.length >= MAX_PLAYERS

  const add = () => {
    if (!draft.trim() || full) return
    setPlayers([...players, { id: crypto.randomUUID(), name: draft.trim() }])
    setDraft('')
  }

  const missing = MIN_PLAYERS - players.length
  const hasErrors = Object.keys(errors).length > 0
  const help = missing > 0
    ? (missing === 1 ? 'Falta 1 jugador' : `Faltan ${missing} jugadores`)
    : hasErrors ? 'Corrige los nombres marcados' : null

  return (
    <main className="pantalla">
      <div className="flex items-start justify-between gap-2">
        <h1 className="placa placa-pantalla text-accent">Jugadores</h1>
        <SurpriseToggle on={state.surprisesEnabled} onToggle={() => dispatch({ type: 'TOGGLE_SURPRISES' })} />
      </div>

      <ol className="flex flex-col gap-2">
        {players.map((p, i) => (
          <li key={p.id} className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="w-7 shrink-0 text-right font-display text-xl font-black text-muted tabular-nums">{i + 1}</span>
              <Input
                value={p.name}
                maxLength={MAX_NAME_LENGTH}
                aria-label={`Jugador ${i + 1}`}
                aria-invalid={errors[p.id] ? true : undefined}
                aria-describedby={errors[p.id] ? `err-${p.id}` : undefined}
                onChange={(e) => setPlayers(players.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)))}
              />
              <Button variant="ghost" size="icon" aria-label={`Quitar a ${p.name || `jugador ${i + 1}`}`}
                onClick={() => setPlayers(players.filter((x) => x.id !== p.id))}>
                <X />
              </Button>
            </div>
            {errors[p.id] && (
              <p id={`err-${p.id}`} className="flex items-center gap-1.5 pl-9 text-sm">
                <CircleAlert className="size-4 shrink-0" /> {ERROR_TEXT[errors[p.id]]}
              </p>
            )}
          </li>
        ))}
      </ol>

      <form className="flex items-center gap-2 pl-9" onSubmit={(e) => { e.preventDefault(); add() }}>
        <Input
          value={draft}
          maxLength={MAX_NAME_LENGTH}
          disabled={full}
          enterKeyHint="enter"
          autoComplete="off"
          placeholder={full ? `Máximo ${MAX_PLAYERS} jugadores` : 'Nombre y Enter'}
          aria-label="Agregar jugador"
          onChange={(e) => setDraft(e.target.value)}
        />
        <Button type="submit" variant="secondary" size="icon" aria-label="Agregar jugador" disabled={full || !draft.trim()}>
          <Plus />
        </Button>
      </form>

      {/* Con una sola categoría el chip no sirve de nada (no se puede apagar): se muestra desde que haya dos. */}
      {CATEGORIES.length > 1 && <section className="flex flex-col gap-3 pt-4">
        <h2 className="font-display text-2xl font-black uppercase">Categorías</h2>
        <ToggleGroup
          type="multiple"
          variant="outline"
          value={categories}
          onValueChange={(v) => v.length && dispatch({ type: 'SET_CATEGORIES', categories: v as Category[] })}
          className="w-full flex-wrap"
        >
          {CATEGORIES.map((c) => (
            <ToggleGroupItem key={c} value={c}>{CATEGORY_LABELS[c]}</ToggleGroupItem>
          ))}
        </ToggleGroup>
      </section>}

      <div className="dock">
        {help && <p className="text-center text-muted" aria-live="polite">{help}</p>}
        <Button size="lg" disabled={help !== null} onClick={() => dispatch({ type: 'START_ROUND' })}>Empezar</Button>
      </div>
    </main>
  )
}
