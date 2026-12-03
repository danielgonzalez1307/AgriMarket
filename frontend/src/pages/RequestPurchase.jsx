import { useState } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import Header from '../components/Header'
import { useAuth } from '../context/authContext'

function RequestPurchase({ productos, onCrearSolicitud }) {
    const { id } = useParams()
    const location = useLocation()
    const { usuario } = useAuth()

    const producto = productos.find(p => p.id === Number(id))
    const cantidadInicial = location.state?.cantidad || 1

    // Si hay sesión iniciada, el formulario arranca con los datos de la cuenta
    const [formulario, setFormulario] = useState({
        nombre: usuario?.nombre || '',
        telefono: usuario?.telefono || '',
        correo: usuario?.correo || '',
        cantidad: cantidadInicial,
        direccion: usuario?.direccion || '',
        mensaje: ''
    })

    const [enviada, setEnviada] = useState(false)

    if (!producto) {
        return (
        <div className="app">
            <Header carrito={0} />
            <main className="detail-not-found">
            <h2>Producto no encontrado</h2>
            <Link to="/productos">Volver al catálogo</Link>
            </main>
        </div>
        )
    }

    const precio = Number(producto.precio.replace(/\./g, ''))
    const total = precio * Number(formulario.cantidad)

    const actualizarCampo = (e) => {
        const { name, value } = e.target

        setFormulario({
        ...formulario,
        [name]: value
        })
    }

    const enviarSolicitud = (e) => {
        e.preventDefault()

        if (Number(formulario.cantidad) > producto.disponibilidad) {
            alert('La cantidad supera la disponibilidad del producto.')
            return
        }

        const nuevaSolicitud = {
            id: Date.now(),
            productoId: producto.id,
            productoNombre: producto.nombre,
            finca: producto.finca,
            consumidorId: usuario?.id ?? null,
            nombre: formulario.nombre,
            telefono: formulario.telefono,
            correo: formulario.correo,
            cantidad: Number(formulario.cantidad),
            unidad: producto.unidad,
            direccion: formulario.direccion,
            mensaje: formulario.mensaje,
            total: precio * Number(formulario.cantidad),
            estado: 'Pendiente'
        }

        onCrearSolicitud(nuevaSolicitud)
        setEnviada(true)
    }

    if (enviada) {
        return (
        <div className="app">
            <Header carrito={0} />
            <main className="request-success">
            <h1>¡Solicitud enviada!</h1>
            <p>
                Tu solicitud para {producto.nombre} ha sido registrada.
                El productor podrá contactarte para coordinar la entrega.
            </p>
            <Link to="/productos">Volver al catálogo</Link>
            </main>
        </div>
        )
    }

    return (
        <div className="app">
        <Header carrito={0} />

        <main className="request-page">
            <Link to={`/producto/${producto.id}`} className="back-link">
            ← Volver al producto
            </Link>

            <div className="request-layout">
            <section className="request-form-card">
                <div className="request-heading">
                <span className="request-logo">🌱</span>
                <div>
                    <h1>Solicitud de compra</h1>
                    <p>
                    Tu solicitud llega directamente al productor, quien te
                    contactará para coordinar la entrega.
                    </p>
                </div>
                </div>

                {!usuario && (
                <p className="request-login-hint">
                    ¿Ya tienes cuenta? <Link to="/login">Ingresa</Link> y
                    tus datos se llenan solos.
                </p>
                )}

                <form onSubmit={enviarSolicitud}>
                <div className="form-field">
                    <label htmlFor="nombre">Nombre completo</label>
                    <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    placeholder="Tu nombre"
                    value={formulario.nombre}
                    onChange={actualizarCampo}
                    required
                    />
                </div>

                <div className="form-row">
                    <div className="form-field">
                    <label htmlFor="telefono">Teléfono</label>
                    <input
                        id="telefono"
                        name="telefono"
                        type="tel"
                        placeholder="Número de contacto"
                        value={formulario.telefono}
                        onChange={actualizarCampo}
                        required
                    />
                    </div>

                    <div className="form-field">
                    <label htmlFor="correo">Correo</label>
                    <input
                        id="correo"
                        name="correo"
                        type="email"
                        placeholder="correo@ejemplo.com"
                        value={formulario.correo}
                        onChange={actualizarCampo}
                        required
                    />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-field">
                    <label htmlFor="cantidad">Cantidad ({producto.unidad})</label>
                    <input
                        id="cantidad"
                        name="cantidad"
                        type="number"
                        min="1"
                        max={producto.disponibilidad}
                        value={formulario.cantidad}
                        onChange={e => {
                            const valor = e.target.value
                            if (valor === '') {
                                actualizarCampo(e)
                                return
                            }

                            const numero = Number(valor)
                            if (numero >= 1 && numero <= producto.disponibilidad) {
                                actualizarCampo(e)
                            }
                        }}
                        required
                    />
                    </div>

                    <div className="form-field">
                    <label htmlFor="direccion">Dirección de entrega</label>
                    <input
                        id="direccion"
                        name="direccion"
                        type="text"
                        placeholder="Dirección"
                        value={formulario.direccion}
                        onChange={actualizarCampo}
                        required
                    />
                    </div>
                </div>

                <div className="form-field">
                    <label htmlFor="mensaje">
                    Mensaje para el productor <span>(Opcional)</span>
                    </label>
                    <textarea
                    id="mensaje"
                    name="mensaje"
                    placeholder="Indicaciones o preguntas"
                    value={formulario.mensaje}
                    onChange={actualizarCampo}
                    rows="4"
                    />
                </div>

                <div className="request-actions">
                    <button type="submit" className="send-request-button">
                    Enviar solicitud
                    </button>
                    <Link
                    to={`/producto/${producto.id}`}
                    className="cancel-request-button"
                    >
                    Cancelar
                    </Link>
                </div>
                </form>
            </section>

            <aside className="request-summary">
                <h2>♧ Resumen</h2>

                <div className="summary-product">
                <img src={producto.imagen} alt={producto.nombre} />
                <div>
                    <h3>{producto.nombre}</h3>
                    <p>♟ {producto.finca}</p>
                    <p>⌖ {producto.ubicacion}</p>
                </div>
                </div>

                <div className="summary-line">
                <span>Precio unitario</span>
                <strong>
                    $ {precio.toLocaleString('es-CO')} / {producto.unidad}
                </strong>
                </div>

                <div className="summary-line">
                <span>Cantidad</span>
                <strong>
                    {formulario.cantidad || 0} {producto.unidad}
                </strong>
                </div>

                <div className="summary-total">
                <span>Total estimado</span>
                <strong>$ {total.toLocaleString('es-CO')}</strong>
                </div>
            </aside>
            </div>
        </main>
        </div>
    )
}

export default RequestPurchase