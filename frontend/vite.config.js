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
    // npm run coverage → qué parte del código revisan las pruebas.
    // Tabla en la terminal + reporte web en coverage/index.html
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/**/*.test.{js,jsx}', 'src/test/**', 'src/main.jsx'],
    },
  },
})
