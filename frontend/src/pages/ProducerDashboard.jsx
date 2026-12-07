import { useState } from 'react'
import logoImg from '../assets/Categorias/logo.jpg'
import Header from '../components/Header'
import PublishProductForm from '../components/PublishProductForm'
import { useAuth } from '../context/authContext'
import {
    ESTADO_PRODUCTO,
    ESTADO_SOLICITUD,
    contarPendientesDeProducto,
    ordenarParaProductor
} from '../utils/reglas'
import { formatearPrecio, nuevoId } from '../utils/formato'

const SECCIONES = [
    { id: 'productos', icono: '▣', texto: 'Mis productos' },
    { id: 'solicitudes', icono: '✉', texto: 'Solicitudes recibidas' },
    { id: 'publicar', icono: '◈', texto: 'Publicar producto' }
]

// Solo se llega aquí con sesión de productor (lo garantiza <RutaProtegida>)
function ProducerDashboard({ mercado }) {
    const { usuario } = useAuth()
    const [seccionActiva, setSeccionActiva] = useState('productos')
    const [productoEditando, setProductoEditando] = useState(null)
    const [errorSolicitud, setErrorSolicitud] = useState('')

    // La propiedad se decide por id de cuenta, no por nombre de finca:
    // dos fincas con el mismo nombre no deben ver los datos de la otra
    const misProductos = mercado.productos.filter(
        producto => producto.productorId === usuario.id
    )

    // Primero las pendientes, luego las más recientes
    const misSolicitudes = ordenarParaProductor(
        mercado.solicitudes.filter(solicitud => solicitud.productorId === usuario.id)
    )
    const pendientes = misSolicitudes.filter(
        s => s.estado === ESTADO_SOLICITUD.PENDIENTE
    ).length

    const irA = (seccion) => {
        setSeccionActiva(seccion)
        setProductoEditando(null)
        setErrorSolicitud('')
    }

    const publicar = (datos) => {
        mercado.publicarProducto({
            ...datos,
            id: nuevoId(),
            productorId: usuario.id,
            finca: usuario.finca,
            ubicacion: usuario.ubicacion,
            estado: ESTADO_PRODUCTO.PUBLICADO
        })
        irA('productos')
    }

    const guardarEdicion = (datos) => {
        mercado.actualizarProducto(productoEditando.id, datos)
        irA('productos')
    }

    const alternarPausa = (producto) => {
        mercado.actualizarProducto(producto.id, {
            estado:
                producto.estado === ESTADO_PRODUCTO.PAUSADO
                    ? ESTADO_PRODUCTO.PUBLICADO
                    : ESTADO_PRODUCTO.PAUSADO
        })
    }

    // Las solicitudes pendientes del producto se rechazan solas (y el
    // consumidor recibe la notificación), así que se avisa antes de borrar
    const eliminar = (producto) => {
        const n = contarPendientesDeProducto(mercado.solicitudes, producto.id)
        const lineas = [`¿Eliminar «${producto.nombre}»? Esta acción no se puede deshacer.`]
        if (n === 1) lineas.push('Tiene 1 solicitud pendiente que se rechazará automáticamente.')
        if (n > 1) lineas.push(`Tiene ${n} solicitudes pendientes que se rechazarán automáticamente.`)

        if (window.confirm(lineas.join('\n\n'))) {
            mercado.eliminarProducto(producto.id)
        }
    }

    const responder = (solicitud, estado) => {
        const resultado = mercado.responderSolicitud(solicitud.id, estado)
        setErrorSolicitud(resultado.ok ? '' : resultado.error)
    }

    return (
        <div className="producer-dashboard">
            <Header />

            <div className="producer-content">
                <aside className="producer-sidebar">
                    {SECCIONES.map(seccion => (
                        <button
                            type="button"
                            key={seccion.id}
                            className={`sidebar-option ${seccionActiva === seccion.id ? 'active' : ''}`}
                            aria-current={seccionActiva === seccion.id ? 'page' : undefined}
                            onClick={() => irA(seccion.id)}
                        >
                            <span aria-hidden="true">{seccion.icono}</span> {seccion.texto}
                            {seccion.id === 'solicitudes' && pendientes > 0 && (
                                <span className="sidebar-badge">{pendientes}</span>
                            )}
                        </button>
                    ))}
                </aside>

                <main className="producer-main">
                    {seccionActiva === 'productos' && (
                        <>
                            <h2>
                                <img src={logoImg} alt="" />
                                Mis productos
                            </h2>

                            <p className="producer-perfil">
                                <strong>{usuario.finca}</strong>
                                <span>📍 {usuario.ubicacion}</span>
                                {usuario.cultiva?.length > 0 && (
                                    <span>🌾 Cultiva: {usuario.cultiva.join(', ')}</span>
                                )}
                            </p>

                            <div className="producer-table">
                                <div className="producer-table-header">
                                    <span>Producto</span>
                                    <span>Precio</span>
                                    <span>Disponible</span>
                                    <span>Estado</span>
                                    <span>Acciones</span>
                                </div>

                                {misProductos.map(producto => {
                                    const pausado = producto.estado === ESTADO_PRODUCTO.PAUSADO
                                    const agotado = producto.disponibilidad <= 0

                                    return (
                                        <div className="producer-table-row" key={producto.id}>
                                            <div className="producer-product">
                                                <img src={producto.imagen} alt="" />
                                                <span>{producto.nombre}</span>
                                            </div>

                                            <strong>
                                                {formatearPrecio(producto.precio)} / {producto.unidad}
                                            </strong>

                                            <span>
                                                {producto.disponibilidad} {producto.unidad}
                                            </span>

                                            <span
                                                className={`product-status ${pausado ? 'pausado' : ''} ${!pausado && agotado ? 'agotado' : ''}`}
                                            >
                                                {pausado ? 'Pausado' : agotado ? 'Agotado' : 'Publicado'}
                                            </span>

                                            <div className="producer-actions">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setProductoEditando(producto)
                                                        setSeccionActiva('editar')
                                                    }}
                                                >
                                                    Editar
                                                </button>
                                                <button type="button" onClick={() => alternarPausa(producto)}>
                                                    {pausado ? 'Activar' : 'Pausar'}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="peligro"
                                                    onClick={() => eliminar(producto)}
                                                >
                                                    Eliminar
                                                </button>
                                            </div>
                                        </div>
                                    )
                                })}

                                {misProductos.length === 0 && (
                                    <p className="empty-message">
                                        Todavía no tienes productos publicados. Usa «Publicar
                                        producto» para agregar el primero.
                                    </p>
                                )}
                            </div>
                        </>
                    )}

                    {seccionActiva === 'solicitudes' && (
                        <>
                            <h2>Solicitudes de compra recientes</h2>

                            {errorSolicitud && (
                                <p className="publish-error" role="alert">{errorSolicitud}</p>
                            )}

                            {misSolicitudes.length > 0 ? (
                                <div className="solicitud-lista">
                                    {misSolicitudes.map(solicitud => (
                                        <SolicitudRecibida
                                            key={solicitud.id}
                                            solicitud={solicitud}
                                            producto={mercado.buscarProducto(solicitud.productoId)}
                                            onResponder={responder}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <p className="empty-message">
                                    Todavía no has recibido solicitudes.
                                </p>
                            )}
                        </>
                    )}

                    {seccionActiva === 'publicar' && (
                        <PublishProductForm
                            key="nuevo"
                            categoriaInicial={usuario.cultiva?.[0]}
                            onGuardar={publicar}
                        />
                    )}

                    {seccionActiva === 'editar' && productoEditando && (
                        <PublishProductForm
                            key={productoEditando.id}
                            productoInicial={productoEditando}
                            onGuardar={guardarEdicion}
                            onCancelar={() => irA('productos')}
                        />
                    )}
                </main>
            </div>
        </div>
    )
}

function SolicitudRecibida({ solicitud, producto, onResponder }) {
    return (
        <article className="solicitud-fila">
            <div className="solicitud-comprador">
                <span className="solicitud-avatar">
                    <svg
                        viewBox="0 0 24 24"
                        width="30"
                        height="30"
                        fill="currentColor"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8z" />
                    </svg>
                </span>
                <div>
                    <strong>{solicitud.nombre}</strong>
                    <small>Tel. {solicitud.telefono}</small>
                </div>
            </div>

            <span className="solicitud-lugar">{solicitud.direccion}</span>

            <div className="solicitud-cantidad">
                <span>Cantidad solicitada</span>
                <strong>
                    {solicitud.cantidad} {solicitud.unidad}
                </strong>
            </div>

            <div className="solicitud-producto">
                {producto && <img src={producto.imagen} alt="" />}
                <div>
                    <strong>{solicitud.productoNombre}</strong>
                    {producto ? (
                        <span>
                            {formatearPrecio(producto.precio)} / {producto.unidad}
                        </span>
                    ) : (
                        <span>Producto eliminado</span>
                    )}
                </div>
            </div>

            {solicitud.estado === ESTADO_SOLICITUD.PENDIENTE ? (
                <div className="solicitud-botones">
                    <button
                        type="button"
                        className="btn-rechazar"
                        onClick={() => onResponder(solicitud, ESTADO_SOLICITUD.RECHAZADA)}
                    >
                        Rechazar
                    </button>
                    <button
                        type="button"
                        className="btn-aceptar"
                        onClick={() => onResponder(solicitud, ESTADO_SOLICITUD.ACEPTADA)}
                    >
                        Aceptar
                    </button>
                </div>
            ) : (
                <span className={`solicitud-estado ${solicitud.estado.toLowerCase()}`}>
                    {solicitud.estado}
                </span>
            )}
        </article>
    )
}

export default ProducerDashboard
