import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useLocalStorage, useSessionStorage } from './useLocalStorage'

// Simula que OTRA pestaña cambió localStorage
function cambiarDesdeOtraPestana(clave, valor) {
    localStorage.setItem(clave, JSON.stringify(valor))
    window.dispatchEvent(
        new StorageEvent('storage', { key: clave, storageArea: localStorage })
    )
}

describe('useLocalStorage', () => {
    it('usa el valor inicial y guarda los cambios', () => {
        const { result } = renderHook(() => useLocalStorage('contador', 0))
        expect(result.current[0]).toBe(0)

        act(() => {
            result.current[1](n => n + 1)
        })

        expect(result.current[0]).toBe(1)
        expect(JSON.parse(localStorage.getItem('contador'))).toBe(1)
    })

    it('lee lo que ya estaba guardado', () => {
        localStorage.setItem('contador', '5')
        const { result } = renderHook(() => useLocalStorage('contador', 0))
        expect(result.current[0]).toBe(5)
    })

    it('encadena actualizaciones dentro del mismo evento', () => {
        const { result } = renderHook(() => useLocalStorage('lista', []))
        act(() => {
            result.current[1](l => [...l, 'a'])
            result.current[1](l => [...l, 'b'])
        })
        expect(result.current[0]).toEqual(['a', 'b'])
    })

    it('se actualiza cuando otra pestaña cambia el dato', () => {
        const { result } = renderHook(() => useLocalStorage('contador', 0))

        act(() => cambiarDesdeOtraPestana('contador', 42))
        expect(result.current[0]).toBe(42)

        // y la siguiente actualización parte del valor nuevo, no del viejo
        act(() => {
            result.current[1](n => n + 1)
        })
        expect(JSON.parse(localStorage.getItem('contador'))).toBe(43)
    })

    it('ignora cambios de otras claves', () => {
        const { result } = renderHook(() => useLocalStorage('contador', 0))
        act(() => cambiarDesdeOtraPestana('otra', 99))
        expect(result.current[0]).toBe(0)
    })

    it('vuelve al valor inicial si otra pestaña borra todo', () => {
        localStorage.setItem('contador', '7')
        const { result } = renderHook(() => useLocalStorage('contador', 0))

        act(() => {
            localStorage.clear()
            window.dispatchEvent(new StorageEvent('storage', { key: null, storageArea: localStorage }))
        })
        expect(result.current[0]).toBe(0)
    })

    it('avisa cuando no se pudo guardar', () => {
        const { result } = renderHook(() => useLocalStorage('dato', 0))
        const original = Storage.prototype.setItem
        Storage.prototype.setItem = () => {
            throw new DOMException('lleno', 'QuotaExceededError')
        }

        let ok
        try {
            act(() => {
                ok = result.current[1](1)
            })
        } finally {
            Storage.prototype.setItem = original
        }

        expect(ok).toBe(false)
        expect(result.current[2]).toBe(false) // guardadoOk
    })
})

describe('useSessionStorage', () => {
    it('guarda en sessionStorage (propio de cada pestaña)', () => {
        const { result } = renderHook(() => useSessionStorage('sesionId', null))
        act(() => {
            result.current[1]('u1')
        })
        expect(JSON.parse(sessionStorage.getItem('sesionId'))).toBe('u1')
        expect(localStorage.getItem('sesionId')).toBe(null)
    })
})
