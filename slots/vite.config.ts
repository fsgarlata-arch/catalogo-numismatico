import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Su GitHub Pages il sito sta in /catalogo-numismatico/ (vedi "build:pages").
  base: process.env.SLOTS_BASE || '/',
  server: {
    port: Number(process.env.PORT) || 5174,
  },
  plugins: [
    react(),
    tailwindcss(),
    // Rende Slots installabile dalla schermata Home e utilizzabile offline.
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Slots',
        short_name: 'Slots',
        description: "La giornata a mezz'ore, con il conto alla rovescia di quella in corso",
        lang: 'it',
        theme_color: '#F2F2F7',
        background_color: '#F2F2F7',
        display: 'standalone',
        orientation: 'any',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      },
    }),
  ],
})
