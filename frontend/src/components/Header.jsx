import { Link, NavLink, useNavigate } from 'react-router-dom'
import logoImg from '../assets/Categorias/logo.jpg'
import { useAuth } from '../context/authContext'

// El tercer enlace cambia según quién esté conectado
function enlaceSegunRol(usuario) {
    if (usuario?.rol === 'productor') return { to: '/productor', texto: 'Mi panel' }
    if (usuario?.rol === 'consumidor') return { to: '/mis-solicitudes', texto: 'Mis solicitudes' }
    return { to: '/registro-productor', texto: 'Soy productor' }
}

function Header() {
    const { usuario, cerrarSesion } = useAuth()
    const navigate = useNavigate()
    const enlaceRol = enlaceSegunRol(usuario)

    const salir = () => {
        cerrarSesion()
        navigate('/')
    }

    return (
        <header className="header">
            <Link to="/" className="logo">
                <img src={logoImg} alt="" className="logo-icon" />
                <span>AgriMarket</span>
            </Link>

            <nav aria-label="Principal">
                <NavLink to="/" end>Inicio</NavLink>
                <NavLink to="/productos">Productos</NavLink>
                <NavLink to={enlaceRol.to}>{enlaceRol.texto}</NavLink>
            </nav>

            <div className="header-actions">
                {usuario ? (
                    <>
                        <span className="header-user-name">
                            <span aria-hidden="true">👤 </span>
                            {usuario.nombre}
                        </span>
                        <button type="button" className="login-button" onClick={salir}>
                            Cerrar sesión
                        </button>
                    </>
                ) : (
                    <button
                        type="button"
                        className="login-button"
                        onClick={() => navigate('/login')}
                    >
                        Ingresar
                    </button>
                )}
            </div>
        </header>
    )
}

export default Header
