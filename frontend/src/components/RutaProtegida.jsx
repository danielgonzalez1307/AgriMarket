import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/authContext'
import AvisoPagina from './AvisoPagina'

const MENSAJE_ROL = {
    consumidor: 'Esta sección es solo para cuentas de consumidor.',
    productor: 'Esta sección es solo para cuentas de productor.'
}

// Sin sesión: manda al login y recuerda a dónde quería ir el usuario
// (incluido el state, p. ej. la cantidad elegida) para volver después.
// Con otro rol: muestra un aviso en vez de la página.
function RutaProtegida({ rol, children }) {
    const { usuario } = useAuth()
    const location = useLocation()

    if (!usuario) {
        return <Navigate to="/login" replace state={{ desde: location, rol }} />
    }

    if (rol && usuario.rol !== rol) {
        return (
            <AvisoPagina
                titulo="Acceso restringido"
                texto={MENSAJE_ROL[rol]}
                enlace="/"
                textoEnlace="Ir al inicio"
            />
        )
    }

    return children
}

export default RutaProtegida
