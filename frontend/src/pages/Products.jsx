import Header from '../components/Header'
import ProductCard from '../components/ProductCard'
import { categorias } from '../data/Categorias'
import { useParametrosUrl } from '../hooks/useParametrosUrl'
import { formatearPrecio, normalizar } from '../utils/formato'

const PASO_PRECIO = 500

function Products({ productos }) {
    // El tope del filtro de precio sale del producto más caro, redondeado
    // hacia arriba al siguiente paso, para que ningún producto quede oculto
    const precioTope = Math.max(
        PASO_PRECIO,
        Math.ceil(Math.max(0, ...productos.map(p => p.precio)) / PASO_PRECIO) * PASO_PRECIO
    )

    // Filtros en la URL (/productos?q=papa&categoria=Verduras&precio=5000):
    // pulsar "Productos" en el menú vuelve a /productos y los limpia
    const { obtener, fijar, limpiar } = useParametrosUrl()
    const busqueda = obtener('q')
    const categoria = obtener('categoria', 'Todas')
    const ubicacion = obtener('ubicacion', 'Todas')
    // Sin "precio" en la URL = sin límite (el usuario no ha movido el slider)
    // (ojo: "0" es un límite válido, por eso no se usa `|| null`)
    const precioUrl = obtener('precio')
    const precioElegido = precioUrl === '' || Number.isNaN(Number(precioUrl)) ? null : Number(precioUrl)
    const precioMaximo = Math.min(precioElegido ?? precioTope, precioTope)

    const ubicaciones = [...new Set(productos.map(p => p.ubicacion))]

    const productosFiltrados = productos.filter(producto => {
        const coincideNombre = normalizar(producto.nombre).includes(normalizar(busqueda))

        const coincideCategoria =
            categoria === 'Todas' || producto.categoria === categoria

        const coincideUbicacion =
            ubicacion === 'Todas' || producto.ubicacion === ubicacion

        const coincidePrecio = producto.precio <= precioMaximo

        return coincideNombre && coincideCategoria && coincideUbicacion && coincidePrecio
    })

    return (
        <div className="app">
            <Header />

            <main className="catalog-page">
                <div className="catalog-search">
                    <input
                        type="search"
                        aria-label="Buscar productos"
                        placeholder="¿Qué producto buscas?"
                        value={busqueda}
                        onChange={e => fijar('q', e.target.value)}
                    />
                </div>

                <div className="catalog-layout">
                    <aside className="filters">
                        <h2>Filtros</h2>

                        <div className="filter-group">
                            <h3><label htmlFor="filtro-categoria">Categoría</label></h3>
                            <select
                                id="filtro-categoria"
                                value={categoria}
                                onChange={e => fijar('categoria', e.target.value, 'Todas')}
                            >
                                <option value="Todas">Todas</option>
                                {categorias.map(c => (
                                    <option key={c.nombre} value={c.nombre}>
                                        {c.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="filter-group">
                            <h3><label htmlFor="filtro-ubicacion">Ubicación</label></h3>
                            <select
                                id="filtro-ubicacion"
                                value={ubicacion}
                                onChange={e => fijar('ubicacion', e.target.value, 'Todas')}
                            >
                                <option value="Todas">Todas</option>
                                {ubicaciones.map(lugar => (
                                    <option key={lugar} value={lugar}>
                                        {lugar}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="filter-group">
                            <h3><label htmlFor="filtro-precio">Precio máximo</label></h3>

                            <input
                                id="filtro-precio"
                                type="range"
                                min="0"
                                max={precioTope}
                                step={PASO_PRECIO}
                                value={precioMaximo}
                                onChange={e => {
                                    // en el tope = sin límite: se quita de la URL
                                    const valor = Number(e.target.value)
                                    fijar('precio', valor >= precioTope ? '' : String(valor))
                                }}
                            />

                            <div className="price-value">
                                <span>{formatearPrecio(0)}</span>
                                <strong>{formatearPrecio(precioMaximo)}</strong>
                            </div>
                        </div>

                        <button type="button" className="clear-filters" onClick={limpiar}>
                            Limpiar filtros
                        </button>
                    </aside>

                    <section className="catalog-results">
                        <h2>
                            Resultados: {categoria === 'Todas' ? 'Todos' : categoria}
                        </h2>

                        <div className="products-grid">
                            {productosFiltrados.map(producto => (
                                <ProductCard key={producto.id} producto={producto} />
                            ))}
                        </div>

                        {productosFiltrados.length === 0 && (
                            <p className="empty-message">
                                No encontramos productos con esos filtros.
                            </p>
                        )}
                    </section>
                </div>
            </main>
        </div>
    )
}

export default Products
