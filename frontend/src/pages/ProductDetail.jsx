
import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import ProductCard from '../components/ProductCard'

function ProductDetail({ productos }) {
    const { id } = useParams()
    const navigate = useNavigate()

    const producto = productos.find(
        p => p.id === Number(id)
    )

    const [imagenActiva, setImagenActiva] = useState(0)
    const [cantidad, setCantidad] = useState(1)

    if (!producto) {
        return (
            <div className="app">
                <Header carrito={0} />
                <main className="detail-not-found">
                <h2>Producto no encontrado</h2>
                <Link to="/productos">Volver al catálogo</Link>
                </main>
            </div>
        )
    }

    const imagenes = producto.imagenes || [producto.imagen]

    const otrosProductos = productos.filter(
        p => p.finca === producto.finca && p.id !== producto.id
    )

    return (
        <div className="app">
        <Header carrito={0} />

        <main className="product-detail">
            <Link to="/productos" className="back-link">
            ← Volver al catálogo
            </Link>

            <div className="detail-container">
            <div className="detail-gallery">
                <img
                src={imagenes[imagenActiva]}
                alt={producto.nombre}
                className="detail-image"
                />

                <div className="detail-thumbnails">
                {imagenes.map((imagen, index) => (
                    <button
                    key={index}
                    className={imagenActiva === index ? 'thumbnail active' : 'thumbnail'}
                    onClick={() => setImagenActiva(index)}
                    >
                    <img src={imagen} alt={`${producto.nombre} ${index + 1}`} />
                    </button>
                ))}
                </div>
            </div>

            <div className="detail-info">
                <span className="detail-category">
                {producto.categoria}
                </span>

                <h1>{producto.nombre}</h1>

                <h2>
                $ {producto.precio} / {producto.unidad}
                </h2>

                <p>{producto.descripcion}</p>

                <p>
                <strong>Productor:</strong> {producto.finca}
                </p>

                <p>
                <strong>Ubicación:</strong> {producto.ubicacion}
                </p>

                <p>
                <strong>Disponibilidad:</strong> {producto.disponibilidad} {producto.unidad}
                </p>

                <div className="quantity-selector">
                <span>Cantidad:</span>

                <button
                    onClick={() => setCantidad(Math.max(1, cantidad - 1))}
                >
                    −
                </button>

                <strong>{cantidad}</strong>

                <button
                    onClick={() => setCantidad(
                    Math.min(producto.disponibilidad, cantidad + 1)
                    )}
                    disabled={cantidad >= producto.disponibilidad}
                >
                    +
                </button>
                </div>

                <button
                    className="request-button"
                    onClick={() => navigate(`/solicitud/${producto.id}`, {
                        state: { cantidad }
                    })}
                >
                    Solicitar compra
                </button>
            </div>
                    </div>

        <section className="related-products">
            <h2>Otros productos de este productor</h2>

            <div className="products-grid">
                {otrosProductos.map(productoRelacionado => (
                <ProductCard
                    key={productoRelacionado.id}
                    producto={productoRelacionado}
                    agregarAlCarrito={() => {}}
                />
                ))}
            </div>

            {otrosProductos.length === 0 && (
                <p>Este productor aún no tiene otros productos publicados.</p>
            )}
            </section>
        </main>
        </div>
    )
}

export default ProductDetail
