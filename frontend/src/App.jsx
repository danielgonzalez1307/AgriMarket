import { Routes, Route } from 'react-router-dom'
import './App.css'

import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import ProducerDashboard from './pages/ProducerDashboard'
import RequestPurchase from './pages/RequestPurchase'
import MyRequests from './pages/MyRequests'
import RegisterProducer from './pages/RegisterProducer'
import RegisterConsumer from './pages/RegisterConsumer'
import Login from './pages/Login'

import AvisoPagina from './components/AvisoPagina'
import NotificacionesSolicitudes from './components/NotificacionesSolicitudes'
import RutaProtegida from './components/RutaProtegida'
import { useMercado } from './hooks/useMercado'

function App() {
    const mercado = useMercado()

    return (
        <>
            {!mercado.almacenamientoOk && (
                <p className="aviso-almacenamiento" role="alert">
                    El navegador se quedó sin espacio y los últimos cambios no se
                    guardaron. Prueba con fotos más livianas o elimina productos
                    que ya no uses.
                </p>
            )}

            <NotificacionesSolicitudes
                solicitudes={mercado.solicitudes}
                onDescartar={mercado.marcarSolicitudesVistas}
            />

            <Routes>
                <Route
                    path="/"
                    element={<Home productos={mercado.productosVisibles} />}
                />
                <Route
                    path="/productos"
                    element={<Products productos={mercado.productosVisibles} />}
                />
                <Route
                    path="/producto/:id"
                    element={
                        <ProductDetail
                            productos={mercado.productos}
                            productosVisibles={mercado.productosVisibles}
                        />
                    }
                />
                <Route
                    path="/solicitud/:id"
                    element={
                        <RutaProtegida rol="consumidor">
                            <RequestPurchase
                                buscarProducto={mercado.buscarProducto}
                                onCrearSolicitud={mercado.crearSolicitud}
                            />
                        </RutaProtegida>
                    }
                />
                <Route
                    path="/mis-solicitudes"
                    element={
                        <RutaProtegida rol="consumidor">
                            <MyRequests
                                solicitudes={mercado.solicitudes}
                                buscarProducto={mercado.buscarProducto}
                                onMarcarVistas={mercado.marcarSolicitudesVistas}
                                onCancelar={mercado.cancelarSolicitud}
                            />
                        </RutaProtegida>
                    }
                />
                <Route
                    path="/productor"
                    element={
                        <RutaProtegida rol="productor">
                            <ProducerDashboard mercado={mercado} />
                        </RutaProtegida>
                    }
                />
                <Route path="/registro-productor" element={<RegisterProducer />} />
                <Route path="/registro-consumidor" element={<RegisterConsumer />} />
                <Route path="/login" element={<Login />} />
                <Route
                    path="*"
                    element={
                        <AvisoPagina
                            titulo="Página no encontrada"
                            texto="La dirección que buscas no existe o fue movida."
                            enlace="/"
                            textoEnlace="Ir al inicio"
                        />
                    }
                />
            </Routes>
        </>
    )
}

export default App
