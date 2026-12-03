/**
 * Tarjeta secreta del reparto (§6.4): IDÉNTICA para inocentes e impostores. Mismo papel,
 * tamaño, tipografía y animación; lo único que cambia es `text`. No recibe el rol.
 */
export function SecretCard({ text }: { text: string }) {
  return (
    <div
      data-open="true"
      className="t-panel-slide boleto @container grid aspect-[4/5] w-full place-items-center px-8 text-center"
    >
      <p className="font-display text-[clamp(2.75rem,17cqi,5.5rem)] leading-[0.95] font-black uppercase text-balance [overflow-wrap:anywhere]">
        {text}
      </p>
    </div>
  )
}
