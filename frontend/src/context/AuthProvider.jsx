import { AuthContext } from './authContext'
import { useLocalStorage, useSessionStorage } from '../hooks/useLocalStorage'
import { mismoId, nuevoId } from '../utils/formato'
import { CUENTAS_DEMO } from '../data/demo'

// OJO: prototipo sin backend. Las cuentas (con contraseña en texto plano)
// viven en el localStorage del navegador; no usar con datos reales.
//
// Las cuentas se comparten entre pestañas, pero la sesión es propia de cada
// una (sessionStorage): se puede tener al productor en una pestaña y al
// consumidor en otra. Al cerrar la pestaña hay que volver a iniciar sesión.
function AuthProvider({ children }) {
    const [usuariosGuardados, setUsuarios] = useLocalStorage('usuarios', [])
    const [sesionId, setSesionId] = useSessionStorage('sesionId', null)

    // Las cuentas demo (data/demo.js) siempre existen; las registradas se
    // guardan aparte en localStorage. Así un correo demo no se puede repetir.
    const usuarios = [
        ...CUENTAS_DEMO,
        ...usuariosGuardados.filter(u => !CUENTAS_DEMO.some(d => d.correo === u.correo))
    ]

    const usuario = usuarios.find(u => mismoId(u.id, sesionId)) || null

    const registrar = (datos) => {
        const correo = datos.correo.trim().toLowerCase()

        if (usuarios.some(u => u.correo === correo)) {
            return { ok: false, error: 'Ya existe una cuenta con ese correo.' }
        }

        const nuevoUsuario = { ...datos, correo, id: nuevoId() }
        setUsuarios(actuales => [...actuales, nuevoUsuario])
        setSesionId(nuevoUsuario.id)
        return { ok: true }
    }

    const iniciarSesion = (correo, contrasena, rol) => {
        const encontrado = usuarios.find(
            u =>
                u.correo === correo.trim().toLowerCase() &&
                u.contrasena === contrasena
        )

        if (!encontrado) {
            return { ok: false, error: 'Correo o contraseña incorrectos.' }
        }

        if (encontrado.rol !== rol) {
            return {
                ok: false,
                error:
                    rol === 'productor'
                        ? 'Esta cuenta no es de productor.'
                        : 'Esta cuenta no es de consumidor.'
            }
        }

        setSesionId(encontrado.id)
        return { ok: true }
    }

    const cerrarSesion = () => setSesionId(null)

    return (
        <AuthContext.Provider
            value={{ usuario, registrar, iniciarSesion, cerrarSesion }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider
