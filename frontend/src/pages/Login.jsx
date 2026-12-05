import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/authContext'

const INICIO_POR_ROL = { productor: '/productor', consumidor: '/productos' }

function Login() {
    const { iniciarSesion } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    // <RutaProtegida> manda aquí con { desde, rol } para volver después de entrar
    const desde = location.state?.desde

    const [rol, setRol] = useState(location.state?.rol ?? 'consumidor')
    const [correo, setCorreo] = useState('')
    const [contrasena, setContrasena] = useState('')
    const [error, setError] = useState('')
    const [aviso, setAviso] = useState('')

    const cambiarRol = (nuevoRol) => {
        setRol(nuevoRol)
        setError('')
        setAviso('')
    }

    const mostrarAviso = (texto) => {
        setAviso(texto)
        setError('')
    }

    const enviar = (e) => {
        e.preventDefault()

        const resultado = iniciarSesion(correo, contrasena, rol)

        if (!resultado.ok) {
            setError(resultado.error)
            setAviso('')
            return
        }

        if (desde) {
            navigate(desde.pathname, { replace: true, state: desde.state })
        } else {
            navigate(INICIO_POR_ROL[rol])
        }
    }

    return (
        <AuthLayout
            titulo="Bienvenido de nuevo"
            texto="Aquí siempre encontrarás productos y clientes de la mejor calidad."
            ovalo
        >
            <h2>Iniciar sesión</h2>

            <div className="auth-tabs" role="group" aria-label="Tipo de cuenta">
                <button
                    type="button"
                    className={`auth-tab ${rol === 'consumidor' ? 'active' : ''}`}
                    aria-pressed={rol === 'consumidor'}
                    onClick={() => cambiarRol('consumidor')}
                >
                    Soy consumidor
                </button>
                <button
                    type="button"
                    className={`auth-tab ${rol === 'productor' ? 'active' : ''}`}
                    aria-pressed={rol === 'productor'}
                    onClick={() => cambiarRol('productor')}
                >
                    Soy productor
                </button>
            </div>

            <p className="auth-help">
                {rol === 'productor'
                    ? 'Ingresa para administrar tus productos y las solicitudes que recibes.'
                    : 'Ingresa para solicitar compras y ver el estado de tus solicitudes.'}
            </p>

            <form onSubmit={enviar}>
                <div className="auth-field">
                    <label htmlFor="correo">Correo electrónico</label>
                    <div className="auth-input">
                        <span aria-hidden="true">✉</span>
                        <input
                            id="correo"
                            type="email"
                            autoComplete="email"
                            placeholder="correo@ejemplo.com"
                            value={correo}
                            onChange={e => setCorreo(e.target.value)}
                            required
                        />
                    </div>
                </div>

                <div className="auth-field">
                    <label htmlFor="contrasena">Contraseña</label>
                    <div className="auth-input">
                        <span aria-hidden="true">🔒</span>
                        <input
                            id="contrasena"
                            type="password"
                            autoComplete="current-password"
                            placeholder="Tu contraseña"
                            value={contrasena}
                            onChange={e => setContrasena(e.target.value)}
                            required
                        />
                    </div>
                </div>

                <button
                    type="button"
                    className="auth-forgot"
                    onClick={() =>
                        mostrarAviso(
                            'Recuperar la contraseña estará disponible cuando conectemos el backend.'
                        )
                    }
                >
                    ¿Olvidaste tu contraseña?
                </button>

                {error && <p className="auth-error" role="alert">{error}</p>}
                {aviso && <p className="auth-aviso">{aviso}</p>}

                <button type="submit" className="auth-submit auth-submit--claro">
                    Ingresar →
                </button>
            </form>

            <div className="auth-divider">
                <span>o</span>
            </div>

            <button
                type="button"
                className="auth-google"
                onClick={() =>
                    mostrarAviso(
                        'Ingresar con Google estará disponible cuando conectemos el backend.'
                    )
                }
            >
                <span className="auth-google-g" aria-hidden="true">G</span>
                Continuar con Google
            </button>

            <p className="auth-footer">
                ¿No tienes cuenta?{' '}
                <Link
                    to={rol === 'productor' ? '/registro-productor' : '/registro-consumidor'}
                    state={location.state}
                >
                    Crear cuenta
                </Link>
            </p>
        </AuthLayout>
    )
}

export default Login
