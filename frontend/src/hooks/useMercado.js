import { useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { leer } from '../utils/almacenamiento'
import { mismoId } from '../utils/formato'
import * as reglas from '../utils/reglas'
import { productos as productosEjemplo } from '../data/Productos'
import { solicitudesEjemplo } from '../data/demo'

// Productos y solicitudes se guardan JUNTOS en una sola clave ('mercado').
// Así cada acción es una sola escritura: al aceptar una solicitud, el
// descuento de inventario y el cambio de estado se guardan a la vez o no se
// guarda ninguno (antes eran dos escrituras y podían quedar desparejas).
const CLAVE = 'mercado'

// Claves de versiones anteriores, que se migran la primera vez
const CLAVES_ANTERIORES = ['productos', 'solicitudes', 'productosPublicados']

function mercadoInicial() {
    return {
        productos:
            leer('productos', null) ??
            [...productosEjemplo, ...leer('productosPublicados', [])],
        // Primera visita: solicitudes de ejemplo entre las cuentas demo
        solicitudes: leer('solicitudes', null) ?? solicitudesEjemplo
    }
}

// Estado del mercado + acciones. Las reglas viven en utils/reglas.js;
// este hook solo las aplica y guarda el resultado.
export function useMercado() {
    const [mercadoGuardado, setMercadoGuardado, almacenamientoOk] = useLocalStorage(
        CLAVE,
        mercadoInicial
    )

    // Si el navegador tenía datos de una versión anterior, los productos de
    // ejemplo se ponen al día: dueño demo y fotos nuevas (se guarda en la
    // próxima acción)
    const mercado = useMemo(
        () => reglas.actualizarDatosEjemplo(mercadoGuardado, productosEjemplo),
        [mercadoGuardado]
    )

    const guardarMercado = (siguiente) => {
        const completar = (m) => reglas.actualizarDatosEjemplo(m, productosEjemplo)
        const valor =
            typeof siguiente === 'function' ? m => siguiente(completar(m)) : completar(siguiente)

        // Solo si quedó guardado se borran las claves viejas (ya migradas);
        // si el navegador no tenía espacio, se conservan para no perder datos
        if (setMercadoGuardado(valor)) {
            CLAVES_ANTERIORES.forEach(clave => globalThis.localStorage.removeItem(clave))
        }
    }

    const productos = useMemo(
        () => mercado.productos.map(reglas.normalizarProducto),
        [mercado.productos]
    )

    // Lo que ve el público: los pausados no salen en el catálogo
    const productosVisibles = useMemo(
        () => productos.filter(p => p.estado === reglas.ESTADO_PRODUCTO.PUBLICADO),
        [productos]
    )

    const buscarProducto = (id) => productos.find(p => mismoId(p.id, id))

    const publicarProducto = (producto) => {
        guardarMercado(m => ({ ...m, productos: [...m.productos, producto] }))
    }

    const actualizarProducto = (id, cambios) => {
        guardarMercado(m => ({
            ...m,
            productos: m.productos.map(p => (mismoId(p.id, id) ? { ...p, ...cambios } : p))
        }))
    }

    // También rechaza sus solicitudes pendientes. Devuelve cuántas rechazó.
    const eliminarProducto = (id) => {
        const { mercado: siguiente, rechazadas } = reglas.eliminarProducto(mercado, id)
        guardarMercado(siguiente)
        return rechazadas
    }

    const crearSolicitud = (solicitud) => {
        guardarMercado(m => ({ ...m, solicitudes: [...m.solicitudes, solicitud] }))
    }

    // Devuelven { ok, error } para que la página muestre el mensaje
    const responderSolicitud = (id, nuevoEstado) => {
        const resultado = reglas.responderSolicitud(mercado, id, nuevoEstado)
        if (resultado.ok) guardarMercado(resultado.mercado)
        return { ok: resultado.ok, error: resultado.error }
    }

    const cancelarSolicitud = (id, consumidorId) => {
        const resultado = reglas.cancelarSolicitud(mercado, id, consumidorId)
        if (resultado.ok) guardarMercado(resultado.mercado)
        return { ok: resultado.ok, error: resultado.error }
    }

    // Si no hay nada que marcar no guarda (evita escrituras y renders en bucle)
    const marcarSolicitudesVistas = (ids) => {
        const solicitudes = reglas.marcarVistas(mercado.solicitudes, ids)
        if (solicitudes !== mercado.solicitudes) {
            guardarMercado({ ...mercado, solicitudes })
        }
    }

    return {
        productos,
        productosVisibles,
        solicitudes: mercado.solicitudes,
        buscarProducto,
        publicarProducto,
        actualizarProducto,
        eliminarProducto,
        crearSolicitud,
        responderSolicitud,
        cancelarSolicitud,
        marcarSolicitudesVistas,
        almacenamientoOk
    }
}
