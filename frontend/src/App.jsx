
import { useState } from 'react'
import './App.css'

const categorias = [
  { nombre: 'Frutas', emoji: '🍓' },
  { nombre: 'Verduras', emoji: '🥬' },
  { nombre: 'Lácteos', emoji: '🥛' },
  { nombre: 'Granos', emoji: '🌾' },
  { nombre: 'Hierbas', emoji: '🌿' },
]

const productos = [
  {
    id: 1,
    nombre: 'Fresas',
    categoria: 'Frutas',
    finca: 'Finca La Esperanza',
    ubicacion: 'Sibaté, Cundinamarca',
    precio: '8.000',
    unidad: 'kg',
    imagen: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500',
  },
  {
    id: 2,
    nombre: 'Lechuga',
    categoria: 'Verduras',
    finca: 'Huerta San José',
    ubicacion: 'Sibaté, Cundinamarca',
    precio: '3.000',
    unidad: 'unidad',
    imagen: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500',
  },
  {
    id: 3,
    nombre: 'Queso campesino',
    categoria: 'Lácteos',
    finca: 'Lácteos El Paraíso',
    ubicacion: 'Sibaté, Cundinamarca',
    precio: '12.000',
    unidad: 'kg',
    imagen: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=500',
  },
  {
    id: 4,
    nombre: 'Papa criolla',
    categoria: 'Verduras',
    finca: 'Finca El Mirador',
    ubicacion: 'Sibaté, Cundinamarca',
    precio: '4.500',
    unidad: 'kg',
    imagen: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500',
  },
]

function App() {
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
      <header className="header">
        <div className="logo">
          <span className="logo-icon">🌱</span>
          <span>AgriMarket</span>
        </div>

        <nav>
          <a href="#inicio">Inicio</a>
          <a href="#productos">Productos</a>
          <a href="#productor">Soy productor</a>
        </nav>

        <div className="header-actions">
          <span className="user-icon">♟</span>
          <button className="login-button">Ingresar</button>
          <button className="cart-button">
            🛒 {carrito}
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="inicio">
          <h1>Productos frescos directo del productor</h1>
          <h2>Apoya el campo, consume local</h2>

          <div className="search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="¿Qué producto buscas?"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <button>Buscar</button>
          </div>
        </section>

        <section className="categories">
          {categorias.map((categoria) => (
            <button
              key={categoria.nombre}
              className={`category ${
                categoriaActiva === categoria.nombre ? 'active' : ''
              }`}
              onClick={() =>
                setCategoriaActiva(
                  categoriaActiva === categoria.nombre
                    ? 'Todas'
                    : categoria.nombre
                )
              }
            >
              <span>{categoria.emoji}</span>
              <strong>{categoria.nombre}</strong>
            </button>
          ))}
        </section>

        <section className="featured" id="productos">
          <h2>Productos destacados</h2>

          <div className="products-grid">
            {productosFiltrados.map((producto) => (
              <article className="product-card" key={producto.id}>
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
                      onClick={() => setCarrito(carrito + 1)}
                      aria-label={`Agregar ${producto.nombre} al carrito`}
                    >
                      🛒
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {productosFiltrados.length === 0 && (
            <p className="empty-message">
              No encontramos productos con esa búsqueda.
            </p>
          )}
        </section>

        <section className="producer-banner" id="productor">
          <span>🌱</span>
          <strong>
            ¿Eres productor? Publica tus productos sin intermediarios.
          </strong>
          <button>Registrarme como productor →</button>
        </section>
      </main>
    </div>
  )
}

export default App
