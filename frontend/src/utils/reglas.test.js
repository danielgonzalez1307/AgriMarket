import { describe, expect, it } from 'vitest'
import {
    ESTADO_PRODUCTO,
    ESTADO_SOLICITUD,
    MOTIVO_PRODUCTO_ELIMINADO,
    calcularPrecioTope,
    cancelarSolicitud,
    actualizarDatosEjemplo,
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

// Datos de prueba pequeños y fáciles de leer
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

describe('normalizarProducto', () => {
    it('convierte datos de versiones anteriores', () => {
        const producto = normalizarProducto({ id: 1, precio: '8.000', disponibilidad: '4', imagen: 'a.jpg' })
        expect(producto.precio).toBe(8000)
        expect(producto.disponibilidad).toBe(4)
        expect(producto.estado).toBe(ESTADO_PRODUCTO.PUBLICADO)
        expect(producto.imagenes).toEqual(['a.jpg'])
    })
})

describe('calcularPrecioTope', () => {
    it('redondea el más caro hacia arriba al siguiente paso', () => {
        expect(calcularPrecioTope([{ precio: 8200 }, { precio: 3500 }])).toBe(8500)
        expect(calcularPrecioTope([{ precio: 8000 }])).toBe(8000)
    })

    it('sin productos devuelve al menos un paso', () => {
        expect(calcularPrecioTope([])).toBe(500)
    })
})

describe('filtrarProductos', () => {
    const { productos } = crearMercado()

    it('sin filtros devuelve todo', () => {
        expect(filtrarProductos(productos)).toHaveLength(2)
    })

    it('busca sin importar mayúsculas ni tildes', () => {
        expect(filtrarProductos(productos, { busqueda: 'FRESA' }).map(p => p.id)).toEqual(['p1'])
    })

    it('combina categoría, ubicación y precio', () => {
        expect(filtrarProductos(productos, { categoria: 'Lácteos' }).map(p => p.id)).toEqual(['p2'])
        expect(filtrarProductos(productos, { ubicacion: 'Cundinamarca' }).map(p => p.id)).toEqual(['p1'])
        expect(filtrarProductos(productos, { precioMaximo: 4000 }).map(p => p.id)).toEqual(['p2'])
        expect(filtrarProductos(productos, { precioMaximo: 0 })).toEqual([])
    })

    it('trata los caracteres especiales de la búsqueda como texto', () => {
        expect(filtrarProductos(productos, { busqueda: '(.*' })).toEqual([])
    })
})

describe('responderSolicitud', () => {
    it('aceptar descuenta el inventario y deja aviso para el consumidor', () => {
        const resultado = responderSolicitud(crearMercado(), 's1', ACEPTADA, AHORA)

        expect(resultado.ok).toBe(true)
        expect(buscar(resultado.mercado.productos, 'p1').disponibilidad).toBe(7)
        const s1 = buscar(resultado.mercado.solicitudes, 's1')
        expect(s1.estado).toBe(ACEPTADA)
        expect(s1.vistaPorConsumidor).toBe(false)
        expect(s1.respondidaEn).toBe(AHORA.toISOString())
    })

    it('rechazar no toca el inventario', () => {
        const resultado = responderSolicitud(crearMercado(), 's1', RECHAZADA, AHORA)
        expect(buscar(resultado.mercado.productos, 'p1').disponibilidad).toBe(10)
        expect(buscar(resultado.mercado.solicitudes, 's1').estado).toBe(RECHAZADA)
    })

    it('no acepta si no alcanza el inventario', () => {
        const resultado = responderSolicitud(crearMercado(), 's2', ACEPTADA)
        expect(resultado).toEqual({ ok: false, error: 'No hay inventario suficiente: quedan 2 litro.' })
    })

    it('no responde dos veces', () => {
        expect(responderSolicitud(crearMercado(), 's3', RECHAZADA).error).toBe('Esta solicitud ya fue respondida.')
    })

    it('no responde solicitudes canceladas', () => {
        const mercado = crearMercado()
        mercado.solicitudes[0].estado = CANCELADA
        expect(responderSolicitud(mercado, 's1', ACEPTADA).error).toBe('El consumidor canceló esta solicitud.')
    })

    it('valida la respuesta, la solicitud y el producto', () => {
        expect(responderSolicitud(crearMercado(), 's1', PENDIENTE).error).toBe('Respuesta no válida.')
        expect(responderSolicitud(crearMercado(), 'zzz', ACEPTADA).error).toBe('La solicitud no existe.')

        const sinProducto = crearMercado()
        sinProducto.productos = []
        expect(responderSolicitud(sinProducto, 's1', ACEPTADA).error).toBe('El producto de esta solicitud ya no existe.')
    })

    it('no modifica el mercado original', () => {
        const mercado = crearMercado()
        const copia = structuredClone(mercado)
        responderSolicitud(mercado, 's1', ACEPTADA)
        expect(mercado).toEqual(copia)
    })
})

describe('eliminarProducto', () => {
    it('quita el producto y rechaza solo sus solicitudes pendientes', () => {
        const { mercado, rechazadas } = eliminarProducto(crearMercado(), 'p1', AHORA)

        expect(rechazadas).toBe(1)
        expect(mercado.productos.map(p => p.id)).toEqual(['p2'])

        const s1 = buscar(mercado.solicitudes, 's1')
        expect(s1.estado).toBe(RECHAZADA)
        expect(s1.motivo).toBe(MOTIVO_PRODUCTO_ELIMINADO)
        expect(s1.vistaPorConsumidor).toBe(false)

        expect(buscar(mercado.solicitudes, 's2').estado).toBe(PENDIENTE) // otro producto
        expect(buscar(mercado.solicitudes, 's3').estado).toBe(ACEPTADA) // ya respondida
    })
})

describe('contarPendientesDeProducto', () => {
    it('cuenta solo las pendientes de ese producto', () => {
        const { solicitudes } = crearMercado()
        expect(contarPendientesDeProducto(solicitudes, 'p1')).toBe(1)
        expect(contarPendientesDeProducto(solicitudes, 'p9')).toBe(0)
    })
})

describe('cancelarSolicitud', () => {
    it('el consumidor cancela su solicitud pendiente', () => {
        const resultado = cancelarSolicitud(crearMercado(), 's1', 'c1', AHORA)
        expect(resultado.ok).toBe(true)
        const s1 = buscar(resultado.mercado.solicitudes, 's1')
        expect(s1.estado).toBe(CANCELADA)
        expect(s1.canceladaEn).toBe(AHORA.toISOString())
    })

    it('no cancela solicitudes de otro consumidor', () => {
        expect(cancelarSolicitud(crearMercado(), 's1', 'c2').ok).toBe(false)
    })

    it('no cancela solicitudes ya respondidas', () => {
        expect(cancelarSolicitud(crearMercado(), 's3', 'c2').error).toBe('Solo se pueden cancelar solicitudes pendientes.')
    })
})

describe('respuestasSinVer / marcarVistas', () => {
    const solicitudes = [
        { id: 'a', consumidorId: 'c1', vistaPorConsumidor: false },
        { id: 'b', consumidorId: 'c1', vistaPorConsumidor: true },
        { id: 'c', consumidorId: 'c2', vistaPorConsumidor: false },
        { id: 'd', consumidorId: 'c1' } // pendiente, sin responder
    ]

    it('devuelve solo las respuestas sin ver de ese consumidor', () => {
        expect(respuestasSinVer(solicitudes, 'c1').map(s => s.id)).toEqual(['a'])
    })

    it('marca como vistas', () => {
        const resultado = marcarVistas(solicitudes, ['a'])
        expect(buscar(resultado, 'a').vistaPorConsumidor).toBe(true)
        expect(respuestasSinVer(resultado, 'c1')).toEqual([])
    })

    it('si no hay nada que cambiar devuelve el mismo arreglo', () => {
        expect(marcarVistas(solicitudes, ['b'])).toBe(solicitudes)
        expect(marcarVistas(solicitudes, [])).toBe(solicitudes)
    })
})

describe('ordenarParaProductor', () => {
    it('pone primero las pendientes y luego las más recientes', () => {
        const ordenadas = ordenarParaProductor(crearMercado().solicitudes)
        expect(ordenadas.map(s => s.id)).toEqual(['s2', 's1', 's3'])
    })
})

describe('destinoTrasLogin', () => {
    const desde = { pathname: '/solicitud/p1', search: '?x=1', state: { cantidad: 2 } }

    it('vuelve a la página pedida si el rol coincide', () => {
        expect(destinoTrasLogin({ desde, rol: 'consumidor' }, 'consumidor')).toEqual({
            pathname: '/solicitud/p1?x=1',
            state: { cantidad: 2 }
        })
    })

    it('si el rol no coincide va al inicio de su rol', () => {
        expect(destinoTrasLogin({ desde, rol: 'consumidor' }, 'productor').pathname).toBe('/productor')
    })

    it('sin página previa va al inicio de su rol', () => {
        expect(destinoTrasLogin(null, 'consumidor').pathname).toBe('/productos')
        expect(destinoTrasLogin(undefined, 'otro').pathname).toBe('/')
    })
})

describe('actualizarDatosEjemplo', () => {
    const ejemplo = [{ id: 1, productorId: 'demo-productor' }]

    it('asigna el productor demo a productos y solicitudes de ejemplo sin dueño', () => {
        const viejo = {
            productos: [{ id: 1, nombre: 'Fresas' }, { id: 'nuevo', productorId: 'u9' }],
            solicitudes: [{ id: 's1', productoId: 1, productorId: null }]
        }
        const resultado = actualizarDatosEjemplo(viejo, ejemplo)
        expect(resultado.productos[0].productorId).toBe('demo-productor')
        expect(resultado.productos[1].productorId).toBe('u9') // no toca lo que tiene dueño
        expect(resultado.solicitudes[0].productorId).toBe('demo-productor')
    })

    it('cambia las fotos de internet de antes por las nuevas', () => {
        const ejemploConFotos = [{ id: 1, productorId: 'demo-productor', imagen: '/productos/fresas-1.webp', imagenes: ['/productos/fresas-1.webp', '/productos/fresas-2.webp'] }]
        const viejo = {
            productos: [{ id: 1, productorId: 'demo-productor', imagen: 'https://images.unsplash.com/foto?w=700', imagenes: ['https://images.unsplash.com/foto?w=700'] }],
            solicitudes: []
        }
        const resultado = actualizarDatosEjemplo(viejo, ejemploConFotos)
        expect(resultado.productos[0].imagen).toBe('/productos/fresas-1.webp')
        expect(resultado.productos[0].imagenes).toHaveLength(2)
    })

    it('respeta la foto si el productor ya la había cambiado', () => {
        const ejemploConFotos = [{ id: 1, productorId: 'demo-productor', imagen: '/productos/fresas-1.webp', imagenes: [] }]
        const mercado = {
            productos: [{ id: 1, productorId: 'demo-productor', imagen: 'data:image/jpeg;base64,abc', imagenes: ['data:image/jpeg;base64,abc'] }],
            solicitudes: []
        }
        expect(actualizarDatosEjemplo(mercado, ejemploConFotos)).toBe(mercado)
    })

    it('si no hay nada que completar devuelve el mismo mercado', () => {
        const mercado = { productos: [{ id: 1, productorId: 'demo-productor' }], solicitudes: [] }
        expect(actualizarDatosEjemplo(mercado, ejemplo)).toBe(mercado)
    })
})
