import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { paginasSeo } from './scripts/paginas-seo.ts'

// https://vite.dev/config/
// base = nome do repositório, necessário para o GitHub Pages (meirelesnew.github.io/hazaq/)
export default defineConfig({
  base: '/hazaq/',
  plugins: [react(), paginasSeo()],
  build: {
    // O pacote do Firebase é grande por natureza (~570 kB); ele fica em arquivo próprio.
    chunkSizeWarningLimit: 650,
    rolldownOptions: {
      output: {
        // Bibliotecas grandes em arquivos próprios: o navegador guarda no cache e
        // não baixa de novo a cada atualização do site.
        codeSplitting: {
          groups: [
            { name: 'firebase', test: /node_modules[\\/](@firebase|firebase)[\\/]/ },
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
})
