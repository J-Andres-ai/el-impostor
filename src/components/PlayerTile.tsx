import type { ReactNode } from 'react'
import { cn } from 'cn'

/**
 * Ficha de jugador (voto, resultado y fin). En el voto es un botón con selección por anillo
 * de acento; en resultado y fin se usa sin `onSelect` y con `children` para datos extra.
 */
export function PlayerTile({ name, note, selected, disabled, onSelect, children }: {
  name: string
  note?: string
  selected?: boolean
  disabled?: boolean
  onSelect?: () => void
  children?: ReactNode
}) {
  const body = (
    <>
      <span className="font-display text-[clamp(1.125rem,6cqi,1.5rem)] leading-none font-black uppercase [overflow-wrap:anywhere]">{name}</span>
      {note && <span className="text-sm text-muted">{note}</span>}
      {children}
    </>
  )
  const base = 'flex min-h-20 flex-col items-start justify-center gap-1 rounded-card border border-border bg-surface p-4 text-left'
  if (!onSelect) return <div className={base}>{body}</div>
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        base,
        'transition-[box-shadow,border-color,scale] duration-(--duration-fast) ease-(--ease-out) active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50',
        selected && 'border-accent ring-3 ring-accent',
      )}
    >
      {body}
    </button>
  )
}
