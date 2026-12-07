import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { renderConApp } from '../test/utilidades'
import Home from './Home'

const productos = [
    { id: '1', nombre: 'Fresas', categoria: 'Frutas', precio: 8000, unidad: 'kg', imagen: 'f.jpg', imagenes: ['f.jpg'], finca: 'A', ubicacion: 'X' },
    { id: '2', nombre: 'Leche', categoria: 'Lácteos', precio: 3500, unidad: 'litro', imagen: 'l.jpg', imagenes: ['l.jpg'], finca: 'B', ubicacion: 'Y' }
]

function pagina() {
    return (
        <Routes>
            <Route path="/" element={<Home productos={productos} />} />
        </Routes>
    )
}

describe('Home', () => {
    it('muestra todos los productos al entrar', () => {
        renderConApp(pagina())
        expect(screen.getByText('Productos destacados')).toBeInTheDocument()
        expect(screen.getByText('Fresas')).toBeInTheDocument()
        expect(screen.getByText('Leche')).toBeInTheDocument()
    })

    it('buscar filtra y guarda la búsqueda en la URL', async () => {
        renderConApp(pagina())
        await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar productos' }), 'fresa')

        expect(screen.getByText(/1 resultado para «fresa»/)).toBeInTheDocument()
        expect(screen.queryByText('Leche')).not.toBeInTheDocument()
        expect(screen.getByTestId('ruta')).toHaveTextContent('/?q=fresa')
    })

    it('"Ver todos" quita la búsqueda', async () => {
        renderConApp(pagina(), { ruta: '/?q=fresa' })
        await userEvent.click(screen.getByRole('button', { name: /Ver todos los productos/ }))

        expect(screen.getByText('Leche')).toBeInTheDocument()
        expect(screen.getByTestId('ruta')).toHaveTextContent(/^\/$/)
    })

    it('el enlace "Inicio" también vuelve a mostrar todo', async () => {
        renderConApp(pagina(), { ruta: '/?q=fresa' })
        await userEvent.click(screen.getByRole('link', { name: 'Inicio' }))
        expect(screen.getByText('Productos destacados')).toBeInTheDocument()
    })
})
