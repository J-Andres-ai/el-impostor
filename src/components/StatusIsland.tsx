import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { ChevronDown, type LucideIcon } from 'lucide-react'
import { cn } from 'cn'

type Props = {
  label: string
  open: boolean
  onOpenChange: (open: boolean) => void
  /** La píldora: GameMenu le devuelve el foco al cerrar Reglas o un diálogo. */
  pillRef: RefObject<HTMLButtonElement | null>
  className?: string
  children: ReactNode
}

/**
 * Isla de estado ("floating notch"): cerrada muestra en qué punto va la partida; al tocarla se
 * expande con las acciones del menú. Idéntica para todos los roles: solo cambia `label`.
 * Estilos y movimiento: .isla en src/index.css.
 */
export function StatusIsland({ label, open, onOpenChange, pillRef, className, children }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const [pillWidth, setPillWidth] = useState(0)

  // El fondo cerrado mide lo mismo que la píldora; se vuelve a medir cuando cambia el texto.
  useLayoutEffect(() => {
    const pill = pillRef.current
    if (!pill) return
    const measure = () => setPillWidth(pill.offsetWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(pill)
    return () => observer.disconnect()
  }, [pillRef])

  // Abierta: se cierra al tocar fuera o con Escape (el foco vuelve a la píldora).
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) onOpenChange(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      onOpenChange(false)
      pillRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onOpenChange, pillRef])

  return (
    <div
      ref={root}
      className={cn('isla', className)}
      data-open={open || undefined}
      style={{ '--pill-w': `${pillWidth}px` } as CSSProperties}
    >
      <div className="isla-fondo" aria-hidden="true" />
      <div className="relative flex flex-col items-center">
        <button
          ref={pillRef}
          type="button"
          className="isla-pastilla"
          aria-label={`Menú: ${label}`}
          aria-expanded={open}
          aria-controls="isla-acciones"
          onClick={() => onOpenChange(!open)}
        >
          {/* Al cambiar el texto (cada Siguiente) solo un fundido de 140 ms: es una acción muy repetida. */}
          <span key={label} className="animate-in fade-in-0 duration-(--duration-fast)">{label}</span>
          <ChevronDown className="isla-chevron size-4" aria-hidden="true" />
        </button>
        <div id="isla-acciones" className="isla-acciones" inert={!open}>
          {children}
        </div>
      </div>
    </div>
  )
}

type ActionProps = { icon: LucideIcon; label: string } & ComponentProps<'button'>

/** Acción de la isla: ícono con su nombre debajo (más claro que un ícono solo). */
export function IslandAction({ icon: Icon, label, ...props }: ActionProps) {
  return (
    <button type="button" className="isla-accion" {...props}>
      <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
      <span>{label}</span>
    </button>
  )
}
