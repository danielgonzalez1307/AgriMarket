// Pruebas con el patrón AAA (Arrange → Act → Assert)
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
    it('al entrar muestra todos los productos', () => {
        // Arrange
        const ruta = '/'

        // Act
        renderConApp(pagina(), { ruta })

        // Assert
        expect(screen.getByText('Productos destacados')).toBeInTheDocument()
        expect(screen.getByText('Fresas')).toBeInTheDocument()
        expect(screen.getByText('Leche')).toBeInTheDocument()
    })

    it('al buscar muestra solo los productos que coinciden', async () => {
        // Arrange
        renderConApp(pagina())

        // Act
        await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar productos' }), 'fresa')

        // Assert
        expect(screen.getByText(/1 resultado para «fresa»/)).toBeInTheDocument()
        expect(screen.queryByText('Leche')).not.toBeInTheDocument()
    })

    it('la búsqueda queda guardada en la URL', async () => {
        // Arrange
        renderConApp(pagina())

        // Act
        await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar productos' }), 'fresa')

        // Assert
        expect(screen.getByTestId('ruta')).toHaveTextContent('/?q=fresa')
    })

    it('al elegir una categoría muestra solo esa categoría', async () => {
        // Arrange
        renderConApp(pagina())

        // Act
        await userEvent.click(screen.getByRole('button', { name: /Lácteos/ }))

        // Assert
        expect(screen.getByText('Leche')).toBeInTheDocument()
        expect(screen.queryByText('Fresas')).not.toBeInTheDocument()
    })

    it('si no hay resultados lo dice', () => {
        // Arrange
        const ruta = '/?q=mango'

        // Act
        renderConApp(pagina(), { ruta })

        // Assert
        expect(screen.getByText('No encontramos productos con esa búsqueda.')).toBeInTheDocument()
    })

    it('"Ver todos los productos" quita la búsqueda', async () => {
        // Arrange
        renderConApp(pagina(), { ruta: '/?q=fresa' })

        // Act
        await userEvent.click(screen.getByRole('button', { name: /Ver todos los productos/ }))

        // Assert
        expect(screen.getByText('Leche')).toBeInTheDocument()
        expect(screen.getByTestId('ruta')).toHaveTextContent(/^\/$/)
    })

    it('el enlace "Inicio" también vuelve a mostrar todo', async () => {
        // Arrange
        renderConApp(pagina(), { ruta: '/?q=fresa' })

        // Act
        await userEvent.click(screen.getByRole('link', { name: 'Inicio' }))

        // Assert
        expect(screen.getByText('Productos destacados')).toBeInTheDocument()
    })
})
