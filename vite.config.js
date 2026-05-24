import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Lokális fejlesztésben az /api hívások a Vercel dev szerverhez mennek
      '/api': 'http://localhost:3000',
    },
  },
})
