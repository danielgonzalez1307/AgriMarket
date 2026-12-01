
import { useState } from 'react'
import Header from '../components/Header'
import ProductCard from '../components/ProductCard'

function Products({ productos }) {
  // Estados de los filtros
    const [busqueda, setBusqueda] = useState('')
    const [categoria, setCategoria] = useState('Todas')
    const [ubicacion, setUbicacion] = useState('Todas')
    const [precioMaximo, setPrecioMaximo] = useState(20000)

    // Obtener ubicaciones disponibles
    const ubicaciones = [...new Set(productos.map(p => p.ubicacion))]

    // Filtrar productos
    const productosFiltrados = productos.filter(producto => {
        const coincideNombre = producto.nombre
        .toLowerCase()
        .includes(busqueda.toLowerCase())

        const coincideCategoria =
        categoria === 'Todas' || producto.categoria === categoria

        const coincideUbicacion =
        ubicacion === 'Todas' || producto.ubicacion === ubicacion

        const precioNumerico = Number(
        producto.precio.replace(/\./g, '')
        )

        const coincidePrecio = precioNumerico <= precioMaximo

        return (
        coincideNombre &&
        coincideCategoria &&
        coincideUbicacion &&
        coincidePrecio
        )
    })

    return (
        <div className="app">
        <Header carrito={0} />

        <main className="catalog-page">
            <div className="catalog-search">
            <input
                type="text"
                placeholder="¿Qué producto buscas?"
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
            />
            <button>Buscar</button>
            </div>

            <div className="catalog-layout">
            <aside className="filters">
                <h2>Filtros</h2>

                <div className="filter-group">
                <h3>Categoría</h3>
                <select
                    value={categoria}
                    onChange={e => setCategoria(e.target.value)}
                >
                    <option value="Todas">Todas</option>
                    <option value="Frutas">Frutas</option>
                    <option value="Verduras">Verduras</option>
                    <option value="Lácteos">Lácteos</option>
                    <option value="Granos">Granos</option>
                    <option value="Hierbas">Hierbas</option>
                </select>
                </div>

                <div className="filter-group">
                <h3>Ubicación</h3>
                <select
                    value={ubicacion}
                    onChange={e => setUbicacion(e.target.value)}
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
                <h3>Precio máximo</h3>

                <input
                    type="range"
                    min="0"
                    max="20000"
                    step="500"
                    value={precioMaximo}
                    onChange={e => setPrecioMaximo(Number(e.target.value))}
                />

                <div className="price-value">
                    <span>$ 0</span>
                    <strong>
                    $ {precioMaximo.toLocaleString('es-CO')}
                    </strong>
                </div>
                </div>

                <button
                className="clear-filters"
                onClick={() => {
                    setBusqueda('')
                    setCategoria('Todas')
                    setUbicacion('Todas')
                    setPrecioMaximo(20000)
                }}
                >
                Limpiar filtros
                </button>
            </aside>

            <section className="catalog-results">
                <h2>
                Resultados: {categoria === 'Todas' ? 'Todos' : categoria}
                </h2>

                <div className="products-grid">
                {productosFiltrados.map(producto => (
                    <ProductCard
                    key={producto.id}
                    producto={producto}
                    agregarAlCarrito={() => {}}
                    />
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
