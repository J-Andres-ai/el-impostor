/// <reference types="vitest/config" />
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Colores de los tokens de DESIGN.md (--color-bg).
const BG = '#f5f7ff'

// CN-006: Content-Security-Policy del sitio publicado (GitHub Pages no admite cabeceras: va en <meta>).
// Solo en build y preview: el servidor de desarrollo inyecta scripts en línea para HMR.
// 'unsafe-inline' en estilos porque Radix inserta un <style> al bloquear el scroll de los diálogos.
// connect-src 'self' refuerza la regla de no usar red: nada sale hacia otros dominios.
const CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self'",
  "font-src 'self'", "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'",
  "object-src 'none'", "base-uri 'self'", "form-action 'none'",
].join('; ')
const csp: Plugin = {
  name: 'csp',
  apply: 'build',
  // Al principio del <head>: la política debe leerse antes que cualquier script o estilo.
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
}

export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages sirve el sitio en /el-impostor/ (build y preview); en desarrollo y en los E2E, en /.
  base: command === 'build' || isPreview ? '/el-impostor/' : '/',
  plugins: [
    react(),
    tailwindcss(),
    csp,
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'El Impostor',
        short_name: 'Impostor',
        description: 'El juego del impostor para jugar entre amigos con un solo celular.',
        lang: 'es-PE',
        display: 'standalone',
        theme_color: BG,
        background_color: BG,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // Precache de todo el bundle, fuentes incluidas: la app funciona en modo avión.
      workbox: { globPatterns: ['**/*.{js,css,html,woff2,png,svg}'] },
    }),
  ],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  test: {
    include: ['src/**/*.test.ts'],
    testTimeout: 30_000,
    coverage: { include: ['src/game/**'], exclude: ['src/game/types.ts'], thresholds: { branches: 95 } },
  },
}))
