/// <reference types="vite/client" />

interface ImportMetaEnv { readonly VITE_E2E?: string }

// Solo con import.meta.env.DEV o VITE_E2E=1 (Playwright lee el estado y fuerza semilla/tipo).
interface Window {
  __impostorDebug?: { state: import('@/game/types').GameState; dispatch: import('@/game/engine').Dispatch }
}
