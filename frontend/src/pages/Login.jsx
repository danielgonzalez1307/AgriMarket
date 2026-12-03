import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/authContext'

function Login() {
    const { iniciarSesion } = useAuth()
    const navigate = useNavigate()

    const [rol, setRol] = useState('consumidor')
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

        navigate(rol === 'productor' ? '/productor' : '/productos')
    }

    return (
        <AuthLayout
        titulo="Bienvenido de nuevo"
        texto="Aquí siempre encontrarás productos y clientes de la mejor calidad."
        ovalo
        >
        <h2>Iniciar sesión</h2>

        <div className="auth-tabs">
            <button
            type="button"
            className={`auth-tab ${rol === 'consumidor' ? 'active' : ''}`}
            onClick={() => cambiarRol('consumidor')}
            >
            Soy consumidor
            </button>
            <button
            type="button"
            className={`auth-tab ${rol === 'productor' ? 'active' : ''}`}
            onClick={() => cambiarRol('productor')}
            >
            Soy productor
            </button>
        </div>

        <p className="auth-help">
            Ingresa para ver tus solicitudes de compra y contactar productores.
            (Productor: administra tus productos y solicitudes recibidas.)
        </p>

        <form onSubmit={enviar}>
            <div className="auth-field">
            <label htmlFor="correo">Correo electrónico</label>
            <div className="auth-input">
                <span>✉</span>
                <input
                id="correo"
                type="email"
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
                <span>🔒</span>
                <input
                id="contrasena"
                type="password"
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

            {error && <p className="auth-error">{error}</p>}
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
            <span className="auth-google-g">G</span>
            Continuar con Google
        </button>

        <p className="auth-footer">
            ¿No tienes cuenta?{' '}
            <Link
            to={rol === 'productor' ? '/registro-productor' : '/registro-consumidor'}
            >
            Crear Cuenta
            </Link>
        </p>
        </AuthLayout>
    )
}

export default Login