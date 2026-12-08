// Reglas de negocio de AgriMarket como funciones puras: reciben datos y
// devuelven datos nuevos, sin React, sin localStorage y sin modificar lo
// que reciben. Por eso se pueden probar directamente (ver reglas.test.js).
//
// "mercado" = { productos: [...], solicitudes: [...] }

import { mismoId, normalizar } from './formato'

export const ESTADO_PRODUCTO = { PUBLICADO: 'Publicado', PAUSADO: 'Pausado' }

export const ESTADO_SOLICITUD = {
    PENDIENTE: 'Pendiente',
    ACEPTADA: 'Aceptada',
    RECHAZADA: 'Rechazada',
    CANCELADA: 'Cancelada'
}

export const MOTIVO_PRODUCTO_ELIMINADO = 'El productor retiró este producto.'

export const INICIO_POR_ROL = { productor: '/productor', consumidor: '/productos' }

// ---------------------------------------------------------------------------
// Productos
// ---------------------------------------------------------------------------

// Deja un producto con la forma actual aunque venga de una versión anterior
// (precio como texto '8.000', sin estado, sin lista de imágenes…)
export function normalizarProducto(producto) {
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

// Tope del filtro de precio: el producto más caro, redondeado hacia arriba al
// siguiente paso, para que ningún producto quede oculto por defecto
export function calcularPrecioTope(productos, paso = 500) {
    const masCaro = Math.max(0, ...productos.map(p => Number(p.precio) || 0))
    return Math.max(paso, Math.ceil(masCaro / paso) * paso)
}

// Búsqueda por nombre (sin importar mayúsculas ni tildes) + filtros opcionales
export function filtrarProductos(
    productos,
    { busqueda = '', categoria = 'Todas', ubicacion = 'Todas', precioMaximo = Infinity } = {}
) {
    const texto = normalizar(busqueda)

    return productos.filter(producto =>
        normalizar(producto.nombre).includes(texto) &&
        (categoria === 'Todas' || producto.categoria === categoria) &&
        (ubicacion === 'Todas' || producto.ubicacion === ubicacion) &&
        producto.precio <= precioMaximo
    )
}

// Elimina el producto y rechaza sus solicitudes pendientes, para que no
// queden "Pendiente" para siempre (el consumidor recibe la notificación)
export function eliminarProducto(mercado, productoId, ahora = new Date()) {
    let rechazadas = 0

    const solicitudes = mercado.solicitudes.map(s => {
        if (!mismoId(s.productoId, productoId) || s.estado !== ESTADO_SOLICITUD.PENDIENTE) {
            return s
        }
        rechazadas++
        return {
            ...s,
            estado: ESTADO_SOLICITUD.RECHAZADA,
            motivo: MOTIVO_PRODUCTO_ELIMINADO,
            respondidaEn: ahora.toISOString(),
            vistaPorConsumidor: false
        }
    })

    return {
        mercado: {
            productos: mercado.productos.filter(p => !mismoId(p.id, productoId)),
            solicitudes
        },
        rechazadas
    }
}

// Fotos que usaban los productos de ejemplo en versiones anteriores
const FOTO_EJEMPLO_ANTERIOR = 'https://images.unsplash.com/'

// Pone al día los productos de ejemplo guardados con una versión anterior:
// - no tenían dueño (ni sus solicitudes): reciben el productor demo
// - tenían las fotos de internet de antes: reciben las fotos actuales,
//   salvo que el productor ya las hubiera cambiado
// No toca productos publicados por otras cuentas. Si no hay nada que
// actualizar devuelve el MISMO mercado.
export function actualizarDatosEjemplo(mercado, productosEjemplo) {
    const ejemploDe = (productoId) => productosEjemplo.find(p => mismoId(p.id, productoId))

    let cambio = false

    const productos = mercado.productos.map(p => {
        const ejemplo = ejemploDe(p.id)
        if (!ejemplo) return p

        const cambios = {}
        if (!p.productorId && ejemplo.productorId) {
            cambios.productorId = ejemplo.productorId
        }
        if (String(p.imagen ?? '').startsWith(FOTO_EJEMPLO_ANTERIOR)) {
            cambios.imagen = ejemplo.imagen
            cambios.imagenes = ejemplo.imagenes
        }
        if (Object.keys(cambios).length === 0) return p

        cambio = true
        return { ...p, ...cambios }
    })

    const solicitudes = mercado.solicitudes.map(s => {
        const dueno = s.productorId ? undefined : ejemploDe(s.productoId)?.productorId
        if (!dueno) return s
        cambio = true
        return { ...s, productorId: dueno }
    })

    return cambio ? { productos, solicitudes } : mercado
}

// ---------------------------------------------------------------------------
// Solicitudes
// ---------------------------------------------------------------------------

export function contarPendientesDeProducto(solicitudes, productoId) {
    return solicitudes.filter(
        s => mismoId(s.productoId, productoId) && s.estado === ESTADO_SOLICITUD.PENDIENTE
    ).length
}

// Respuesta del productor. Aceptar descuenta la cantidad del inventario y se
// niega si ya no alcanza. Devuelve { ok, error } o { ok, mercado }.
export function responderSolicitud(mercado, solicitudId, nuevoEstado, ahora = new Date()) {
    const { ACEPTADA, RECHAZADA, PENDIENTE, CANCELADA } = ESTADO_SOLICITUD

    if (nuevoEstado !== ACEPTADA && nuevoEstado !== RECHAZADA) {
        return { ok: false, error: 'Respuesta no válida.' }
    }

    const solicitud = mercado.solicitudes.find(s => mismoId(s.id, solicitudId))
    if (!solicitud) {
        return { ok: false, error: 'La solicitud no existe.' }
    }
    if (solicitud.estado === CANCELADA) {
        return { ok: false, error: 'El consumidor canceló esta solicitud.' }
    }
    if (solicitud.estado !== PENDIENTE) {
        return { ok: false, error: 'Esta solicitud ya fue respondida.' }
    }

    let productos = mercado.productos

    if (nuevoEstado === ACEPTADA) {
        const guardado = productos.find(p => mismoId(p.id, solicitud.productoId))
        if (!guardado) {
            return { ok: false, error: 'El producto de esta solicitud ya no existe.' }
        }
        const producto = normalizarProducto(guardado)
        if (solicitud.cantidad > producto.disponibilidad) {
            return {
                ok: false,
                error: `No hay inventario suficiente: quedan ${producto.disponibilidad} ${producto.unidad}.`
            }
        }
        productos = productos.map(p =>
            p === guardado
                ? { ...p, disponibilidad: producto.disponibilidad - solicitud.cantidad }
                : p
        )
    }

    const solicitudes = mercado.solicitudes.map(s =>
        s === solicitud
            ? {
                ...s,
                estado: nuevoEstado,
                respondidaEn: ahora.toISOString(),
                vistaPorConsumidor: false // el consumidor verá una notificación
            }
            : s
    )

    return { ok: true, mercado: { productos, solicitudes } }
}

// El consumidor cancela su propia solicitud, solo mientras siga pendiente
export function cancelarSolicitud(mercado, solicitudId, consumidorId, ahora = new Date()) {
    const solicitud = mercado.solicitudes.find(s => mismoId(s.id, solicitudId))

    if (!solicitud || !mismoId(solicitud.consumidorId, consumidorId)) {
        return { ok: false, error: 'La solicitud no existe.' }
    }
    if (solicitud.estado !== ESTADO_SOLICITUD.PENDIENTE) {
        return { ok: false, error: 'Solo se pueden cancelar solicitudes pendientes.' }
    }

    return {
        ok: true,
        mercado: {
            ...mercado,
            solicitudes: mercado.solicitudes.map(s =>
                s === solicitud
                    ? { ...s, estado: ESTADO_SOLICITUD.CANCELADA, canceladaEn: ahora.toISOString() }
                    : s
            )
        }
    }
}

// Respuestas que el consumidor aún no ha visto
export function respuestasSinVer(solicitudes, consumidorId) {
    return solicitudes.filter(
        s => mismoId(s.consumidorId, consumidorId) && s.vistaPorConsumidor === false
    )
}

// Marca respuestas como vistas. Si no hay nada que cambiar devuelve el MISMO
// arreglo: así quien la usa puede saber que no hace falta guardar ni re-renderizar
export function marcarVistas(solicitudes, ids) {
    const hayQueMarcar = solicitudes.some(
        s => s.vistaPorConsumidor === false && ids.some(id => mismoId(id, s.id))
    )
    if (!hayQueMarcar) return solicitudes

    return solicitudes.map(s =>
        ids.some(id => mismoId(id, s.id)) ? { ...s, vistaPorConsumidor: true } : s
    )
}

// Para el panel del productor: primero las pendientes, luego las más recientes
export function ordenarParaProductor(solicitudes) {
    const fecha = s => Date.parse(s.fecha ?? '') || 0
    const esPendiente = s => (s.estado === ESTADO_SOLICITUD.PENDIENTE ? 0 : 1)

    return [...solicitudes].sort(
        (a, b) => esPendiente(a) - esPendiente(b) || fecha(b) - fecha(a)
    )
}

// ---------------------------------------------------------------------------
// Sesión
// ---------------------------------------------------------------------------

// A dónde ir después de iniciar sesión. <RutaProtegida> manda al login con
// { desde, rol }: se vuelve a "desde" solo si el rol con el que se entró es el
// que esa página exige; si no, a la página de inicio de su rol.
export function destinoTrasLogin(estadoNavegacion, rolElegido) {
    const desde = estadoNavegacion?.desde
    const rolRequerido = estadoNavegacion?.rol

    if (desde && (!rolRequerido || rolRequerido === rolElegido)) {
        return { pathname: `${desde.pathname}${desde.search ?? ''}`, state: desde.state }
    }
    return { pathname: INICIO_POR_ROL[rolElegido] ?? '/', state: undefined }
}
