import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// base = nome do repositório, necessário para o GitHub Pages (meirelesnew.github.io/hazaq/)
export default defineConfig({
  base: '/hazaq/',
  plugins: [react()],
})
