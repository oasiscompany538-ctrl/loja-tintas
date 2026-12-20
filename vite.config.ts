import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  // caminhos relativos: funciona na raiz (Vercel) e em subpasta (GitHub Pages)
  base: './',
  plugins: [react(), tailwindcss()],
})
