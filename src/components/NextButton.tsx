import { useEffect, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'

/** Pausa tras cada cambio de fase: un toque doble no alcanza al botón de la pantalla nueva. */
const ARM_DELAY_MS = 300

/**
 * Botón principal del dock. Se monta con `key` por fase (lo hace cada pantalla), así que
 * ignora los toques de sus primeros 300 ms. Sin cambio visual: nada parpadea ni delata nada.
 */
export function NextButton({ onPress, children, disabled }: { onPress: () => void; children: ReactNode; disabled?: boolean }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setArmed(true), ARM_DELAY_MS)
    return () => clearTimeout(t)
  }, [])
  return (
    <Button size="lg" disabled={disabled} data-armed={armed || undefined} onClick={() => armed && onPress()}>
      {children}
    </Button>
  )
}
