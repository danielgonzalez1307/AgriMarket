import { render } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import AuthProvider from '../context/AuthProvider'

export const consumidor = { id: 'c1', rol: 'consumidor', nombre: 'Ana', correo: 'ana@test.co', contrasena: '123456' }
export const productor = { id: 'p1', rol: 'productor', nombre: 'Luis', finca: 'Finca Prueba', correo: 'luis@test.co', contrasena: '123456' }

// Muestra la ruta actual para comprobar redirecciones
export function RutaActual() {
    const location = useLocation()
    return <output data-testid="ruta">{location.pathname + location.search}</output>
}

// Renderiza con router y sesión. usuario = cuenta con la sesión iniciada (o null)
export function renderConApp(ui, { ruta = '/', usuario = null } = {}) {
    localStorage.setItem('usuarios', JSON.stringify([consumidor, productor]))
    if (usuario) sessionStorage.setItem('sesionId', JSON.stringify(usuario.id))

    return render(
        <MemoryRouter initialEntries={[ruta]}>
            <AuthProvider>
                {ui}
                <RutaActual />
            </AuthProvider>
        </MemoryRouter>
    )
}
