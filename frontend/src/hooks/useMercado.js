import { useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { leer } from '../utils/almacenamiento'
import { mismoId } from '../utils/formato'
import { productos as productosEjemplo } from '../data/Productos'

export const ESTADO_PRODUCTO = { PUBLICADO: 'Publicado', PAUSADO: 'Pausado' }
export const ESTADO_SOLICITUD = {
    PENDIENTE: 'Pendiente',
    ACEPTADA: 'Aceptada',
    RECHAZADA: 'Rechazada'
}

// Deja cada producto con la forma actual, aunque venga de una versión anterior
// (precio como texto '8.000', sin estado, sin lista de imágenes…)
function normalizarProducto(producto) {
    return {
        ...producto,
        precio:
            typeof producto.precio === 'string'
                ? Number(producto.precio.replace(/\./g, ''))
                : Number(producto.precio),
        disponibilidad: Number(producto.disponibilidad) || 0,
        estado: producto.estado ?? ESTADO_PRODUCTO.PUBLICADO,
        imagenes: producto.imagenes?.length ? producto.imagenes : [producto.imagen]
    }
}

// Primera carga: productos de ejemplo + los que se hubieran publicado con la
// versión anterior, que los guardaba aparte en 'productosPublicados'
function productosIniciales() {
    return [...productosEjemplo, ...leer('productosPublicados', [])]
}

// Estado del mercado (productos y solicitudes) y sus reglas de negocio
export function useMercado() {
    const [productosGuardados, setProductos, productosOk] = useLocalStorage(
        'productos',
        productosIniciales
    )
    const [solicitudes, setSolicitudes, solicitudesOk] = useLocalStorage(
        'solicitudes',
        []
    )

    const productos = useMemo(
        () => productosGuardados.map(normalizarProducto),
        [productosGuardados]
    )

    // Lo que ve el público: los pausados no salen en el catálogo
    const productosVisibles = useMemo(
        () => productos.filter(p => p.estado === ESTADO_PRODUCTO.PUBLICADO),
        [productos]
    )

    const buscarProducto = (id) => productos.find(p => mismoId(p.id, id))

    const publicarProducto = (producto) => {
        setProductos(actuales => [...actuales, producto])
    }

    const actualizarProducto = (id, cambios) => {
        setProductos(actuales =>
            actuales.map(p => (mismoId(p.id, id) ? { ...p, ...cambios } : p))
        )
    }

    const eliminarProducto = (id) => {
        setProductos(actuales => actuales.filter(p => !mismoId(p.id, id)))
    }

    const crearSolicitud = (solicitud) => {
        setSolicitudes(actuales => [...actuales, solicitud])
    }

    // Aceptar descuenta la cantidad del inventario; si ya no alcanza, no se acepta
    const responderSolicitud = (id, nuevoEstado) => {
        const solicitud = solicitudes.find(s => mismoId(s.id, id))
        if (!solicitud || solicitud.estado !== ESTADO_SOLICITUD.PENDIENTE) {
            return { ok: false, error: 'Esta solicitud ya fue respondida.' }
        }

        if (nuevoEstado === ESTADO_SOLICITUD.ACEPTADA) {
            const producto = buscarProducto(solicitud.productoId)
            if (!producto) {
                return { ok: false, error: 'El producto de esta solicitud ya no existe.' }
            }
            if (solicitud.cantidad > producto.disponibilidad) {
                return {
                    ok: false,
                    error: `No hay inventario suficiente: quedan ${producto.disponibilidad} ${producto.unidad}.`
                }
            }
            actualizarProducto(producto.id, {
                disponibilidad: producto.disponibilidad - solicitud.cantidad
            })
        }

        // vistaPorConsumidor: false → el consumidor verá una notificación
        setSolicitudes(actuales =>
            actuales.map(s =>
                mismoId(s.id, id)
                    ? {
                        ...s,
                        estado: nuevoEstado,
                        respondidaEn: new Date().toISOString(),
                        vistaPorConsumidor: false
                    }
                    : s
            )
        )
        return { ok: true }
    }

    // El consumidor ya vio la respuesta: deja de notificarse.
    // Si no hay nada que cambiar no toca el estado (evita renders en bucle).
    const marcarSolicitudesVistas = (ids) => {
        const porMarcar = solicitudes.some(
            s => s.vistaPorConsumidor === false && ids.some(id => mismoId(id, s.id))
        )
        if (!porMarcar) return

        setSolicitudes(actuales =>
            actuales.map(s =>
                ids.some(id => mismoId(id, s.id)) ? { ...s, vistaPorConsumidor: true } : s
            )
        )
    }

    return {
        productos,
        productosVisibles,
        solicitudes,
        buscarProducto,
        publicarProducto,
        actualizarProducto,
        eliminarProducto,
        crearSolicitud,
        responderSolicitud,
        marcarSolicitudesVistas,
        almacenamientoOk: productosOk && solicitudesOk
    }
}
