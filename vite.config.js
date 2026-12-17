import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' membuat hasil build bisa dipasang di GitHub Pages / Vercel tanpa konfigurasi tambahan.
export default defineConfig({
  base: './',
  plugins: [react()],
  worker: { format: 'es' },
})
