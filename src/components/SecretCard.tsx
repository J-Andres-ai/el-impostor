import { useEffect } from 'react'
import { play } from '@/lib/sound'

/**
 * Tarjeta secreta del reparto (§6.4): IDÉNTICA para inocentes e impostores. Mismo papel,
 * tamaño, tipografía y animación; lo único que cambia es `text`. No recibe el rol.
 */
export function SecretCard({ text }: { text: string }) {
  useEffect(() => play('card'), [])
  return (
    <div
      data-open="true"
      className="t-panel-slide boleto grid aspect-[4/5] max-h-[calc(100dvh-11rem)] w-full place-items-center px-8 text-center [container-type:size]"
    >
      <p className="font-display text-[clamp(2rem,min(17cqi,24cqh),5.5rem)] leading-[0.95] font-black uppercase text-balance [overflow-wrap:anywhere]">
        {text}
      </p>
    </div>
  )
}
