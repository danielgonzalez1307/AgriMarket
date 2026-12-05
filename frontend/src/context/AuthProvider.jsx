import { AuthContext } from './authContext'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { mismoId, nuevoId } from '../utils/formato'

// OJO: prototipo sin backend. Las cuentas (con contraseña en texto plano)
// viven en el localStorage del navegador; no usar con datos reales.
function AuthProvider({ children }) {
    const [usuarios, setUsuarios] = useLocalStorage('usuarios', [])
    const [sesionId, setSesionId] = useLocalStorage('sesionId', null)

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
