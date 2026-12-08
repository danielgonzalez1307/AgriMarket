// Pruebas con el patrón AAA (Arrange → Act → Assert)
import { describe, expect, it } from 'vitest'
import { guardar, leer } from './almacenamiento'

// Almacén falso que simula un navegador sin espacio
const almacenLleno = {
    setItem() {
        throw new DOMException('lleno', 'QuotaExceededError')
    }
}

describe('guardar', () => {
    it('guarda un objeto y devuelve true', () => {
        // Arrange
        const dato = { a: 1 }

        // Act
        const ok = guardar('dato', dato)

        // Assert
        expect(ok).toBe(true)
        expect(localStorage.getItem('dato')).toBe('{"a":1}')
    })

    it('devuelve false (sin romper la app) si el navegador no tiene espacio', () => {
        // Arrange
        const dato = 1

        // Act
        const ok = guardar('dato', dato, almacenLleno)

        // Assert
        expect(ok).toBe(false)
    })
})

describe('leer', () => {
    it('recupera lo que se guardó', () => {
        // Arrange
        localStorage.setItem('dato', '{"a":1}')

        // Act
        const valor = leer('dato', null)

        // Assert
        expect(valor).toEqual({ a: 1 })
    })

    it('devuelve el valor por defecto si la clave no existe', () => {
        // Arrange
        const porDefecto = 'defecto'

        // Act
        const valor = leer('no-existe', porDefecto)

        // Assert
        expect(valor).toBe(porDefecto)
    })

    it('devuelve el valor por defecto si el dato guardado está dañado', () => {
        // Arrange
        localStorage.setItem('dato', '{esto no es json')

        // Act
        const valor = leer('dato', [])

        // Assert
        expect(valor).toEqual([])
    })

    it('puede leer de sessionStorage sin mezclarlo con localStorage', () => {
        // Arrange
        sessionStorage.setItem('sesion', '"x"')

        // Act
        const enSession = leer('sesion', null, sessionStorage)
        const enLocal = leer('sesion', null)

        // Assert
        expect(enSession).toBe('x')
        expect(enLocal).toBe(null)
    })
})
