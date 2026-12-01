function ProductCard({ producto, agregarAlCarrito }) {
    return (
        <article className="product-card">
        <img src={producto.imagen} alt={producto.nombre} />

        <div className="product-info">
            <h3>{producto.nombre}</h3>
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
