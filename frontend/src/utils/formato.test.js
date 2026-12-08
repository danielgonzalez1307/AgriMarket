// Pruebas con el patrón AAA:
//   Arrange → preparar los datos
//   Act     → ejecutar lo que se prueba
//   Assert  → comprobar el resultado
import { describe, expect, it } from 'vitest'
import { formatearPrecio, mismoId, normalizar, nuevoId } from './formato'

describe('formatearPrecio', () => {
    it('usa el separador de miles colombiano', () => {
        // Arrange
        const precio = 12000

        // Act
        const texto = formatearPrecio(precio)

        // Assert
        expect(texto).toBe('$ 12.000')
    })

    it('muestra el cero como "$ 0"', () => {
        // Arrange
        const precio = 0

        // Act
        const texto = formatearPrecio(precio)

        // Assert
        expect(texto).toBe('$ 0')
    })
})

describe('normalizar', () => {
    it('quita tildes, mayúsculas y espacios de los extremos', () => {
        // Arrange
        const texto = '  Lácteos '

        // Act
        const resultado = normalizar(texto)

        // Assert
        expect(resultado).toBe('lacteos')
    })

    it('convierte la ñ en n para que "pina" encuentre "Piña"', () => {
        // Arrange
        const texto = 'Piña'

        // Act
        const resultado = normalizar(texto)

        // Assert
        expect(resultado).toBe('pina')
    })

    it('acepta números', () => {
        // Arrange
        const numero = 123

        // Act
        const resultado = normalizar(numero)

        // Assert
        expect(resultado).toBe('123')
    })
})

describe('mismoId', () => {
    it('considera iguales un id numérico y el mismo id como texto (de la URL)', () => {
        // Arrange
        const idGuardado = 3
        const idDeLaUrl = '3'

        // Act
        const iguales = mismoId(idGuardado, idDeLaUrl)

        // Assert
        expect(iguales).toBe(true)
    })

    it('distingue ids diferentes', () => {
        // Arrange
        const a = 'a'
        const b = 'b'

        // Act
        const iguales = mismoId(a, b)

        // Assert
        expect(iguales).toBe(false)
    })
})

describe('nuevoId', () => {
    it('genera un id distinto cada vez', () => {
        // Arrange
        const cantidad = 100

        // Act
        const ids = Array.from({ length: cantidad }, () => nuevoId())

        // Assert
        expect(new Set(ids).size).toBe(cantidad)
    })

    it('funciona aunque el navegador no tenga crypto.randomUUID (http por IP)', () => {
        // Arrange
        const original = globalThis.crypto.randomUUID
        Object.defineProperty(globalThis.crypto, 'randomUUID', { value: undefined, configurable: true })

        // Act
        let id
        try {
            id = nuevoId()
        } finally {
            Object.defineProperty(globalThis.crypto, 'randomUUID', { value: original, configurable: true })
        }

        // Assert
        expect(id).toMatch(/^[a-z0-9]+-[a-z0-9]+$/)
    })
})
