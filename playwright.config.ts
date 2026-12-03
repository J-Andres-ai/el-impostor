import { defineConfig, devices } from '@playwright/test'

const PORT = 5180
const PREVIEW = 5181 // build de producción (base /el-impostor/) para el test offline

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  timeout: 120_000, // cada paso espera los 300 ms de armado del botón: una ronda de 10 dura ~40 s
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'pixel-7', testIgnore: /offline/, use: { ...devices['Pixel 7'] } },
    { name: 'iphone-13', testIgnore: /offline/, use: { ...devices['iPhone 13'] } },
    { name: '320x568', testIgnore: /offline/, use: { ...devices['Pixel 7'], viewport: { width: 320, height: 568 } } },
    { name: 'offline', testMatch: /offline/, use: { ...devices['Pixel 7'], baseURL: `http://localhost:${PREVIEW}/el-impostor/` } },
  ],
  // Servidor propio con VITE_E2E=1: habilita semilla, tipo forzado y window.__impostorDebug.
  webServer: [
    {
      command: `pnpm exec vite --port ${PORT} --strictPort`,
      port: PORT,
      env: { VITE_E2E: '1' },
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `pnpm build && pnpm exec vite preview --port ${PREVIEW} --strictPort`,
      port: PREVIEW,
      reuseExistingServer: !process.env.CI,
    },
  ],
})
