// Pruebas de las reglas de negocio con el patrón AAA:
//   Arrange → preparar el mercado de prueba
//   Act     → aplicar la regla
//   Assert  → comprobar el resultado
import { describe, expect, it } from 'vitest'
import {
    ESTADO_PRODUCTO,
    ESTADO_SOLICITUD,
    MOTIVO_PRODUCTO_ELIMINADO,
    actualizarDatosEjemplo,
    calcularPrecioTope,
    cancelarSolicitud,
    contarPendientesDeProducto,
    destinoTrasLogin,
    eliminarProducto,
    filtrarProductos,
    marcarVistas,
    normalizarProducto,
    ordenarParaProductor,
    respuestasSinVer,
    responderSolicitud
} from './reglas'

const { PENDIENTE, ACEPTADA, RECHAZADA, CANCELADA } = ESTADO_SOLICITUD
const AHORA = new Date('2026-12-07T10:00:00Z')

// Mercado de prueba: 2 productos y 3 solicitudes
//   s1: 3 kg de fresas (p1), pendiente
//   s2: 5 litros de leche (p2, solo hay 2), pendiente
//   s3: 1 kg de fresas, ya aceptada
function crearMercado() {
    return {
        productos: [
            { id: 'p1', nombre: 'Fresas', categoria: 'Frutas', ubicacion: 'Cundinamarca', precio: 8000, disponibilidad: 10, unidad: 'kg' },
            { id: 'p2', nombre: 'Leche', categoria: 'Lácteos', ubicacion: 'Boyacá', precio: 3500, disponibilidad: 2, unidad: 'litro' }
        ],
        solicitudes: [
            { id: 's1', productoId: 'p1', consumidorId: 'c1', cantidad: 3, estado: PENDIENTE, fecha: '2026-12-01T00:00:00Z' },
            { id: 's2', productoId: 'p2', consumidorId: 'c1', cantidad: 5, estado: PENDIENTE, fecha: '2026-12-02T00:00:00Z' },
            { id: 's3', productoId: 'p1', consumidorId: 'c2', cantidad: 1, estado: ACEPTADA, fecha: '2026-12-03T00:00:00Z' }
        ]
    }
}

const buscar = (lista, id) => lista.find(x => x.id === id)
const ids = lista => lista.map(x => x.id)

// ---------------------------------------------------------------------------
// Productos
// ---------------------------------------------------------------------------

describe('normalizarProducto', () => {
    it('convierte el precio guardado como texto ("8.000") en número', () => {
        // Arrange
        const viejo = { id: 1, precio: '8.000', imagen: 'a.jpg' }

        // Act
        const producto = normalizarProducto(viejo)

        // Assert
        expect(producto.precio).toBe(8000)
    })

    it('completa estado, disponibilidad e imágenes que faltan', () => {
        // Arrange
        const viejo = { id: 1, precio: 100, disponibilidad: '4', imagen: 'a.jpg' }

        // Act
        const producto = normalizarProducto(viejo)

        // Assert
        expect(producto.estado).toBe(ESTADO_PRODUCTO.PUBLICADO)
        expect(producto.disponibilidad).toBe(4)
        expect(producto.imagenes).toEqual(['a.jpg'])
    })
})

describe('calcularPrecioTope', () => {
    it('redondea el producto más caro hacia arriba al siguiente paso de 500', () => {
        // Arrange
        const productos = [{ precio: 8200 }, { precio: 3500 }]

        // Act
        const tope = calcularPrecioTope(productos)

        // Assert
        expect(tope).toBe(8500)
    })

    it('sin productos devuelve al menos un paso', () => {
        // Arrange
        const productos = []

        // Act
        const tope = calcularPrecioTope(productos)

        // Assert
        expect(tope).toBe(500)
    })
})

describe('filtrarProductos', () => {
    it('sin filtros devuelve todos los productos', () => {
        // Arrange
        const { productos } = crearMercado()

        // Act
        const resultado = filtrarProductos(productos)

        // Assert
        expect(resultado).toHaveLength(2)
    })

    it('busca sin importar mayúsculas ni tildes', () => {
        // Arrange
        const { productos } = crearMercado()

        // Act
        const resultado = filtrarProductos(productos, { busqueda: 'FRESA' })

        // Assert
        expect(ids(resultado)).toEqual(['p1'])
    })

    it('filtra por categoría', () => {
        // Arrange
        const { productos } = crearMercado()

        // Act
        const resultado = filtrarProductos(productos, { categoria: 'Lácteos' })

        // Assert
        expect(ids(resultado)).toEqual(['p2'])
    })

    it('filtra por ubicación', () => {
        // Arrange
        const { productos } = crearMercado()

        // Act
        const resultado = filtrarProductos(productos, { ubicacion: 'Cundinamarca' })

        // Assert
        expect(ids(resultado)).toEqual(['p1'])
    })

    it('filtra por precio máximo', () => {
        // Arrange
        const { productos } = crearMercado()

        // Act
        const resultado = filtrarProductos(productos, { precioMaximo: 4000 })

        // Assert
        expect(ids(resultado)).toEqual(['p2'])
    })

    it('un precio máximo de 0 es un límite real (no muestra nada)', () => {
        // Arrange
        const { productos } = crearMercado()

        // Act
        const resultado = filtrarProductos(productos, { precioMaximo: 0 })

        // Assert
        expect(resultado).toEqual([])
    })

    it('trata los caracteres especiales de la búsqueda como texto normal', () => {
        // Arrange
        const { productos } = crearMercado()

        // Act
        const resultado = filtrarProductos(productos, { busqueda: '(.*' })

        // Assert
        expect(resultado).toEqual([])
    })
})

describe('eliminarProducto', () => {
    it('quita el producto del catálogo', () => {
        // Arrange
        const mercado = crearMercado()

        // Act
        const resultado = eliminarProducto(mercado, 'p1', AHORA)

        // Assert
        expect(ids(resultado.mercado.productos)).toEqual(['p2'])
    })

    it('rechaza sus solicitudes pendientes con el motivo y avisa al consumidor', () => {
        // Arrange
        const mercado = crearMercado()

        // Act
        const resultado = eliminarProducto(mercado, 'p1', AHORA)

        // Assert
        const s1 = buscar(resultado.mercado.solicitudes, 's1')
        expect(resultado.rechazadas).toBe(1)
        expect(s1.estado).toBe(RECHAZADA)
        expect(s1.motivo).toBe(MOTIVO_PRODUCTO_ELIMINADO)
        expect(s1.vistaPorConsumidor).toBe(false)
    })

    it('no toca solicitudes de otros productos ni las ya respondidas', () => {
        // Arrange
        const mercado = crearMercado()

        // Act
        const resultado = eliminarProducto(mercado, 'p1', AHORA)

        // Assert
        expect(buscar(resultado.mercado.solicitudes, 's2').estado).toBe(PENDIENTE)
        expect(buscar(resultado.mercado.solicitudes, 's3').estado).toBe(ACEPTADA)
    })
})

describe('actualizarDatosEjemplo', () => {
    const ejemplo = [{
        id: 1,
        productorId: 'demo-productor',
        imagen: '/productos/fresas-1.webp',
        imagenes: ['/productos/fresas-1.webp', '/productos/fresas-2.webp']
    }]

    it('asigna el productor demo a un producto de ejemplo guardado sin dueño', () => {
        // Arrange
        const viejo = { productos: [{ id: 1, imagen: '/productos/fresas-1.webp' }], solicitudes: [] }

        // Act
        const resultado = actualizarDatosEjemplo(viejo, ejemplo)

        // Assert
        expect(resultado.productos[0].productorId).toBe('demo-productor')
    })

    it('asigna el productor demo a las solicitudes de productos de ejemplo', () => {
        // Arrange
        const viejo = {
            productos: [],
            solicitudes: [{ id: 's1', productoId: 1, productorId: null }]
        }

        // Act
        const resultado = actualizarDatosEjemplo(viejo, ejemplo)

        // Assert
        expect(resultado.solicitudes[0].productorId).toBe('demo-productor')
    })

    it('no cambia el dueño de productos publicados por otras cuentas', () => {
        // Arrange
        const mercado = { productos: [{ id: 'nuevo', productorId: 'u9' }], solicitudes: [] }

        // Act
        const resultado = actualizarDatosEjemplo(mercado, ejemplo)

        // Assert
        expect(resultado.productos[0].productorId).toBe('u9')
    })

    it('cambia las fotos de internet de antes por las fotos nuevas', () => {
        // Arrange
        const vieja = 'https://images.unsplash.com/foto?w=700'
        const mercado = {
            productos: [{ id: 1, productorId: 'demo-productor', imagen: vieja, imagenes: [vieja] }],
            solicitudes: []
        }

        // Act
        const resultado = actualizarDatosEjemplo(mercado, ejemplo)

        // Assert
        expect(resultado.productos[0].imagen).toBe('/productos/fresas-1.webp')
        expect(resultado.productos[0].imagenes).toHaveLength(2)
    })

    it('respeta la foto que el productor haya subido', () => {
        // Arrange
        const propia = 'data:image/jpeg;base64,abc'
        const mercado = {
            productos: [{ id: 1, productorId: 'demo-productor', imagen: propia, imagenes: [propia] }],
            solicitudes: []
        }

        // Act
        const resultado = actualizarDatosEjemplo(mercado, ejemplo)

        // Assert
        expect(resultado.productos[0].imagen).toBe(propia)
    })

    it('si no hay nada que actualizar devuelve el mismo mercado', () => {
        // Arrange
        const mercado = {
            productos: [{ id: 1, productorId: 'demo-productor', imagen: '/productos/fresas-1.webp' }],
            solicitudes: []
        }

        // Act
        const resultado = actualizarDatosEjemplo(mercado, ejemplo)

        // Assert
        expect(resultado).toBe(mercado)
    })
})

// ---------------------------------------------------------------------------
// Solicitudes
// ---------------------------------------------------------------------------

describe('responderSolicitud', () => {
    it('aceptar descuenta la cantidad del inventario', () => {
        // Arrange
        const mercado = crearMercado()

        // Act
        const resultado = responderSolicitud(mercado, 's1', ACEPTADA, AHORA)

        // Assert
        expect(resultado.ok).toBe(true)
        expect(buscar(resultado.mercado.productos, 'p1').disponibilidad).toBe(7)
    })

    it('aceptar cambia el estado y deja la notificación para el consumidor', () => {
        // Arrange
        const mercado = crearMercado()

        // Act
        const resultado = responderSolicitud(mercado, 's1', ACEPTADA, AHORA)

        // Assert
        const s1 = buscar(resultado.mercado.solicitudes, 's1')
        expect(s1.estado).toBe(ACEPTADA)
        expect(s1.vistaPorConsumidor).toBe(false)
        expect(s1.respondidaEn).toBe(AHORA.toISOString())
    })

    it('rechazar no toca el inventario', () => {
        // Arrange
        const mercado = crearMercado()

        // Act
        const resultado = responderSolicitud(mercado, 's1', RECHAZADA, AHORA)

        // Assert
        expect(buscar(resultado.mercado.solicitudes, 's1').estado).toBe(RECHAZADA)
        expect(buscar(resultado.mercado.productos, 'p1').disponibilidad).toBe(10)
    })

    it('no deja aceptar si no alcanza el inventario', () => {
        // Arrange
        const mercado = crearMercado() // s2 pide 5 litros y solo hay 2

        // Act
        const resultado = responderSolicitud(mercado, 's2', ACEPTADA)

        // Assert
        expect(resultado).toEqual({ ok: false, error: 'No hay inventario suficiente: quedan 2 litro.' })
    })

    it('no deja responder dos veces la misma solicitud', () => {
        // Arrange
        const mercado = crearMercado() // s3 ya está aceptada

        // Act
        const resultado = responderSolicitud(mercado, 's3', RECHAZADA)

        // Assert
        expect(resultado.error).toBe('Esta solicitud ya fue respondida.')
    })

    it('no deja responder una solicitud que el consumidor canceló', () => {
        // Arrange
        const mercado = crearMercado()
        mercado.solicitudes[0].estado = CANCELADA

        // Act
        const resultado = responderSolicitud(mercado, 's1', ACEPTADA)

        // Assert
        expect(resultado.error).toBe('El consumidor canceló esta solicitud.')
    })

    it('solo acepta "Aceptada" o "Rechazada" como respuesta', () => {
        // Arrange
        const mercado = crearMercado()

        // Act
        const resultado = responderSolicitud(mercado, 's1', PENDIENTE)

        // Assert
        expect(resultado.error).toBe('Respuesta no válida.')
    })

    it('avisa si la solicitud no existe', () => {
        // Arrange
        const mercado = crearMercado()

        // Act
        const resultado = responderSolicitud(mercado, 'no-existe', ACEPTADA)

        // Assert
        expect(resultado.error).toBe('La solicitud no existe.')
    })

    it('avisa si el producto ya no existe', () => {
        // Arrange
        const mercado = crearMercado()
        mercado.productos = []

        // Act
        const resultado = responderSolicitud(mercado, 's1', ACEPTADA)

        // Assert
        expect(resultado.error).toBe('El producto de esta solicitud ya no existe.')
    })

    it('no modifica el mercado original (devuelve uno nuevo)', () => {
        // Arrange
        const mercado = crearMercado()
        const copia = structuredClone(mercado)

        // Act
        responderSolicitud(mercado, 's1', ACEPTADA)

        // Assert
        expect(mercado).toEqual(copia)
    })
})

describe('contarPendientesDeProducto', () => {
    it('cuenta solo las solicitudes pendientes de ese producto', () => {
        // Arrange
        const { solicitudes } = crearMercado()

        // Act
        const total = contarPendientesDeProducto(solicitudes, 'p1')

        // Assert
        expect(total).toBe(1)
    })
})

describe('cancelarSolicitud', () => {
    it('el consumidor cancela su solicitud pendiente', () => {
        // Arrange
        const mercado = crearMercado()

        // Act
        const resultado = cancelarSolicitud(mercado, 's1', 'c1', AHORA)

        // Assert
        const s1 = buscar(resultado.mercado.solicitudes, 's1')
        expect(resultado.ok).toBe(true)
        expect(s1.estado).toBe(CANCELADA)
        expect(s1.canceladaEn).toBe(AHORA.toISOString())
    })

    it('no deja cancelar la solicitud de otro consumidor', () => {
        // Arrange
        const mercado = crearMercado() // s1 es de c1

        // Act
        const resultado = cancelarSolicitud(mercado, 's1', 'c2')

        // Assert
        expect(resultado.ok).toBe(false)
    })

    it('no deja cancelar una solicitud ya respondida', () => {
        // Arrange
        const mercado = crearMercado() // s3 ya está aceptada

        // Act
        const resultado = cancelarSolicitud(mercado, 's3', 'c2')

        // Assert
        expect(resultado.error).toBe('Solo se pueden cancelar solicitudes pendientes.')
    })
})

describe('respuestasSinVer y marcarVistas', () => {
    function crearSolicitudes() {
        return [
            { id: 'a', consumidorId: 'c1', vistaPorConsumidor: false }, // respuesta nueva
            { id: 'b', consumidorId: 'c1', vistaPorConsumidor: true }, // ya vista
            { id: 'c', consumidorId: 'c2', vistaPorConsumidor: false }, // de otro consumidor
            { id: 'd', consumidorId: 'c1' } // pendiente, sin respuesta
        ]
    }

    it('respuestasSinVer devuelve solo las respuestas nuevas de ese consumidor', () => {
        // Arrange
        const solicitudes = crearSolicitudes()

        // Act
        const nuevas = respuestasSinVer(solicitudes, 'c1')

        // Assert
        expect(ids(nuevas)).toEqual(['a'])
    })

    it('marcarVistas marca las respuestas como vistas', () => {
        // Arrange
        const solicitudes = crearSolicitudes()

        // Act
        const resultado = marcarVistas(solicitudes, ['a'])

        // Assert
        expect(buscar(resultado, 'a').vistaPorConsumidor).toBe(true)
    })

    it('marcarVistas devuelve el mismo arreglo si no hay nada que cambiar', () => {
        // Arrange
        const solicitudes = crearSolicitudes()

        // Act
        const resultado = marcarVistas(solicitudes, ['b'])

        // Assert
        expect(resultado).toBe(solicitudes)
    })
})

describe('ordenarParaProductor', () => {
    it('pone primero las pendientes y luego las más recientes', () => {
        // Arrange
        const { solicitudes } = crearMercado()

        // Act
        const ordenadas = ordenarParaProductor(solicitudes)

        // Assert
        expect(ids(ordenadas)).toEqual(['s2', 's1', 's3'])
    })
})

// ---------------------------------------------------------------------------
// Sesión
// ---------------------------------------------------------------------------

describe('destinoTrasLogin', () => {
    const desde = { pathname: '/solicitud/p1', search: '?x=1', state: { cantidad: 2 } }

    it('vuelve a la página que pidió el login si el rol coincide', () => {
        // Arrange
        const estado = { desde, rol: 'consumidor' }

        // Act
        const destino = destinoTrasLogin(estado, 'consumidor')

        // Assert
        expect(destino).toEqual({ pathname: '/solicitud/p1?x=1', state: { cantidad: 2 } })
    })

    it('si el rol no coincide lleva al inicio de su rol', () => {
        // Arrange
        const estado = { desde, rol: 'consumidor' }

        // Act
        const destino = destinoTrasLogin(estado, 'productor')

        // Assert
        expect(destino.pathname).toBe('/productor')
    })

    it('sin página previa lleva al consumidor al catálogo', () => {
        // Arrange
        const estado = null

        // Act
        const destino = destinoTrasLogin(estado, 'consumidor')

        // Assert
        expect(destino.pathname).toBe('/productos')
    })

    it('con un rol desconocido lleva al inicio', () => {
        // Arrange
        const estado = undefined

        // Act
        const destino = destinoTrasLogin(estado, 'otro')

        // Assert
        expect(destino.pathname).toBe('/')
    })
})
