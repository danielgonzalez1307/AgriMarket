import { useState } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import Header from '../components/Header'
import AvisoPagina from '../components/AvisoPagina'
import { useAuth } from '../context/authContext'
import { ESTADO_PRODUCTO, ESTADO_SOLICITUD } from '../hooks/useMercado'
import { formatearPrecio, nuevoId } from '../utils/formato'

// Solo se llega aquí con sesión de consumidor (lo garantiza <RutaProtegida>)
function RequestPurchase({ buscarProducto, onCrearSolicitud }) {
    const { id } = useParams()
    const location = useLocation()
    const { usuario } = useAuth()

    const producto = buscarProducto(id)

    // El formulario arranca con los datos de la cuenta
    const [formulario, setFormulario] = useState(() => ({
        nombre: usuario.nombre ?? '',
        telefono: usuario.telefono ?? '',
        correo: usuario.correo ?? '',
        cantidad: String(location.state?.cantidad ?? 1),
        direccion: usuario.direccion ?? '',
        mensaje: ''
    }))
    const [enviada, setEnviada] = useState(false)

    if (!producto || producto.estado !== ESTADO_PRODUCTO.PUBLICADO) {
        return (
            <AvisoPagina
                titulo="Producto no disponible"
                texto="Este producto no existe o el productor lo retiró por ahora."
            />
        )
    }

    if (enviada) {
        return (
            <AvisoPagina
                titulo="¡Solicitud enviada!"
                texto={`Tu solicitud de ${producto.nombre} quedó registrada. El productor podrá contactarte para coordinar la entrega.`}
                enlace="/mis-solicitudes"
                textoEnlace="Ver mis solicitudes"
            />
        )
    }

    if (producto.disponibilidad <= 0) {
        return (
            <AvisoPagina
                titulo="Producto agotado"
                texto={`Por ahora no hay ${producto.nombre} disponible.`}
            />
        )
    }

    const cantidad = Number(formulario.cantidad)
    const cantidadValida =
        Number.isFinite(cantidad) && cantidad > 0 && cantidad <= producto.disponibilidad
    const errorCantidad =
        formulario.cantidad === '' || cantidadValida
            ? ''
            : cantidad > producto.disponibilidad
                ? `Solo hay ${producto.disponibilidad} ${producto.unidad} disponibles.`
                : 'La cantidad debe ser mayor que 0.'
    const total = cantidadValida ? producto.precio * cantidad : 0

    const actualizarCampo = (e) => {
        const { name, value } = e.target
        setFormulario(actual => ({ ...actual, [name]: value }))
    }

    const enviarSolicitud = (e) => {
        e.preventDefault()
        if (!cantidadValida) return

        onCrearSolicitud({
            id: nuevoId(),
            fecha: new Date().toISOString(),
            productoId: producto.id,
            productoNombre: producto.nombre,
            finca: producto.finca,
            productorId: producto.productorId ?? null,
            consumidorId: usuario.id,
            nombre: formulario.nombre.trim(),
            telefono: formulario.telefono.trim(),
            correo: formulario.correo.trim(),
            cantidad,
            unidad: producto.unidad,
            direccion: formulario.direccion.trim(),
            mensaje: formulario.mensaje.trim(),
            total,
            estado: ESTADO_SOLICITUD.PENDIENTE
        })
        setEnviada(true)
    }

    return (
        <div className="app">
            <Header />

            <main className="request-page">
                <Link to={`/producto/${producto.id}`} className="back-link">
                    ← Volver al producto
                </Link>

                <div className="request-layout">
                    <section className="request-form-card">
                        <div className="request-heading">
                            <span className="request-logo" aria-hidden="true">🌱</span>
                            <div>
                                <h1>Solicitud de compra</h1>
                                <p>
                                    Tu solicitud llega directamente al productor, quien te
                                    contactará para coordinar la entrega.
                                </p>
                            </div>
                        </div>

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
                                        onChange={actualizarCampo}
                                        aria-invalid={Boolean(errorCantidad)}
                                        aria-describedby="error-cantidad"
                                        required
                                    />
                                    {errorCantidad && (
                                        <small id="error-cantidad" className="form-error">
                                            {errorCantidad}
                                        </small>
                                    )}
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
                                <button
                                    type="submit"
                                    className="send-request-button"
                                    disabled={!cantidadValida}
                                >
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
                        <h2>Resumen</h2>

                        <div className="summary-product">
                            <img src={producto.imagen} alt="" />
                            <div>
                                <h3>{producto.nombre}</h3>
                                <p><span aria-hidden="true">🏡 </span>{producto.finca}</p>
                                <p><span aria-hidden="true">📍 </span>{producto.ubicacion}</p>
                            </div>
                        </div>

                        <div className="summary-line">
                            <span>Precio unitario</span>
                            <strong>
                                {formatearPrecio(producto.precio)} / {producto.unidad}
                            </strong>
                        </div>

                        <div className="summary-line">
                            <span>Cantidad</span>
                            <strong>
                                {cantidadValida ? cantidad : 0} {producto.unidad}
                            </strong>
                        </div>

                        <div className="summary-total">
                            <span>Total estimado</span>
                            <strong>{formatearPrecio(total)}</strong>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    )
}

export default RequestPurchase
