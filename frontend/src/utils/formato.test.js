import { describe, expect, it } from 'vitest'
import { formatearPrecio, mismoId, normalizar, nuevoId } from './formato'

describe('formatearPrecio', () => {
    it('usa separador de miles colombiano', () => {
        expect(formatearPrecio(12000)).toBe('$ 12.000')
        expect(formatearPrecio(0)).toBe('$ 0')
    })
})

describe('normalizar', () => {
    it('ignora mayúsculas, tildes y espacios de los extremos', () => {
        expect(normalizar('  Lácteos ')).toBe('lacteos')
        expect(normalizar('FRESA')).toBe('fresa')
        expect(normalizar('Piña')).toBe('pina')
    })

    it('acepta números', () => {
        expect(normalizar(123)).toBe('123')
    })
})

describe('mismoId', () => {
    it('compara ids numéricos con los de la URL (texto)', () => {
        expect(mismoId(3, '3')).toBe(true)
        expect(mismoId('a', 'b')).toBe(false)
    })
})

describe('nuevoId', () => {
    it('genera ids distintos', () => {
        expect(nuevoId()).not.toBe(nuevoId())
    })
})
