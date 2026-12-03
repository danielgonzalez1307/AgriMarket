import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import logoImg from '../assets/Categorias/logo.jpg'
import PublishProductForm from '../components/PublishProductForm'
import { useAuth } from '../context/authContext'

// Compara nombres de finca sin importar mayúsculas ni espacios sobrantes
function mismaFinca(a, b) {
    return (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase()
    }

    function ProducerDashboard({
    productos,
    solicitudes,
    onCambiarEstado,
    onPublicarProducto
    }) {
    const { usuario, cerrarSesion } = useAuth()
    const navigate = useNavigate()
    const [seccionActiva, setSeccionActiva] = useState('productos')

    // Solo entra un productor con la sesión iniciada
    if (!usuario) {
        return <Navigate to="/login" replace />
    }

    if (usuario.rol !== 'productor') {
        return <Navigate to="/" replace />
    }

    const misProductos = productos.filter(
        producto => mismaFinca(producto.finca, usuario.finca)
    )

    const misSolicitudes = solicitudes.filter(
        solicitud => mismaFinca(solicitud.finca, usuario.finca)
    )

    const publicar = (nuevoProducto) => {
        onPublicarProducto({
        ...nuevoProducto,
        finca: usuario.finca,
        ubicacion: usuario.ubicacion
        })
        setSeccionActiva('productos')
    }

    const salir = () => {
        cerrarSesion()
        navigate('/')
    }

    return (
        <div className="producer-dashboard">
        <header className="producer-header">
            <div className="producer-logo">
            <img src={logoImg} alt="AgriMarket" />
            <strong>AgriMarket</strong>
            </div>

            <nav>
            <Link to="/">Inicio</Link>
            <Link to="/productos">Productos</Link>
            <span>Soy productor</span>
            </nav>

            <div className="producer-user">
            <button onClick={salir}>Cerrar sesión</button>
            <span>♟</span>
            <strong>{usuario.nombre}</strong>
            </div>
        </header>

        <div className="producer-content">
            <aside className="producer-sidebar">
            <button
                className={`sidebar-option ${seccionActiva === 'productos' ? 'active' : ''}`}
                onClick={() => setSeccionActiva('productos')}
            >
                ▣ Mis productos
            </button>

            <button
                className={`sidebar-option ${seccionActiva === 'solicitudes' ? 'active' : ''}`}
                onClick={() => setSeccionActiva('solicitudes')}
            >
                ♟ Solicitudes recibidas
            </button>

            <button
                className={`sidebar-option ${seccionActiva === 'publicar' ? 'active' : ''}`}
                onClick={() => setSeccionActiva('publicar')}
            >
                ◈ Publicar producto
            </button>
            </aside>

            <main className="producer-main">
            {seccionActiva === 'productos' && (
                <>
                <h2>
                    <img src={logoImg} alt="" />
                    Mis productos
                </h2>

                <div className="producer-table">
                    <div className="producer-table-header">
                    <span>Producto</span>
                    <span>Precio</span>
                    <span>Disponible</span>
                    <span>Estado</span>
                    </div>

                    {misProductos.map(producto => (
                    <div className="producer-table-row" key={producto.id}>
                        <div className="producer-product">
                        <img src={producto.imagen} alt={producto.nombre} />
                        <span>{producto.nombre}</span>
                        </div>

                        <strong>
                        $ {producto.precio} / {producto.unidad}
                        </strong>

                        <span>
                        {producto.disponibilidad} {producto.unidad}
                        </span>

                        <span className="product-status">Publicado</span>
                    </div>
                    ))}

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

                {misSolicitudes.length > 0 ? (
                    <div className="solicitud-lista">
                    {misSolicitudes.map(solicitud => {
                        const producto = productos.find(
                        p => p.id === solicitud.productoId
                        )

                        return (
                        <article className="solicitud-fila" key={solicitud.id}>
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

                            <span className="solicitud-lugar">
                            {solicitud.direccion}
                            </span>

                            <div className="solicitud-cantidad">
                            <span>Cantidad solicitada</span>
                            <strong>
                                {solicitud.cantidad} {solicitud.unidad}
                            </strong>
                            </div>

                            <div className="solicitud-producto">
                            {producto && (
                                <img src={producto.imagen} alt={producto.nombre} />
                            )}
                            <div>
                                <strong>{solicitud.productoNombre}</strong>
                                {producto && (
                                <span>
                                    ${producto.precio} / {producto.unidad}
                                </span>
                                )}
                            </div>
                            </div>

                            {solicitud.estado === 'Pendiente' ? (
                            <div className="solicitud-botones">
                                <button
                                className="btn-rechazar"
                                onClick={() =>
                                    onCambiarEstado(solicitud.id, 'Rechazada')
                                }
                                >
                                Rechazar
                                </button>
                                <button
                                className="btn-aceptar"
                                onClick={() =>
                                    onCambiarEstado(solicitud.id, 'Aceptada')
                                }
                                >
                                Aceptar
                                </button>
                            </div>
                            ) : (
                            <span
                                className={`solicitud-estado ${solicitud.estado.toLowerCase()}`}
                            >
                                {solicitud.estado}
                            </span>
                            )}
                        </article>
                        )
                    })}
                    </div>
                ) : (
                    <p className="empty-message">
                    Todavía no has recibido solicitudes.
                    </p>
                )}
                </>
            )}

            {seccionActiva === 'publicar' && (
                <PublishProductForm onPublicar={publicar} />
            )}
            </main>
        </div>
        </div>
    )
}

export default ProducerDashboard