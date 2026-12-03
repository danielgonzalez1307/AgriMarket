import { Link } from 'react-router-dom'
import logoImg from '../assets/Categorias/logo.jpg'

function ProducerDashboard({ productos }) {
    const misProductos = productos.filter(
        producto => producto.finca === 'Finca La Esperanza'
    )

    return (
        <div className="producer-dashboard">
        <header className="producer-header">
            <div className="producer-logo">
            <img src={logoImg} alt="AgriMarket" />
            <strong>AgriMarket</strong>
            </div>

            <nav>
            <Link to="/">Inicio</Link>
            <Link to="/productos">Productos</Link>
            <span>Soy productor</span>
            </nav>

            <div className="producer-user">
            <button>Cerrar sesión</button>
            <span>♟</span>
            <strong>Daniel</strong>
            </div>
        </header>

        <div className="producer-content">
            <aside className="producer-sidebar">
            <button className="sidebar-option active">
                ▣ Mis productos
            </button>

            <button className="sidebar-option">
                ♟ Solicitudes recibidas
            </button>

            <button className="sidebar-option">
                ◈ Publicar producto
            </button>
            </aside>

            <main className="producer-main">
            <h2>
                <img src={logoImg} alt="" />
                Mis productos
            </h2>

            <div className="producer-table">
                <div className="producer-table-header">
                <span>Producto</span>
                <span>Precio</span>
                <span>Disponible</span>
                <span>Estado</span>
                </div>

                {misProductos.map(producto => (
                <div className="producer-table-row" key={producto.id}>
                    <div className="producer-product">
                    <img src={producto.imagen} alt={producto.nombre} />
                    <span>{producto.nombre}</span>
                    </div>

                    <strong>
                    $ {producto.precio} / {producto.unidad}
                    </strong>

                    <span>
                    {producto.disponibilidad} {producto.unidad}
                    </span>

                    <span className="product-status">Publicado</span>
                </div>
                ))}

                {misProductos.length === 0 && (
                <p>No tienes productos publicados todavía.</p>
                )}
            </div>
            </main>
        </div>
        </div>
    )
}

export default ProducerDashboard
