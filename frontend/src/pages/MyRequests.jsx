import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import { useAuth } from '../context/authContext'
import { formatearPrecio } from '../utils/formato'
import { ESTADO_SOLICITUD, respuestasSinVer } from '../utils/reglas'

function formatearFecha(iso) {
    return new Date(iso).toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    })
}

// Historial de solicitudes del consumidor conectado (lo garantiza <RutaProtegida>)
function MyRequests({ solicitudes, buscarProducto, onMarcarVistas, onCancelar }) {
    const { usuario } = useAuth()

    // Respuestas que el consumidor aún no había visto. Se guardan al entrar
    // para seguir resaltándolas mientras esté en la página, aunque ya
    // queden marcadas como vistas
    const [nuevas] = useState(
        () =>
            new Set(respuestasSinVer(solicitudes, usuario.id).map(s => s.id))
    )

    useEffect(() => {
        if (nuevas.size > 0) onMarcarVistas([...nuevas])
    }, [nuevas, onMarcarVistas])

    const [error, setError] = useState('')

    const cancelar = (solicitud) => {
        const pregunta = `¿Cancelar tu solicitud de ${solicitud.cantidad} ${solicitud.unidad} de ${solicitud.productoNombre}?`
        if (!window.confirm(pregunta)) return
        const resultado = onCancelar(solicitud.id, usuario.id)
        setError(resultado.ok ? '' : resultado.error)
    }

    // Las más recientes primero
    const misSolicitudes = solicitudes
        .filter(s => s.consumidorId === usuario.id)
        .reverse()

    return (
        <div className="app">
            <Header />

            <main className="mis-solicitudes">
                <h1>Mis solicitudes</h1>

                {error && <p className="publish-error" role="alert">{error}</p>}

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
                                <li
                                    key={solicitud.id}
                                    className={`mi-solicitud ${nuevas.has(solicitud.id) ? 'nueva' : ''}`}
                                >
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
                                        {solicitud.motivo && (
                                            <small className="mi-solicitud-motivo">{solicitud.motivo}</small>
                                        )}
                                    </div>

                                    <div className="mi-solicitud-cantidad">
                                        <span>
                                            {solicitud.cantidad} {solicitud.unidad}
                                        </span>
                                        <strong>{formatearPrecio(solicitud.total)}</strong>
                                    </div>

                                    <div className="mi-solicitud-estado">
                                        <span className={`solicitud-estado ${solicitud.estado.toLowerCase()}`}>
                                            {nuevas.has(solicitud.id) && (
                                                <span className="etiqueta-nueva">Nueva</span>
                                            )}
                                            {solicitud.estado}
                                        </span>

                                        {solicitud.estado === ESTADO_SOLICITUD.PENDIENTE && (
                                            <button
                                                type="button"
                                                className="mi-solicitud-cancelar"
                                                onClick={() => cancelar(solicitud)}
                                            >
                                                Cancelar
                                            </button>
                                        )}
                                    </div>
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
