import logoImg from '../assets/Categorias/logo.jpg'
import { Link } from 'react-router-dom'

function Header({ carrito }) {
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
            <a href="#inicio">Inicio</a>
            <Link to="/productos">Productos</Link>
            <Link to="/productor">Soy productor</Link>
        </nav>

        <div className="header-actions">
            <span className="user-icon">♟</span>
            <button className="login-button">Ingresar</button>
            <button className="cart-button">
            🛒 {carrito}
            </button>
        </div>
        </header>
    )
}

export default Header
