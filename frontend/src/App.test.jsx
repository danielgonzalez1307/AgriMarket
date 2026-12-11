// Pruebas de integración: se muestra la app completa (<App />) con los datos
// de ejemplo y se recorren los flujos como lo haría un usuario.
// Patrón AAA: Arrange (abrir la app en una página, con o sin sesión) →
// Act (hacer clic, escribir) → Assert (comprobar pantalla y datos guardados).
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import AuthProvider from './context/AuthProvider'
import { CONSUMIDOR_DEMO, PRODUCTOR_DEMO } from './data/demo'
import { productos as productosEjemplo } from './data/Productos'
import { RutaActual } from './test/utilidades'

// Abre la app en `ruta`, con la sesión de `usuario` (o sin sesión)
function abrirApp(ruta = '/', usuario = null) {
    if (usuario) sessionStorage.setItem('sesionId', JSON.stringify(usuario.id))
    return render(
        <MemoryRouter initialEntries={[ruta]}>
            <AuthProvider>
                <App />
                <RutaActual />
            </AuthProvider>
        </MemoryRouter>
    )
}

const mercadoGuardado = () => JSON.parse(localStorage.getItem('mercado'))
const filaDe = (nombre) => screen.getByText(nombre).closest('.producer-table-row')
const nombresEnPantalla = () =>
    screen.getAllByRole('link').map(a => a.textContent).filter(t =>
        ['Fresas frescas', 'Lechuga', 'Queso campesino', 'Papa criolla', 'Zanahoria', 'Tomate'].includes(t)
    )

// ---------------------------------------------------------------------------
describe('Catálogo (/productos)', () => {
    it('muestra los 6 productos de ejemplo', () => {
        // Arrange
        const ruta = '/productos'

        // Act
        abrirApp(ruta)

        // Assert
        expect(nombresEnPantalla()).toHaveLength(6)
    })

    it('el filtro de categoría deja solo esa categoría', async () => {
        // Arrange
        abrirApp('/productos')

        // Act
        await userEvent.selectOptions(screen.getByLabelText('Categoría'), 'Lácteos')

        // Assert
        expect(nombresEnPantalla()).toEqual(['Queso campesino'])
    })

    it('el filtro de precio oculta los productos más caros', () => {
        // Arrange
        abrirApp('/productos')

        // Act
        fireEvent.change(screen.getByLabelText('Precio máximo'), { target: { value: '3000' } })

        // Assert
        expect(nombresEnPantalla()).toEqual(['Lechuga', 'Zanahoria'])
    })

    it('"Limpiar filtros" vuelve a mostrar todo', async () => {
        // Arrange
        abrirApp('/productos?categoria=Frutas&q=fresa')

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))

        // Assert
        expect(nombresEnPantalla()).toHaveLength(6)
        expect(screen.getByTestId('ruta')).toHaveTextContent(/^\/productos$/)
    })

    it('sin coincidencias muestra un mensaje', () => {
        // Arrange
        const ruta = '/productos?q=mango'

        // Act
        abrirApp(ruta)

        // Assert
        expect(screen.getByText('No encontramos productos con esos filtros.')).toBeInTheDocument()
    })
})

// ---------------------------------------------------------------------------
describe('Detalle de producto (/producto/:id)', () => {
    it('muestra el nombre, el precio y el productor', () => {
        // Arrange
        const ruta = '/producto/1'

        // Act
        abrirApp(ruta)

        // Assert
        expect(screen.getByRole('heading', { level: 1, name: 'Fresas frescas' })).toBeInTheDocument()
        expect(screen.getByText('$ 8.000 / kg')).toBeInTheDocument()
        expect(screen.getByText('Productor:').closest('p')).toHaveTextContent(`Productor: ${PRODUCTOR_DEMO.finca}`)
    })

    it('al tocar una miniatura cambia la foto principal', async () => {
        // Arrange
        abrirApp('/producto/1')

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Ver foto 2' }))

        // Assert
        expect(screen.getByRole('img', { name: 'Fresas frescas' }).getAttribute('src')).toContain('fresas-2')
    })

    it('los botones + y − cambian la cantidad', async () => {
        // Arrange
        abrirApp('/producto/1')

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Agregar uno' }))
        await userEvent.click(screen.getByRole('button', { name: 'Agregar uno' }))
        await userEvent.click(screen.getByRole('button', { name: 'Quitar uno' }))

        // Assert
        expect(screen.getByLabelText('Cantidad:')).toHaveTextContent('2')
    })

    it('sin sesión, "Solicitar compra" lleva al login', async () => {
        // Arrange
        abrirApp('/producto/1')

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Solicitar compra' }))

        // Assert
        expect(screen.getByTestId('ruta')).toHaveTextContent('/login')
    })

    it('el dueño ve "Administrar en mi panel" en vez de comprar', () => {
        // Arrange
        const usuario = PRODUCTOR_DEMO

        // Act
        abrirApp('/producto/1', usuario)

        // Assert
        expect(screen.getByRole('link', { name: 'Administrar en mi panel' })).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Solicitar compra' })).not.toBeInTheDocument()
    })

    it('un producto que no existe muestra "Producto no disponible"', () => {
        // Arrange
        const ruta = '/producto/999'

        // Act
        abrirApp(ruta)

        // Assert
        expect(screen.getByText('Producto no disponible')).toBeInTheDocument()
    })
})

// ---------------------------------------------------------------------------
describe('Solicitud de compra (consumidor)', () => {
    it('el formulario viene lleno con los datos de la cuenta', () => {
        // Arrange
        const usuario = CONSUMIDOR_DEMO

        // Act
        abrirApp('/solicitud/2', usuario)

        // Assert
        expect(screen.getByLabelText('Nombre completo')).toHaveValue(CONSUMIDOR_DEMO.nombre)
        expect(screen.getByLabelText('Dirección de entrega')).toHaveValue(CONSUMIDOR_DEMO.direccion)
    })

    it('enviar la solicitud la guarda como pendiente para el productor', async () => {
        // Arrange
        abrirApp('/solicitud/2', CONSUMIDOR_DEMO)

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Enviar solicitud' }))

        // Assert
        expect(screen.getByText('¡Solicitud enviada!')).toBeInTheDocument()
        const nueva = mercadoGuardado().solicitudes.find(s => s.productoNombre === 'Lechuga')
        expect(nueva).toMatchObject({ estado: 'Pendiente', productorId: PRODUCTOR_DEMO.id, consumidorId: CONSUMIDOR_DEMO.id })
    })

    it('no deja pedir más de lo que hay disponible', async () => {
        // Arrange
        abrirApp('/solicitud/3', CONSUMIDOR_DEMO) // queso: 15 kg

        // Act
        await userEvent.clear(screen.getByLabelText(/Cantidad/))
        await userEvent.type(screen.getByLabelText(/Cantidad/), '99')

        // Assert
        expect(screen.getByText('Solo hay 15 kg disponibles.')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Enviar solicitud' })).toBeDisabled()
    })
})

// ---------------------------------------------------------------------------
describe('Mis solicitudes (consumidor)', () => {
    it('muestra las solicitudes de ejemplo del consumidor demo', () => {
        // Arrange
        const usuario = CONSUMIDOR_DEMO

        // Act
        abrirApp('/mis-solicitudes', usuario)

        // Assert
        expect(screen.getAllByRole('listitem')).toHaveLength(2)
    })

    it('cancelar una solicitud pendiente la deja como "Cancelada"', async () => {
        // Arrange
        vi.spyOn(window, 'confirm').mockReturnValue(true)
        abrirApp('/mis-solicitudes', CONSUMIDOR_DEMO)

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

        // Assert
        expect(screen.getByText('Cancelada')).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument()
    })

    it('si el consumidor no confirma, la solicitud sigue pendiente', async () => {
        // Arrange
        vi.spyOn(window, 'confirm').mockReturnValue(false)
        abrirApp('/mis-solicitudes', CONSUMIDOR_DEMO)

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

        // Assert
        expect(screen.getByText('Pendiente')).toBeInTheDocument()
    })
})

// ---------------------------------------------------------------------------
describe('Panel del productor (/productor)', () => {
    it('el productor demo ve sus 6 productos y lo que cultiva', () => {
        // Arrange
        const usuario = PRODUCTOR_DEMO

        // Act
        const { container } = abrirApp('/productor', usuario)

        // Assert
        expect(container.querySelectorAll('.producer-table-row')).toHaveLength(6)
        expect(screen.getByText(/Cultiva: Frutas, Verduras, Lácteos/)).toBeInTheDocument()
    })

    it('aceptar una solicitud descuenta el inventario', async () => {
        // Arrange
        abrirApp('/productor', PRODUCTOR_DEMO)
        await userEvent.click(screen.getByRole('button', { name: /Solicitudes recibidas/ }))

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Aceptar' }))

        // Assert
        const fresas = mercadoGuardado().productos.find(p => p.id === 1)
        expect(fresas.disponibilidad).toBe(23) // 25 - 2 kg
        expect(screen.queryByRole('button', { name: 'Aceptar' })).not.toBeInTheDocument()
    })

    it('rechazar una solicitud no toca el inventario', async () => {
        // Arrange
        abrirApp('/productor', PRODUCTOR_DEMO)
        await userEvent.click(screen.getByRole('button', { name: /Solicitudes recibidas/ }))

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Rechazar' }))

        // Assert
        const fresas = mercadoGuardado().productos.find(p => p.id === 1)
        expect(fresas.disponibilidad).toBe(25)
        expect(screen.getByText('Rechazada')).toBeInTheDocument()
    })

    it('pausar un producto lo marca como "Pausado"', async () => {
        // Arrange
        abrirApp('/productor', PRODUCTOR_DEMO)

        // Act
        await userEvent.click(within(filaDe('Tomate')).getByRole('button', { name: 'Pausar' }))

        // Assert
        expect(within(filaDe('Tomate')).getByText('Pausado')).toBeInTheDocument()
        expect(within(filaDe('Tomate')).getByRole('button', { name: 'Activar' })).toBeInTheDocument()
    })

    it('al eliminar avisa de las solicitudes pendientes y quita el producto', async () => {
        // Arrange
        const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true)
        abrirApp('/productor', PRODUCTOR_DEMO)

        // Act
        await userEvent.click(within(filaDe('Fresas frescas')).getByRole('button', { name: 'Eliminar' }))

        // Assert
        expect(confirmar.mock.calls[0][0]).toContain('1 solicitud pendiente')
        expect(screen.queryByText('Fresas frescas')).not.toBeInTheDocument()
    })

    it('editar el precio de un producto guarda el cambio', async () => {
        // Arrange
        abrirApp('/productor', PRODUCTOR_DEMO)
        await userEvent.click(within(filaDe('Zanahoria')).getByRole('button', { name: 'Editar' }))

        // Act
        await userEvent.clear(screen.getByLabelText(/Precio por/))
        await userEvent.type(screen.getByLabelText(/Precio por/), '2800')
        await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

        // Assert
        expect(within(filaDe('Zanahoria')).getByText('$ 2.800 / kg')).toBeInTheDocument()
    })

    it('al publicar, la categoría arranca en lo que el productor cultiva', async () => {
        // Arrange
        abrirApp('/productor', PRODUCTOR_DEMO)

        // Act
        await userEvent.click(screen.getByRole('button', { name: /Publicar producto/ }))

        // Assert
        expect(screen.getByLabelText('Categoría')).toHaveValue('Frutas')
    })

    it('no deja publicar sin foto', async () => {
        // Arrange
        abrirApp('/productor', PRODUCTOR_DEMO)
        await userEvent.click(screen.getByRole('button', { name: /Publicar producto/ }))
        await userEvent.type(screen.getByLabelText('Nombre del producto'), 'Mora')
        await userEvent.type(screen.getByLabelText(/Precio por/), '6000')
        await userEvent.type(screen.getByLabelText(/Cantidad disponible/), '10')
        await userEvent.type(screen.getByLabelText('Descripción'), 'Mora de castilla')

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))

        // Assert
        expect(screen.getByRole('alert')).toHaveTextContent('Agrega una foto del producto.')
    })
})

// ---------------------------------------------------------------------------
describe('Registro', () => {
    it('un consumidor nuevo se registra y queda con la sesión iniciada', async () => {
        // Arrange
        abrirApp('/registro-consumidor')
        await userEvent.type(screen.getByLabelText('Nombre completo'), 'Pedro Pérez')
        await userEvent.type(screen.getByLabelText('Teléfono'), '3110000000')
        await userEvent.type(screen.getByLabelText('Dirección de entrega'), 'Calle 1')
        await userEvent.type(screen.getByLabelText('Correo'), 'pedro@test.co')
        await userEvent.type(screen.getByLabelText('Contraseña'), 'abc123')
        await userEvent.click(screen.getByRole('checkbox', { name: /Acepto/ }))

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta →' }))

        // Assert
        expect(screen.getByTestId('ruta')).toHaveTextContent('/productos')
        expect(screen.getByText('Pedro Pérez')).toBeInTheDocument()
    })

    it('un productor nuevo se registra y llega a su panel vacío', async () => {
        // Arrange
        abrirApp('/registro-productor')
        await userEvent.type(screen.getByLabelText('Nombre completo'), 'Marta Ruiz')
        await userEvent.type(screen.getByLabelText('Nombre de la finca'), 'Finca Nueva')
        await userEvent.type(screen.getByLabelText(/Ubicación/), 'Fusagasugá')
        await userEvent.type(screen.getByLabelText('Teléfono'), '3000000000')
        await userEvent.type(screen.getByLabelText('Correo'), 'marta@test.co')
        await userEvent.type(screen.getByLabelText('Contraseña'), 'abc123')
        await userEvent.click(screen.getByRole('checkbox', { name: 'Granos' }))
        await userEvent.click(screen.getByRole('checkbox', { name: /Acepto/ }))

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta →' }))

        // Assert
        expect(screen.getByTestId('ruta')).toHaveTextContent('/productor')
        expect(screen.getByText(/Todavía no tienes productos publicados/)).toBeInTheDocument()
        expect(screen.getByText(/Cultiva: Granos/)).toBeInTheDocument()
    })

    it('no deja registrar un correo que ya existe', async () => {
        // Arrange
        abrirApp('/registro-consumidor')
        await userEvent.type(screen.getByLabelText('Nombre completo'), 'Otra')
        await userEvent.type(screen.getByLabelText('Teléfono'), '1')
        await userEvent.type(screen.getByLabelText('Dirección de entrega'), 'x')
        await userEvent.type(screen.getByLabelText('Correo'), CONSUMIDOR_DEMO.correo)
        await userEvent.type(screen.getByLabelText('Contraseña'), 'abc123')
        await userEvent.click(screen.getByRole('checkbox', { name: /Acepto/ }))

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta →' }))

        // Assert
        expect(screen.getByText('Ya existe una cuenta con ese correo.')).toBeInTheDocument()
    })
})

// ---------------------------------------------------------------------------
describe('Navegación general', () => {
    it('"Cerrar sesión" vuelve al inicio sin sesión', async () => {
        // Arrange
        abrirApp('/productos', CONSUMIDOR_DEMO)

        // Act
        await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

        // Assert
        expect(screen.getByTestId('ruta')).toHaveTextContent(/^\/$/)
        expect(screen.getByRole('button', { name: 'Ingresar' })).toBeInTheDocument()
    })

    it('una dirección que no existe muestra "Página no encontrada"', () => {
        // Arrange
        const ruta = '/esta-pagina-no-existe'

        // Act
        abrirApp(ruta)

        // Assert
        expect(screen.getByText('Página no encontrada')).toBeInTheDocument()
    })
})

// ---------------------------------------------------------------------------
describe('Casos especiales', () => {
    // Guarda un mercado a la medida antes de abrir la app
    function guardarMercado({ productos = productosEjemplo, solicitudes = [] } = {}) {
        localStorage.setItem('mercado', JSON.stringify({ productos, solicitudes }))
    }
    const conTomateAgotado = () =>
        productosEjemplo.map(p => (p.nombre === 'Tomate' ? { ...p, disponibilidad: 0 } : p))
    const solicitudDeFresasEliminadas = {
        id: 'vieja', productoId: 1, productoNombre: 'Fresas frescas', finca: PRODUCTOR_DEMO.finca,
        productorId: PRODUCTOR_DEMO.id, consumidorId: CONSUMIDOR_DEMO.id, nombre: CONSUMIDOR_DEMO.nombre,
        telefono: '1', direccion: 'Calle 1', cantidad: 2, unidad: 'kg', total: 16000,
        estado: 'Rechazada', motivo: 'El productor retiró este producto.', vistaPorConsumidor: true
    }
    const sinFresas = () => productosEjemplo.filter(p => p.id !== 1)

    it('un producto agotado se marca como "Agotado" en el catálogo', () => {
        // Arrange
        guardarMercado({ productos: conTomateAgotado() })

        // Act
        abrirApp('/productos')

        // Assert
        const tarjeta = screen.getByRole('link', { name: 'Tomate' }).closest('article')
        expect(within(tarjeta).getByText('Agotado')).toBeInTheDocument()
    })

    it('en el detalle de un producto agotado no se puede solicitar', () => {
        // Arrange
        guardarMercado({ productos: conTomateAgotado() })

        // Act
        abrirApp('/producto/6')

        // Assert
        expect(screen.getByRole('button', { name: 'Producto agotado' })).toBeDisabled()
    })

    it('el consumidor ve el motivo de una solicitud cuyo producto se eliminó', () => {
        // Arrange
        guardarMercado({ productos: sinFresas(), solicitudes: [solicitudDeFresasEliminadas] })

        // Act
        abrirApp('/mis-solicitudes', CONSUMIDOR_DEMO)

        // Assert
        expect(screen.getByText('El productor retiró este producto.')).toBeInTheDocument()
        expect(screen.queryByRole('link', { name: 'Fresas frescas' })).not.toBeInTheDocument()
    })

    it('el productor ve "Producto eliminado" en una solicitud de un producto que ya no existe', async () => {
        // Arrange
        guardarMercado({ productos: sinFresas(), solicitudes: [solicitudDeFresasEliminadas] })
        abrirApp('/productor', PRODUCTOR_DEMO)

        // Act
        await userEvent.click(screen.getByRole('button', { name: /Solicitudes recibidas/ }))

        // Assert
        expect(screen.getByText('Producto eliminado')).toBeInTheDocument()
    })

    it('si el navegador se queda sin espacio, avisa que los cambios no se guardaron', async () => {
        // Arrange
        abrirApp('/productor', PRODUCTOR_DEMO)
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('lleno', 'QuotaExceededError')
        })

        // Act
        await userEvent.click(within(filaDe('Tomate')).getByRole('button', { name: 'Pausar' }))

        // Assert
        expect(screen.getByRole('alert')).toHaveTextContent('El navegador se quedó sin espacio')
    })
})
