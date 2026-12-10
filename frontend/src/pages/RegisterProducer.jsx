import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/authContext'
import { categorias } from '../data/Categorias'

function RegisterProducer() {
    const { registrar } = useAuth()
    const navigate = useNavigate()

    const [formulario, setFormulario] = useState({
        nombre: '',
        finca: '',
        ubicacion: '',
        telefono: '',
        correo: '',
        contrasena: ''
    })
    const [cultiva, setCultiva] = useState([])
    const [acepta, setAcepta] = useState(false)
    const [error, setError] = useState('')

    const actualizarCampo = (e) => {
        const { name, value } = e.target
        setFormulario(actual => ({ ...actual, [name]: value }))
    }

    const alternarCategoria = (nombre) => {
        setCultiva(actuales =>
        actuales.includes(nombre)
            ? actuales.filter(c => c !== nombre)
            : [...actuales, nombre]
        )
    }

    const enviar = (e) => {
        e.preventDefault()

        const resultado = registrar({
            rol: 'productor',
            nombre: formulario.nombre.trim(),
            finca: formulario.finca.trim(),
            ubicacion: formulario.ubicacion.trim(),
            telefono: formulario.telefono.trim(),
            correo: formulario.correo,
            contrasena: formulario.contrasena,
            cultiva
        })

        if (!resultado.ok) {
            setError(resultado.error)
            return
        }

        navigate('/productor')
    }

    return (
        <AuthLayout
        titulo="Vende tus productos directamente"
        texto="Aquí podrás vender tus productos de forma sencilla y segura, tú te encargas del producto y AgriMarket de conectarte con los clientes."
        >
        <h2>
            <span aria-hidden="true">♟</span> Crear cuenta de productor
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
                <label htmlFor="finca">Nombre de la finca</label>
                <div className="auth-input">
                <span aria-hidden="true">⌂</span>
                <input
                    id="finca"
                    name="finca"
                    type="text"
                    placeholder="Nombre de la finca"
                    value={formulario.finca}
                    onChange={actualizarCampo}
                    required
                />
                </div>
            </div>
            </div>

            <div className="auth-row">
            <div className="auth-field">
                <label htmlFor="ubicacion">Ubicación (Municipio / vereda)</label>
                <div className="auth-input">
                <span aria-hidden="true">⌖</span>
                <input
                    id="ubicacion"
                    name="ubicacion"
                    type="text"
                    placeholder="Ej: Sibaté, La Esperanza"
                    value={formulario.ubicacion}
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

            <h3 className="auth-subtitle">¿Qué productos cultivas?</h3>

            <div className="auth-checks">
            {categorias.map(categoria => (
                <label key={categoria.nombre}>
                <input
                    type="checkbox"
                    checked={cultiva.includes(categoria.nombre)}
                    onChange={() => alternarCategoria(categoria.nombre)}
                />
                {categoria.nombre}
                </label>
            ))}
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
            ¿Ya tienes cuenta? <Link to="/login">Ingresar</Link>
        </p>
        </AuthLayout>
    )
}

export default RegisterProducer