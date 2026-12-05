import { Link } from 'react-router-dom'
import Header from '../components/Header'
import { useAuth } from '../context/authContext'
import { formatearPrecio } from '../utils/formato'

function formatearFecha(iso) {
    return new Date(iso).toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    })
}

// Historial de solicitudes del consumidor conectado (lo garantiza <RutaProtegida>)
function MyRequests({ solicitudes, buscarProducto }) {
    const { usuario } = useAuth()

    // Las más recientes primero
    const misSolicitudes = solicitudes
        .filter(s => s.consumidorId === usuario.id)
        .reverse()

    return (
        <div className="app">
            <Header />

            <main className="mis-solicitudes">
                <h1>Mis solicitudes</h1>

                {misSolicitudes.length === 0 ? (
                    <p className="empty-message">
                        Aún no has hecho solicitudes.{' '}
                        <Link to="/productos">Explora el catálogo</Link>
                    </p>
                ) : (
                    <ul className="mis-solicitudes-lista">
                        {misSolicitudes.map(solicitud => {
                            const producto = buscarProducto(solicitud.productoId)

                            return (
                                <li key={solicitud.id} className="mi-solicitud">
                                    {producto ? (
                                        <img src={producto.imagen} alt="" />
                                    ) : (
                                        <span className="mi-solicitud-sin-foto" aria-hidden="true">🌱</span>
                                    )}

                                    <div className="mi-solicitud-info">
                                        <strong>
                                            {producto ? (
                                                <Link to={`/producto/${producto.id}`}>
                                                    {solicitud.productoNombre}
                                                </Link>
                                            ) : (
                                                solicitud.productoNombre
                                            )}
                                        </strong>
                                        <span>{solicitud.finca}</span>
                                        {solicitud.fecha && (
                                            <small>{formatearFecha(solicitud.fecha)}</small>
                                        )}
                                    </div>

                                    <div className="mi-solicitud-cantidad">
                                        <span>
                                            {solicitud.cantidad} {solicitud.unidad}
                                        </span>
                                        <strong>{formatearPrecio(solicitud.total)}</strong>
                                    </div>

                                    <span className={`solicitud-estado ${solicitud.estado.toLowerCase()}`}>
                                        {solicitud.estado}
                                    </span>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </main>
        </div>
    )
}

export default MyRequests
