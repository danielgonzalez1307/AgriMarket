// Pruebas con el patrón AAA (Arrange → Act → Assert)
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CONSUMIDOR_DEMO, PRODUCTOR_DEMO } from '../data/demo'
import { productos as productosEjemplo } from '../data/Productos'
import AuthProvider from './AuthProvider'
import { useAuth } from './authContext'

const usarAuth = () => renderHook(() => useAuth(), { wrapper: AuthProvider })

const marta = { rol: 'productor', nombre: 'Marta', finca: 'Finca Nueva', correo: 'marta@test.co', contrasena: 'abc123' }

describe('Cuentas demo', () => {
    it('todos los productos de ejemplo son del productor demo', () => {
        // Arrange
        const productos = productosEjemplo

        // Act
        const duenos = new Set(productos.map(p => p.productorId))

        // Assert
        expect([...duenos]).toEqual([PRODUCTOR_DEMO.id])
    })

    it('se puede entrar con el productor demo sin registrarse', () => {
        // Arrange
        const { result } = usarAuth()

        // Act
        let respuesta
        act(() => {
            respuesta = result.current.iniciarSesion(PRODUCTOR_DEMO.correo, PRODUCTOR_DEMO.contrasena, 'productor')
        })

        // Assert
        expect(respuesta.ok).toBe(true)
        expect(result.current.usuario.id).toBe(PRODUCTOR_DEMO.id)
    })

    it('se puede entrar con el consumidor demo sin registrarse', () => {
        // Arrange
        const { result } = usarAuth()

        // Act
        act(() => {
            result.current.iniciarSesion(CONSUMIDOR_DEMO.correo, CONSUMIDOR_DEMO.contrasena, 'consumidor')
        })

        // Assert
        expect(result.current.usuario.id).toBe(CONSUMIDOR_DEMO.id)
    })

    it('no se guardan en localStorage', () => {
        // Arrange
        localStorage.clear()

        // Act
        usarAuth()

        // Assert
        expect(localStorage.getItem('usuarios')).toBe(null)
    })

    it('no se puede registrar otra cuenta con un correo demo', () => {
        // Arrange
        const { result } = usarAuth()
        const datos = { rol: 'consumidor', nombre: 'X', correo: 'Consumidor@AgriMarket.demo', contrasena: 'abc123' }

        // Act
        let respuesta
        act(() => {
            respuesta = result.current.registrar(datos)
        })

        // Assert
        expect(respuesta).toEqual({ ok: false, error: 'Ya existe una cuenta con ese correo.' })
    })
})

describe('Inicio de sesión', () => {
    it('rechaza una contraseña incorrecta', () => {
        // Arrange
        const { result } = usarAuth()

        // Act
        let respuesta
        act(() => {
            respuesta = result.current.iniciarSesion(PRODUCTOR_DEMO.correo, 'mala', 'productor')
        })

        // Assert
        expect(respuesta).toEqual({ ok: false, error: 'Correo o contraseña incorrectos.' })
    })

    it('rechaza entrar como consumidor con una cuenta de productor', () => {
        // Arrange
        const { result } = usarAuth()

        // Act
        let respuesta
        act(() => {
            respuesta = result.current.iniciarSesion(PRODUCTOR_DEMO.correo, PRODUCTOR_DEMO.contrasena, 'consumidor')
        })

        // Assert
        expect(respuesta.error).toBe('Esta cuenta no es de consumidor.')
    })

    it('rechaza entrar como productor con una cuenta de consumidor', () => {
        // Arrange
        const { result } = usarAuth()

        // Act
        let respuesta
        act(() => {
            respuesta = result.current.iniciarSesion(CONSUMIDOR_DEMO.correo, CONSUMIDOR_DEMO.contrasena, 'productor')
        })

        // Assert
        expect(respuesta.error).toBe('Esta cuenta no es de productor.')
    })

    it('cerrar sesión deja al usuario sin sesión', () => {
        // Arrange
        const { result } = usarAuth()
        act(() => {
            result.current.iniciarSesion(CONSUMIDOR_DEMO.correo, CONSUMIDOR_DEMO.contrasena, 'consumidor')
        })

        // Act
        act(() => result.current.cerrarSesion())

        // Assert
        expect(result.current.usuario).toBe(null)
    })
})

describe('Cuentas nuevas (junto a las demo)', () => {
    it('registrar una cuenta nueva inicia sesión con ella', () => {
        // Arrange
        const { result } = usarAuth()

        // Act
        act(() => {
            result.current.registrar(marta)
        })

        // Assert
        expect(result.current.usuario.nombre).toBe('Marta')
    })

    it('en localStorage se guarda solo la cuenta nueva, no las demo', () => {
        // Arrange
        const { result } = usarAuth()

        // Act
        act(() => {
            result.current.registrar(marta)
        })

        // Assert
        const guardadas = JSON.parse(localStorage.getItem('usuarios'))
        expect(guardadas.map(u => u.correo)).toEqual(['marta@test.co'])
    })

    it('después de registrarse se puede volver a entrar con la cuenta nueva', () => {
        // Arrange
        const { result } = usarAuth()
        act(() => {
            result.current.registrar(marta)
        })
        act(() => result.current.cerrarSesion())

        // Act
        let respuesta
        act(() => {
            respuesta = result.current.iniciarSesion('marta@test.co', 'abc123', 'productor')
        })

        // Assert
        expect(respuesta.ok).toBe(true)
        expect(result.current.usuario.nombre).toBe('Marta')
    })

    it('las cuentas demo siguen funcionando después de registrar una nueva', () => {
        // Arrange
        const { result } = usarAuth()
        act(() => {
            result.current.registrar(marta)
        })
        act(() => result.current.cerrarSesion())

        // Act
        act(() => {
            result.current.iniciarSesion(CONSUMIDOR_DEMO.correo, CONSUMIDOR_DEMO.contrasena, 'consumidor')
        })

        // Assert
        expect(result.current.usuario.nombre).toBe(CONSUMIDOR_DEMO.nombre)
    })
})
