// Pruebas con el patrón AAA (Arrange → Act → Assert)
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { PRODUCTOR_DEMO } from '../data/demo'
import { renderConApp } from '../test/utilidades'
import Login from './Login'

function rutas() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<p>Otra página</p>} />
        </Routes>
    )
}

describe('Login', () => {
    it('el botón "Productor demo" entra directo al panel del productor', async () => {
        // Arrange
        renderConApp(rutas(), { ruta: '/login' })

        // Act
        await userEvent.click(screen.getByRole('button', { name: /Productor demo/ }))

        // Assert
        expect(screen.getByTestId('ruta')).toHaveTextContent('/productor')
        expect(JSON.parse(sessionStorage.getItem('sesionId'))).toBe(PRODUCTOR_DEMO.id)
    })

    it('el botón "Consumidor demo" entra directo al catálogo', async () => {
        // Arrange
        renderConApp(rutas(), { ruta: '/login' })

        // Act
        await userEvent.click(screen.getByRole('button', { name: /Consumidor demo/ }))

        // Assert
        expect(screen.getByTestId('ruta')).toHaveTextContent('/productos')
    })

    it('también se puede entrar escribiendo el correo y la contraseña demo', async () => {
        // Arrange
        renderConApp(rutas(), { ruta: '/login' })
        await userEvent.click(screen.getByRole('button', { name: 'Soy productor' }))
        await userEvent.type(screen.getByLabelText('Correo electrónico'), PRODUCTOR_DEMO.correo)
        await userEvent.type(screen.getByLabelText('Contraseña'), PRODUCTOR_DEMO.contrasena)

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Ingresar →' }))

        // Assert
        expect(screen.getByTestId('ruta')).toHaveTextContent('/productor')
    })

    it('con una contraseña incorrecta muestra el error y no entra', async () => {
        // Arrange
        renderConApp(rutas(), { ruta: '/login' })
        await userEvent.click(screen.getByRole('button', { name: 'Soy productor' }))
        await userEvent.type(screen.getByLabelText('Correo electrónico'), PRODUCTOR_DEMO.correo)
        await userEvent.type(screen.getByLabelText('Contraseña'), 'incorrecta')

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Ingresar →' }))

        // Assert
        expect(screen.getByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos.')
        expect(screen.getByTestId('ruta')).toHaveTextContent('/login')
    })
})
