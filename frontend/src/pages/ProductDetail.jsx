import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import ProductCard from '../components/ProductCard'
import AvisoPagina from '../components/AvisoPagina'
import { useAuth } from '../context/authContext'
import { ESTADO_PRODUCTO } from '../hooks/useMercado'
import { formatearPrecio, mismoId } from '../utils/formato'

// Mismo dueño: por id de productor si el producto lo tiene;
// los productos de ejemplo (sin productorId) se agrupan por finca
function mismoProductor(a, b) {
    if (a.productorId || b.productorId) {
        return a.productorId === b.productorId
    }
    return a.finca === b.finca
}

// React Router reutiliza el componente cuando solo cambia :id, así que
// la key fuerza un montaje nuevo y reinicia la foto activa y la cantidad
function ProductDetail(props) {
    const { id } = useParams()
    return <DetalleProducto key={id} id={id} {...props} />
}

function DetalleProducto({ id, productos, productosVisibles }) {
    const navigate = useNavigate()
    const { usuario } = useAuth()

    const producto = productos.find(p => mismoId(p.id, id))

    const [imagenActiva, setImagenActiva] = useState(0)
    const [cantidad, setCantidad] = useState(1)

    // Un producto pausado solo lo puede abrir su dueño
    const esDueno = Boolean(producto?.productorId) && producto.productorId === usuario?.id
    if (!producto || (producto.estado === ESTADO_PRODUCTO.PAUSADO && !esDueno)) {
        return (
            <AvisoPagina
                titulo="Producto no disponible"
                texto="Este producto no existe o el productor lo retiró por ahora."
            />
        )
    }

    const imagenes = producto.imagenes
    const agotado = producto.disponibilidad <= 0

    const otrosProductos = productosVisibles.filter(
        p => mismoProductor(p, producto) && p.id !== producto.id
    )

    return (
        <div className="app">
            <Header />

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

                        {imagenes.length > 1 && (
                            <div className="detail-thumbnails">
                                {imagenes.map((imagen, index) => (
                                    <button
                                        type="button"
                                        key={index}
                                        className={imagenActiva === index ? 'thumbnail active' : 'thumbnail'}
                                        aria-label={`Ver foto ${index + 1}`}
                                        aria-pressed={imagenActiva === index}
                                        onClick={() => setImagenActiva(index)}
                                    >
                                        <img src={imagen} alt="" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="detail-info">
                        <span className="detail-category">{producto.categoria}</span>

                        <h1>{producto.nombre}</h1>

                        <h2>
                            {formatearPrecio(producto.precio)} / {producto.unidad}
                        </h2>

                        <p>{producto.descripcion}</p>

                        <p>
                            <strong>Productor:</strong> {producto.finca}
                        </p>

                        <p>
                            <strong>Ubicación:</strong> {producto.ubicacion}
                        </p>

                        <p>
                            <strong>Disponibilidad:</strong>{' '}
                            {agotado
                                ? 'Agotado'
                                : `${producto.disponibilidad} ${producto.unidad}`}
                        </p>

                        {producto.estado === ESTADO_PRODUCTO.PAUSADO && (
                            <p className="detail-aviso">
                                Este producto está pausado: los compradores no lo ven.
                            </p>
                        )}

                        {esDueno ? (
                            <Link to="/productor" className="request-button">
                                Administrar en mi panel
                            </Link>
                        ) : (
                            <>
                                <div className="quantity-selector">
                                    <span id="etiqueta-cantidad">Cantidad:</span>

                                    <button
                                        type="button"
                                        aria-label="Quitar uno"
                                        onClick={() => setCantidad(c => Math.max(1, c - 1))}
                                        disabled={agotado || cantidad <= 1}
                                    >
                                        −
                                    </button>

                                    <strong aria-labelledby="etiqueta-cantidad">
                                        {agotado ? 0 : cantidad}
                                    </strong>

                                    <button
                                        type="button"
                                        aria-label="Agregar uno"
                                        onClick={() =>
                                            setCantidad(c => Math.min(producto.disponibilidad, c + 1))
                                        }
                                        disabled={agotado || cantidad >= producto.disponibilidad}
                                    >
                                        +
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    className="request-button"
                                    disabled={agotado}
                                    onClick={() =>
                                        navigate(`/solicitud/${producto.id}`, {
                                            state: { cantidad }
                                        })
                                    }
                                >
                                    {agotado ? 'Producto agotado' : 'Solicitar compra'}
                                </button>
                            </>
                        )}
                    </div>
                </div>

                <section className="related-products">
                    <h2>Otros productos de este productor</h2>

                    <div className="products-grid">
                        {otrosProductos.map(productoRelacionado => (
                            <ProductCard
                                key={productoRelacionado.id}
                                producto={productoRelacionado}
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
