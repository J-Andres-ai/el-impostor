import { useEffect, useRef } from 'react'

/** Con ronda activa, el botón Atrás del navegador llama a `onBack` en vez de salir. */
export function useBackGuard(active: boolean, onBack: () => void) {
  const cb = useRef(onBack)
  cb.current = onBack

  useEffect(() => {
    if (!active) return
    history.pushState({ guard: true }, '')
    const onPop = () => {
      history.pushState({ guard: true }, '') // se vuelve a armar: Atrás nunca sale solo
      cb.current()
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [active])
}
