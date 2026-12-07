import { describe, expect, it } from 'vitest'
import { guardar, leer } from './almacenamiento'

describe('leer / guardar', () => {
    it('guarda y recupera objetos', () => {
        expect(guardar('dato', { a: 1 })).toBe(true)
        expect(leer('dato', null)).toEqual({ a: 1 })
    })

    it('devuelve el valor por defecto si la clave no existe', () => {
        expect(leer('no-existe', 'defecto')).toBe('defecto')
    })

    it('no se rompe con JSON dañado', () => {
        localStorage.setItem('dato', '{esto no es json')
        expect(leer('dato', [])).toEqual([])
    })

    it('devuelve false si el navegador no tiene espacio', () => {
        const almacenLleno = {
            setItem() {
                throw new DOMException('lleno', 'QuotaExceededError')
            }
        }
        expect(guardar('dato', 1, almacenLleno)).toBe(false)
    })

    it('puede usar sessionStorage', () => {
        guardar('sesion', 'x', sessionStorage)
        expect(leer('sesion', null, sessionStorage)).toBe('x')
        expect(leer('sesion', null)).toBe(null) // no está en localStorage
    })
})
