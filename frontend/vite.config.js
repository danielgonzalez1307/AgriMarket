import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Pruebas con Vitest (npm test). jsdom simula el navegador
  // (document, localStorage…) para poder probar componentes sin abrir uno.
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
})
