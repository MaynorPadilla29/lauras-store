import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss()],
  server: {
  proxy: {
    '/api': { target: 'https://localhost:7299', secure: false },
    '/fotos': { target: 'https://localhost:7299', secure: false },
  },
},
})
