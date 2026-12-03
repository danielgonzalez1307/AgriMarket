import { Routes, Route } from 'react-router-dom'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import ProducerDashboard from './pages/ProducerDashboard'
import RequestPurchase from './pages/RequestPurchase'
import ProducerBanner from './components/ProducerBanner'
import Hero from './components/Hero'
import ProductCard from './components/ProductCard'
import Header from './components/Header'
import Categories from './components/Categories'
import { useState } from 'react'
import './App.css'
import frutasImg from './assets/Categorias/frutas.jpg'
import verdurasImg from './assets/Categorias/verduras.jpg'
import lacteosImg from './assets/Categorias/Lacteos.jpg'
import granosImg from './assets/Categorias/Granos.jpg'
import hierbasImg from './assets/Categorias/Hierbas.jpg'

const categorias = [
  { nombre: 'Frutas', imagen: frutasImg },
  { nombre: 'Verduras', imagen: verdurasImg },
  { nombre: 'Lácteos', imagen: lacteosImg },
  { nombre: 'Granos', imagen: granosImg },
  { nombre: 'Hierbas', imagen: hierbasImg },
]


const productos = [
  {
    id: 1,
    nombre: 'Fresas frescas',
    categoria: 'Frutas',
    finca: 'Finca La Esperanza',
    ubicacion: 'Sibaté, Cundinamarca',
    precio: '8.000',
    unidad: 'kg',
    disponibilidad: 25,
    descripcion: 'Fresas frescas cultivadas en nuestra finca, seleccionadas cuidadosamente para garantizar su calidad.',
    imagen: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=700',
    imagenes: [
      'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=700',
      'https://images.unsplash.com/photo-1543528176-61b239494933?w=700',
      'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=700'
    ]
  },
  {
    id: 2,
    nombre: 'Lechuga',
    categoria: 'Verduras',
    finca: 'Finca La Esperanza',
    ubicacion: 'Sibaté, Cundinamarca',
    precio: '3.000',
    unidad: 'unidad',
    disponibilidad: 40,
    descripcion: 'Lechuga fresca cosechada en nuestra finca.',
    imagen: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700',
    imagenes: [
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700',
      'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=700'
    ]
  },
  {
    id: 3,
    nombre: 'Queso campesino',
    categoria: 'Lácteos',
    finca: 'Lácteos El Paraíso',
    ubicacion: 'Sibaté, Cundinamarca',
    precio: '12.000',
    unidad: 'kg',
    disponibilidad: 15,
    descripcion: 'Queso campesino elaborado artesanalmente.',
    imagen: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=700',
    imagenes: [
      'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=700'
    ]
  },
  {
    id: 4,
    nombre: 'Papa criolla',
    categoria: 'Verduras',
    finca: 'Finca La Esperanza',
    ubicacion: 'Sibaté, Cundinamarca',
    precio: '4.500',
    unidad: 'kg',
    disponibilidad: 50,
    descripcion: 'Papa criolla seleccionada, ideal para preparar tus comidas favoritas.',
    imagen: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=700',
    imagenes: [
      'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=700'
    ]
  },
  {
    id: 5,
    nombre: 'Zanahoria',
    categoria: 'Verduras',
    finca: 'Finca La Esperanza',
    ubicacion: 'Sibaté, Cundinamarca',
    precio: '2.500',
    unidad: 'kg',
    disponibilidad: 35,
    descripcion: 'Zanahorias frescas cultivadas en nuestra finca.',
    imagen: 'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=700',
    imagenes: [
      'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=700'
    ]
  },
  {
    id: 6,
    nombre: 'Tomate',
    categoria: 'Verduras',
    finca: 'Finca La Esperanza',
    ubicacion: 'Sibaté, Cundinamarca',
    precio: '3.500',
    unidad: 'kg',
    disponibilidad: 30,
    descripcion: 'Tomates frescos cosechados en nuestra finca.',
    imagen: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=700',
    imagenes: [
      'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=700'
    ]
  }
]


function Home() {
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
  const [solicitudes, setSolicitudes] = useState([])

  const crearSolicitud = (nuevaSolicitud) => {
    setSolicitudes(actuales => [...actuales, nuevaSolicitud])
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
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
          />
        }
      />
    </Routes>
  )
}

export default App
