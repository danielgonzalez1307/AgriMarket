import logoImg from '../assets/Categorias/logo.jpg'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/authContext'

function Header({ carrito }) {
    const { usuario, cerrarSesion } = useAuth()
    const navigate = useNavigate()

    const rutaProductor =
        usuario?.rol === 'productor' ? '/productor' : '/registro-productor'

    const salir = () => {
        cerrarSesion()
        navigate('/')
    }

    return (
        <header className="header">
        <div className="logo">
            <img
            src={logoImg}
            alt="Logo AgriMarket"
            className="logo-icon"
            />
            <span>AgriMarket</span>
        </div>

        <nav>
            <Link to="/">Inicio</Link>
            <Link to="/productos">Productos</Link>
            <Link to={rutaProductor}>Soy productor</Link>
        </nav>

        <div className="header-actions">
            <span className="user-icon">♟</span>

            {usuario ? (
            <>
                <span className="header-user-name">{usuario.nombre}</span>
                <button className="login-button" onClick={salir}>
                Cerrar sesión
                </button>
            </>
            ) : (
            <button
                className="login-button"
                onClick={() => navigate('/login')}
            >
                Ingresar
            </button>
            )}

            {carrito !== undefined && (
            <button className="cart-button">
                🛒 {carrito}
            </button>
            )}
        </div>
        </header>
    )
}

export default Header