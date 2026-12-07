import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/authContext'
import { destinoTrasLogin } from '../utils/reglas'

function RegisterConsumer() {
    const { registrar } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const [formulario, setFormulario] = useState({
        nombre: '',
        telefono: '',
        direccion: '',
        correo: '',
        contrasena: ''
    })
    const [acepta, setAcepta] = useState(false)
    const [error, setError] = useState('')

    const actualizarCampo = (e) => {
        const { name, value } = e.target
        setFormulario(actual => ({ ...actual, [name]: value }))
    }

    const enviar = (e) => {
        e.preventDefault()

        const resultado = registrar({
            rol: 'consumidor',
            nombre: formulario.nombre.trim(),
            telefono: formulario.telefono.trim(),
            direccion: formulario.direccion.trim(),
            correo: formulario.correo,
            contrasena: formulario.contrasena
        })

        if (!resultado.ok) {
            setError(resultado.error)
            return
        }

        // Si venía de una página de consumidor (p. ej. una solicitud), vuelve a ella
        const destino = destinoTrasLogin(location.state, 'consumidor')
        navigate(destino.pathname, { replace: true, state: destino.state })
    }

    return (
        <AuthLayout
        titulo="Compra directo del campo"
        texto="Crea tu cuenta para pedirle productos frescos directamente a los productores de tu región, sin intermediarios."
        >
        <h2>
            <span aria-hidden="true">♟</span> Crear cuenta de consumidor
        </h2>

        <form onSubmit={enviar}>
            <div className="auth-row">
            <div className="auth-field">
                <label htmlFor="nombre">Nombre completo</label>
                <div className="auth-input">
                <span aria-hidden="true">♟</span>
                <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    placeholder="Tu nombre"
                    value={formulario.nombre}
                    onChange={actualizarCampo}
                    required
                />
                </div>
            </div>

            <div className="auth-field">
                <label htmlFor="telefono">Teléfono</label>
                <div className="auth-input">
                <span aria-hidden="true">✆</span>
                <input
                    id="telefono"
                    name="telefono"
                    type="tel"
                    placeholder="Número de contacto"
                    value={formulario.telefono}
                    onChange={actualizarCampo}
                    required
                />
                </div>
            </div>
            </div>

            <div className="auth-field">
            <label htmlFor="direccion">Dirección de entrega</label>
            <div className="auth-input">
                <span aria-hidden="true">⌖</span>
                <input
                id="direccion"
                name="direccion"
                type="text"
                placeholder="Ej: Calle 10 # 5-20, Sibaté"
                value={formulario.direccion}
                onChange={actualizarCampo}
                required
                />
            </div>
            </div>

            <div className="auth-row">
            <div className="auth-field">
                <label htmlFor="correo">Correo</label>
                <div className="auth-input">
                <span aria-hidden="true">✉</span>
                <input
                    id="correo"
                    name="correo"
                    type="email"
                    placeholder="correo@ejemplo.com"
                    value={formulario.correo}
                    onChange={actualizarCampo}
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
                    name="contrasena"
                    type="password"
                    minLength="6"
                    placeholder="Mínimo 6 caracteres"
                    value={formulario.contrasena}
                    onChange={actualizarCampo}
                    required
                />
                </div>
            </div>
            </div>

            <label className="auth-terms">
            <input
                type="checkbox"
                checked={acepta}
                onChange={e => setAcepta(e.target.checked)}
                required
            />
            <span>
                Acepto los{' '}
                <span className="auth-link">términos y condiciones</span>
            </span>
            </label>

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" className="auth-submit">
            Crear cuenta →
            </button>
        </form>

        <p className="auth-footer">
            ¿Ya tienes cuenta? <Link to="/login" state={location.state}>Ingresar</Link>
        </p>
        </AuthLayout>
    )
}

export default RegisterConsumer