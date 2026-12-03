import { Circle, CircleDot } from 'lucide-react'

/**
 * Interruptor discreto de rondas sorpresa (§1.4, §7.3): sin texto visible y con bajo
 * contraste (muted al 58 % ≈ 3.1:1, el mínimo de WCAG 1.4.11). Encendido solo cambia
 * de forma: el círculo gana un punto.
 */
export function SurpriseToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const Icon = on ? CircleDot : Circle
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Rondas sorpresa"
      onClick={onToggle}
      className="grid size-12 shrink-0 place-items-center rounded-full text-muted/58"
    >
      <Icon className="size-5" strokeWidth={1.75} />
    </button>
  )
}
