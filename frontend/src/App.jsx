import { Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import './App.css'

import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import ProducerDashboard from './pages/ProducerDashboard'
import RequestPurchase from './pages/RequestPurchase'
import RegisterProducer from './pages/RegisterProducer'
import RegisterConsumer from './pages/RegisterConsumer'
import Login from './pages/Login'

import ProducerBanner from './components/ProducerBanner'
import Hero from './components/Hero'
import ProductCard from './components/ProductCard'
import Header from './components/Header'
import Categories from './components/Categories'

import { productos as productosBase } from './data/Productos'
import { categorias } from './data/Categorias'

function Home({ productos }) {
  const [busqueda, setBusqueda] = useState('')
  const [categoriaActiva, setCategoriaActiva] = useState('Todas')
  const [carrito, setCarrito] = useState(0)

  const productosFiltrados = productos.filter((producto) => {
    const coincideNombre = producto.nombre
      .toLowerCase()
      .includes(busqueda.toLowerCase())

    const coincideCategoria =
      categoriaActiva === 'Todas' ||
      producto.categoria === categoriaActiva

    return coincideNombre && coincideCategoria
  })

  return (
    <div className="app">
      <Header carrito={carrito} />

      <main>
        <Hero
          busqueda={busqueda}
          setBusqueda={setBusqueda}
        />

        <Categories
          categorias={categorias}
          categoriaActiva={categoriaActiva}
          setCategoriaActiva={setCategoriaActiva}
        />

        <section className="featured" id="productos">
          <h2>Productos destacados</h2>

          <div className="products-grid">
            {productosFiltrados.map((producto) => (
              <ProductCard
                key={producto.id}
                producto={producto}
                agregarAlCarrito={() => setCarrito(carrito + 1)}
              />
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

function App() {
  const [solicitudes, setSolicitudes] = useState(() => {
    const guardadas = localStorage.getItem('solicitudes')
    return guardadas ? JSON.parse(guardadas) : []
  })

  const [productosPublicados, setProductosPublicados] = useState(() => {
    const guardados = localStorage.getItem('productosPublicados')
    return guardados ? JSON.parse(guardados) : []
  })

  useEffect(() => {
    localStorage.setItem('solicitudes', JSON.stringify(solicitudes))
  }, [solicitudes])

  useEffect(() => {
    localStorage.setItem(
      'productosPublicados',
      JSON.stringify(productosPublicados)
    )
  }, [productosPublicados])

  // Productos de ejemplo + los que publica el productor
  const productos = [...productosBase, ...productosPublicados]

  const crearSolicitud = (nuevaSolicitud) => {
    setSolicitudes(actuales => [...actuales, nuevaSolicitud])
  }

  const cambiarEstadoSolicitud = (id, nuevoEstado) => {
    setSolicitudes(actuales =>
      actuales.map(solicitud =>
        solicitud.id === id
          ? { ...solicitud, estado: nuevoEstado }
          : solicitud
      )
    )
  }

  const publicarProducto = (nuevoProducto) => {
    setProductosPublicados(actuales => [...actuales, nuevoProducto])
  }

  return (
    <Routes>
      <Route path="/" element={<Home productos={productos} />} />
      <Route path="/productos" element={<Products productos={productos} />} />
      <Route
        path="/producto/:id"
        element={<ProductDetail productos={productos} />}
      />
      <Route
        path="/solicitud/:id"
        element={
          <RequestPurchase
            productos={productos}
            onCrearSolicitud={crearSolicitud}
          />
        }
      />
      <Route
        path="/productor"
        element={
          <ProducerDashboard
            productos={productos}
            solicitudes={solicitudes}
            onCambiarEstado={cambiarEstadoSolicitud}
            onPublicarProducto={publicarProducto}
          />
        }
      />
      <Route path="/registro-productor" element={<RegisterProducer />} />
      <Route path="/registro-consumidor" element={<RegisterConsumer />} />
      <Route path="/login" element={<Login />} />
    </Routes>
  )
}

export default App