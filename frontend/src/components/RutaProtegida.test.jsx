import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { consumidor, productor, renderConApp } from '../test/utilidades'
import RutaProtegida from './RutaProtegida'

function rutas() {
    return (
        <Routes>
            <Route path="/login" element={<p>Pantalla de login</p>} />
            <Route
                path="/productor"
                element={
                    <RutaProtegida rol="productor">
                        <p>Panel del productor</p>
                    </RutaProtegida>
                }
            />
        </Routes>
    )
}

describe('RutaProtegida', () => {
    it('sin sesión manda al login', () => {
        renderConApp(rutas(), { ruta: '/productor' })
        expect(screen.getByText('Pantalla de login')).toBeInTheDocument()
        expect(screen.getByTestId('ruta')).toHaveTextContent('/login')
    })

    it('con otro rol muestra "Acceso restringido"', () => {
        renderConApp(rutas(), { ruta: '/productor', usuario: consumidor })
        expect(screen.getByText('Acceso restringido')).toBeInTheDocument()
        expect(screen.queryByText('Panel del productor')).not.toBeInTheDocument()
    })

    it('con el rol correcto muestra la página', () => {
        renderConApp(rutas(), { ruta: '/productor', usuario: productor })
        expect(screen.getByText('Panel del productor')).toBeInTheDocument()
    })
})
