import type { ComponentProps, ReactNode } from 'react'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

// Texto exacto de docs/blueprint.md §1.4 "Reglas visibles". Nunca menciona las rondas sorpresa.
const RULES = [
  'Todos reciben la misma palabra secreta, menos el impostor. Puede haber más de un impostor: nadie sabe cuántos, ni siquiera ellos.',
  'Por turnos, cada uno dice una sola palabra relacionada con la secreta.',
  'No vale decir la palabra secreta ni una parte de ella, traducirla ni repetir una pista ya dicha.',
  'No vale explicar la pista, hacer mímica ni comentar mientras otro habla.',
  'Después de cada vuelta, todos votan en secreto. El más votado sale y se revela si era impostor.',
  'Si hay empate, nadie sale y se juega otra vuelta.',
  'Ganan los inocentes si expulsan a todos los impostores. Ganan los impostores si llegan a ser tantos como los inocentes.',
  'Los espectadores y los expulsados no hablan, no dan pistas ni señalan a nadie durante las pistas y la votación.',
  'Si algo sale mal, el botón Reiniciar empieza de nuevo.',
  'A veces pasan cosas raras.',
]

type Props = { children: ReactNode } & Pick<ComponentProps<typeof SheetContent>, 'onCloseAutoFocus'>

/** `onCloseAutoFocus`: a dónde vuelve el foco al cerrar (la isla, cuando el disparador ya no se ve). */
export function RulesSheet({ children, onCloseAutoFocus }: Props) {
  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent side="bottom" onCloseAutoFocus={onCloseAutoFocus} className="mx-auto max-h-[85dvh] max-w-(--columna) rounded-t-[var(--radius-card)] border-x px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <SheetHeader className="px-0 pt-6">
          <SheetTitle className="placa text-5xl text-accent">Reglas</SheetTitle>
          <SheetDescription className="sr-only">Cómo se juega El Impostor</SheetDescription>
        </SheetHeader>
        <ol className="flex list-decimal flex-col gap-3 overflow-y-auto overscroll-contain pl-6 text-base leading-relaxed marker:font-display marker:font-black marker:text-accent">
          {RULES.map((r) => <li key={r} className="pl-1">{r}</li>)}
        </ol>
      </SheetContent>
    </Sheet>
  )
}
