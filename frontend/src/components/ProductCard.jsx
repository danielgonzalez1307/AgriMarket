import { Link } from 'react-router-dom'
import { formatearPrecio } from '../utils/formato'

function ProductCard({ producto }) {
    const agotado = producto.disponibilidad <= 0

    return (
        <article className="product-card">
            <Link
                to={`/producto/${producto.id}`}
                className="product-card-imagen"
                tabIndex={-1}
                aria-hidden="true"
            >
                <img src={producto.imagen} alt="" />
            </Link>

            <div className="product-info">
                <Link to={`/producto/${producto.id}`} className="product-title-link">
                    <h3>{producto.nombre}</h3>
                </Link>

                <p><span aria-hidden="true">🏡 </span>{producto.finca}</p>
                <p><span aria-hidden="true">📍 </span>{producto.ubicacion}</p>

                <div className="product-footer">
                    <strong>
                        {formatearPrecio(producto.precio)} / {producto.unidad}
                    </strong>

                    <span className={`product-stock ${agotado ? 'agotado' : ''}`}>
                        {agotado
                            ? 'Agotado'
                            : `${producto.disponibilidad} ${producto.unidad} disp.`}
                    </span>
                </div>
            </div>
        </article>
    )
}

export default ProductCard
