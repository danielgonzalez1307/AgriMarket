// Se ejecuta antes de cada archivo de pruebas
import '@testing-library/jest-dom/vitest' // añade expect(...).toBeInTheDocument(), etc.
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Cada prueba empieza con la pantalla y el navegador "limpios"
afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  vi.restoreAllMocks()
})
