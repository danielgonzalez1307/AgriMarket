// Pruebas con el patrón AAA (Arrange → Act → Assert)
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useLocalStorage, useSessionStorage } from './useLocalStorage'

// Simula que OTRA pestaña cambió (o borró) localStorage
function avisarCambioDeOtraPestana(clave) {
    window.dispatchEvent(new StorageEvent('storage', { key: clave, storageArea: localStorage }))
}

// Simula un navegador sin espacio mientras se ejecuta `accion`
function sinEspacio(accion) {
    const original = Storage.prototype.setItem
    Storage.prototype.setItem = () => {
        throw new DOMException('lleno', 'QuotaExceededError')
    }
    try {
        return accion()
    } finally {
        Storage.prototype.setItem = original
    }
}

describe('useLocalStorage', () => {
    it('empieza con el valor inicial si no hay nada guardado', () => {
        // Arrange
        const inicial = 0

        // Act
        const { result } = renderHook(() => useLocalStorage('contador', inicial))

        // Assert
        expect(result.current[0]).toBe(0)
    })

    it('empieza con lo que ya estaba guardado', () => {
        // Arrange
        localStorage.setItem('contador', '5')

        // Act
        const { result } = renderHook(() => useLocalStorage('contador', 0))

        // Assert
        expect(result.current[0]).toBe(5)
    })

    it('al actualizar cambia el valor y lo guarda en localStorage', () => {
        // Arrange
        const { result } = renderHook(() => useLocalStorage('contador', 0))

        // Act
        act(() => {
            result.current[1](n => n + 1)
        })

        // Assert
        expect(result.current[0]).toBe(1)
        expect(localStorage.getItem('contador')).toBe('1')
    })

    it('encadena dos actualizaciones seguidas sin perder ninguna', () => {
        // Arrange
        const { result } = renderHook(() => useLocalStorage('lista', []))

        // Act
        act(() => {
            result.current[1](l => [...l, 'a'])
            result.current[1](l => [...l, 'b'])
        })

        // Assert
        expect(result.current[0]).toEqual(['a', 'b'])
    })

    it('se actualiza cuando otra pestaña cambia el dato', () => {
        // Arrange
        const { result } = renderHook(() => useLocalStorage('contador', 0))
        localStorage.setItem('contador', '42')

        // Act
        act(() => avisarCambioDeOtraPestana('contador'))

        // Assert
        expect(result.current[0]).toBe(42)
    })

    it('después de un cambio de otra pestaña, guarda a partir del valor nuevo', () => {
        // Arrange
        const { result } = renderHook(() => useLocalStorage('contador', 0))
        localStorage.setItem('contador', '42')
        act(() => avisarCambioDeOtraPestana('contador'))

        // Act
        act(() => {
            result.current[1](n => n + 1)
        })

        // Assert
        expect(localStorage.getItem('contador')).toBe('43')
    })

    it('ignora los cambios de otras claves', () => {
        // Arrange
        const { result } = renderHook(() => useLocalStorage('contador', 0))
        localStorage.setItem('otra', '99')

        // Act
        act(() => avisarCambioDeOtraPestana('otra'))

        // Assert
        expect(result.current[0]).toBe(0)
    })

    it('vuelve al valor inicial si otra pestaña borra todo', () => {
        // Arrange
        localStorage.setItem('contador', '7')
        const { result } = renderHook(() => useLocalStorage('contador', 0))
        localStorage.clear()

        // Act
        act(() => avisarCambioDeOtraPestana(null)) // key null = localStorage.clear()

        // Assert
        expect(result.current[0]).toBe(0)
    })

    it('avisa cuando no se pudo guardar por falta de espacio', () => {
        // Arrange
        const { result } = renderHook(() => useLocalStorage('dato', 0))

        // Act
        let ok
        sinEspacio(() => act(() => {
            ok = result.current[1](1)
        }))

        // Assert
        expect(ok).toBe(false)
        expect(result.current[2]).toBe(false) // guardadoOk
    })
})

describe('useSessionStorage', () => {
    it('guarda en sessionStorage (propio de cada pestaña) y no en localStorage', () => {
        // Arrange
        const { result } = renderHook(() => useSessionStorage('sesionId', null))

        // Act
        act(() => {
            result.current[1]('u1')
        })

        // Assert
        expect(sessionStorage.getItem('sesionId')).toBe('"u1"')
        expect(localStorage.getItem('sesionId')).toBe(null)
    })
})
