import { Button } from '@/components/ui/button'
import { RulesSheet } from '@/components/RulesSheet'
import type { Dispatch } from '@/game/engine'

export function Home({ dispatch }: { dispatch: Dispatch }) {
  return (
    <main className="pantalla justify-center">
      <h1 className="placa text-[clamp(3.5rem,21cqi,6rem)] text-accent">
        El<br />Impostor
      </h1>
      <div className="dock">
        <Button size="lg" onClick={() => dispatch({ type: 'GO_SETUP' })}>Jugar</Button>
        <RulesSheet>
          <Button variant="secondary">Reglas</Button>
        </RulesSheet>
      </div>
    </main>
  )
}
