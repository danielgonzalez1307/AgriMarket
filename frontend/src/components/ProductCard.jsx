
import { Link } from 'react-router-dom'

function ProductCard({ producto, agregarAlCarrito }) {
    return (
        <article className="product-card">
        <Link to={`/producto/${producto.id}`}>
            <img src={producto.imagen} alt={producto.nombre} />
        </Link>

        <div className="product-info">
            <Link
            to={`/producto/${producto.id}`}
            className="product-title-link"
            >
            <h3>{producto.nombre}</h3>
            </Link>

            <p>♟ {producto.finca}</p>
            <p>⌖ {producto.ubicacion}</p>

            <div className="product-footer">
            <strong>
                $ {producto.precio} / {producto.unidad}
            </strong>

            <button
                onClick={() => agregarAlCarrito()}
                aria-label={`Agregar ${producto.nombre} al carrito`}
            >
                🛒
            </button>
            </div>
        </div>
        </article>
    )
}

export default ProductCard
