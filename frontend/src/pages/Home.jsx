import Header from '../components/Header'
import Hero from '../components/Hero'
import Categories from '../components/Categories'
import ProductCard from '../components/ProductCard'
import ProducerBanner from '../components/ProducerBanner'
import { categorias } from '../data/Categorias'
import { useParametrosUrl } from '../hooks/useParametrosUrl'
import { normalizar } from '../utils/formato'

function Home({ productos }) {
    // Búsqueda y categoría viven en la URL (/?q=fresa&categoria=Frutas):
    // al pulsar "Inicio" o el logo se vuelve a "/" y se muestran todos
    const { obtener, fijar, limpiar, hayFiltros } = useParametrosUrl()
    const busqueda = obtener('q')
    const categoriaActiva = obtener('categoria', 'Todas')

    const productosFiltrados = productos.filter((producto) => {
        const coincideNombre = normalizar(producto.nombre).includes(normalizar(busqueda))

        const coincideCategoria =
            categoriaActiva === 'Todas' || producto.categoria === categoriaActiva

        return coincideNombre && coincideCategoria
    })

    // "Resultados para «fresa» en Frutas"
    const descripcionFiltro = [
        busqueda && `«${busqueda}»`,
        categoriaActiva !== 'Todas' && `en ${categoriaActiva}`
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <div className="app">
            <Header />

            <main>
                <Hero busqueda={busqueda} setBusqueda={valor => fijar('q', valor)} />

                <Categories
                    categorias={categorias}
                    categoriaActiva={categoriaActiva}
                    setCategoriaActiva={valor => fijar('categoria', valor, 'Todas')}
                />

                <section className="featured" id="productos">
                    {hayFiltros ? (
                        <div className="resultados-barra">
                            <h2>
                                {productosFiltrados.length}{' '}
                                {productosFiltrados.length === 1 ? 'resultado' : 'resultados'}{' '}
                                para {descripcionFiltro}
                            </h2>
                            <button type="button" className="ver-todos" onClick={limpiar}>
                                ✕ Ver todos los productos
                            </button>
                        </div>
                    ) : (
                        <h2>Productos destacados</h2>
                    )}

                    <div className="products-grid">
                        {productosFiltrados.map((producto) => (
                            <ProductCard key={producto.id} producto={producto} />
                        ))}
                    </div>

                    {productosFiltrados.length === 0 && (
                        <p className="empty-message">
                            No encontramos productos con esa búsqueda.
                        </p>
                    )}
                </section>

                <ProducerBanner />
            </main>
        </div>
    )
}

export default Home
