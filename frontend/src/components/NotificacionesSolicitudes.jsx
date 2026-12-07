import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/authContext'
import { ESTADO_SOLICITUD, respuestasSinVer } from '../utils/reglas'

const MAXIMO_VISIBLES = 3

// Avisos flotantes para el consumidor cuando un productor responde una de sus
// solicitudes. Aparecen en cualquier página (también justo después de iniciar
// sesión) hasta que el consumidor los cierra o entra a "Mis solicitudes".
function NotificacionesSolicitudes({ solicitudes, onDescartar }) {
    const { usuario } = useAuth()
    const { pathname } = useLocation()

    // En "Mis solicitudes" ya se resaltan las nuevas, no hace falta repetirlas
    if (usuario?.rol !== 'consumidor' || pathname === '/mis-solicitudes') {
        return null
    }

    const nuevas = respuestasSinVer(solicitudes, usuario.id)
    if (nuevas.length === 0) return null

    const visibles = nuevas.slice(0, MAXIMO_VISIBLES)
    const restantes = nuevas.length - visibles.length

    return (
        <section className="notificaciones" aria-live="polite" aria-label="Notificaciones">
            {visibles.map(solicitud => {
                const aceptada = solicitud.estado === ESTADO_SOLICITUD.ACEPTADA

                return (
                    <article
                        key={solicitud.id}
                        className={`notificacion ${aceptada ? 'aceptada' : 'rechazada'}`}
                    >
                        <span className="notificacion-icono" aria-hidden="true">
                            {aceptada ? '🎉' : '😕'}
                        </span>

                        <div className="notificacion-texto">
                            <strong>
                                {aceptada ? '¡Solicitud aceptada!' : 'Solicitud rechazada'}
                            </strong>
                            <p>
                                {solicitud.finca} {aceptada ? 'aceptó' : 'rechazó'} tu pedido de{' '}
                                {solicitud.cantidad} {solicitud.unidad} de {solicitud.productoNombre}.
                                {aceptada && ' Pronto te contactará para coordinar la entrega.'}
                                {!aceptada && solicitud.motivo && ` ${solicitud.motivo}`}
                            </p>
                            <Link to="/mis-solicitudes">Ver mis solicitudes</Link>
                        </div>

                        <button
                            type="button"
                            className="notificacion-cerrar"
                            aria-label="Cerrar notificación"
                            onClick={() => onDescartar([solicitud.id])}
                        >
                            ×
                        </button>
                    </article>
                )
            })}

            {restantes > 0 && (
                <Link to="/mis-solicitudes" className="notificacion-mas">
                    y {restantes} respuesta{restantes > 1 ? 's' : ''} más →
                </Link>
            )}
        </section>
    )
}

export default NotificacionesSolicitudes
