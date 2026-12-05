import { useState } from 'react'
import Header from '../components/Header'
import Hero from '../components/Hero'
import Categories from '../components/Categories'
import ProductCard from '../components/ProductCard'
import ProducerBanner from '../components/ProducerBanner'
import { categorias } from '../data/Categorias'

function Home({ productos }) {
    const [busqueda, setBusqueda] = useState('')
    const [categoriaActiva, setCategoriaActiva] = useState('Todas')

    const productosFiltrados = productos.filter((producto) => {
        const coincideNombre = producto.nombre
            .toLowerCase()
            .includes(busqueda.toLowerCase())

        const coincideCategoria =
            categoriaActiva === 'Todas' || producto.categoria === categoriaActiva

        return coincideNombre && coincideCategoria
    })

    return (
        <div className="app">
            <Header />

            <main>
                <Hero busqueda={busqueda} setBusqueda={setBusqueda} />

                <Categories
                    categorias={categorias}
                    categoriaActiva={categoriaActiva}
                    setCategoriaActiva={setCategoriaActiva}
                />

                <section className="featured" id="productos">
                    <h2>Productos destacados</h2>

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
