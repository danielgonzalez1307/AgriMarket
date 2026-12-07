import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CONSUMIDOR_DEMO, PRODUCTOR_DEMO } from '../data/demo'
import { productos as productosEjemplo } from '../data/Productos'
import AuthProvider from './AuthProvider'
import { useAuth } from './authContext'

const usarAuth = () => renderHook(() => useAuth(), { wrapper: AuthProvider })

describe('Cuentas demo', () => {
    it('todos los productos de ejemplo son del productor demo', () => {
        expect(productosEjemplo.every(p => p.productorId === PRODUCTOR_DEMO.id)).toBe(true)
    })

    it('se puede entrar con las cuentas demo sin registrarse', () => {
        const { result } = usarAuth()

        let respuesta
        act(() => {
            respuesta = result.current.iniciarSesion(PRODUCTOR_DEMO.correo, PRODUCTOR_DEMO.contrasena, 'productor')
        })
        expect(respuesta.ok).toBe(true)
        expect(result.current.usuario.id).toBe(PRODUCTOR_DEMO.id)

        act(() => result.current.cerrarSesion())
        act(() => {
            result.current.iniciarSesion(CONSUMIDOR_DEMO.correo, CONSUMIDOR_DEMO.contrasena, 'consumidor')
        })
        expect(result.current.usuario.id).toBe(CONSUMIDOR_DEMO.id)
    })

    it('no se guardan en localStorage', () => {
        usarAuth()
        expect(localStorage.getItem('usuarios')).toBe(null)
    })

    it('no se puede registrar otra cuenta con un correo demo', () => {
        const { result } = usarAuth()
        let respuesta
        act(() => {
            respuesta = result.current.registrar({ rol: 'consumidor', nombre: 'X', correo: 'Consumidor@AgriMarket.demo', contrasena: 'abc123' })
        })
        expect(respuesta).toEqual({ ok: false, error: 'Ya existe una cuenta con ese correo.' })
    })
})

describe('Cuentas nuevas (junto a las demo)', () => {
    it('registrar una cuenta nueva inicia sesión y se guarda', () => {
        const { result } = usarAuth()

        act(() => {
            result.current.registrar({ rol: 'productor', nombre: 'Marta', finca: 'Finca Nueva', correo: 'marta@test.co', contrasena: 'abc123' })
        })

        expect(result.current.usuario.nombre).toBe('Marta')
        const guardadas = JSON.parse(localStorage.getItem('usuarios'))
        expect(guardadas.map(u => u.correo)).toEqual(['marta@test.co']) // solo la nueva
    })

    it('después se puede volver a entrar con la cuenta nueva y con las demo', () => {
        const { result } = usarAuth()
        act(() => {
            result.current.registrar({ rol: 'consumidor', nombre: 'Pedro', correo: 'pedro@test.co', contrasena: 'abc123' })
        })
        act(() => result.current.cerrarSesion())

        act(() => {
            result.current.iniciarSesion('pedro@test.co', 'abc123', 'consumidor')
        })
        expect(result.current.usuario.nombre).toBe('Pedro')

        act(() => result.current.cerrarSesion())
        act(() => {
            result.current.iniciarSesion(CONSUMIDOR_DEMO.correo, CONSUMIDOR_DEMO.contrasena, 'consumidor')
        })
        expect(result.current.usuario.nombre).toBe(CONSUMIDOR_DEMO.nombre)
    })
})
