import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('react-router-dom') || id.includes('\\react\\') || id.includes('\\react-dom\\')) {
            return 'react'
          }

          if (
            id.includes('@tanstack/react-query') ||
            id.includes('@tanstack/react-table') ||
            id.includes('zustand')
          ) {
            return 'query'
          }

          if (
            id.includes('react-hook-form') ||
            id.includes('@hookform/resolvers') ||
            id.includes('\\zod\\')
          ) {
            return 'forms'
          }

          if (id.includes('\\echarts\\') || id.includes('echarts-for-react')) {
            return 'charts'
          }

          if (id.includes('maplibre-gl') || id.includes('react-map-gl')) {
            return 'maps'
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
