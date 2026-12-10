import { useState } from 'react'
import { categorias } from '../data/Categorias'
import { unidades } from '../data/Productos'

// Reduce la foto antes de guardarla: localStorage tiene poco espacio (~5 MB)
function redimensionarImagen(archivo, anchoMaximo = 700) {
    return new Promise((resolve, reject) => {
        const lector = new FileReader()
        lector.onerror = reject
        lector.onload = () => {
            const img = new Image()
            img.onerror = reject
            img.onload = () => {
                const escala = Math.min(1, anchoMaximo / img.width)
                const canvas = document.createElement('canvas')
                canvas.width = Math.round(img.width * escala)
                canvas.height = Math.round(img.height * escala)
                canvas
                    .getContext('2d')
                    .drawImage(img, 0, 0, canvas.width, canvas.height)
                resolve(canvas.toDataURL('image/jpeg', 0.8))
            }
            img.src = lector.result
        }
        lector.readAsDataURL(archivo)
    })
}

// Sirve para publicar (sin productoInicial) y para editar (con productoInicial).
// onGuardar recibe solo los datos del formulario; quien lo usa añade id,
// finca, productorId, etc.
// categoriaInicial: al publicar, la categoría con la que arranca el formulario
// (el panel pasa la primera que el productor dijo cultivar al registrarse)
function PublishProductForm({ productoInicial, categoriaInicial, onGuardar, onCancelar }) {
    const editando = Boolean(productoInicial)

    const [formulario, setFormulario] = useState(() => ({
        categoria: productoInicial?.categoria ?? categoriaInicial ?? categorias[0].nombre,
        nombre: productoInicial?.nombre ?? '',
        unidad: productoInicial?.unidad ?? unidades[0],
        precio: productoInicial?.precio ?? '',
        cantidad: productoInicial?.disponibilidad ?? '',
        descripcion: productoInicial?.descripcion ?? ''
    }))
    const [imagen, setImagen] = useState(productoInicial?.imagen ?? '')
    const [error, setError] = useState('')

    const actualizarCampo = (e) => {
        const { name, value } = e.target
        setFormulario(actual => ({ ...actual, [name]: value }))
    }

    const elegirFoto = async (e) => {
        const archivo = e.target.files[0]
        if (!archivo) return

        if (!archivo.type.startsWith('image/')) {
            setError('El archivo debe ser una imagen.')
            return
        }

        try {
            setImagen(await redimensionarImagen(archivo))
            setError('')
        } catch {
            setError('No se pudo leer la imagen. Intenta con otra.')
        }
    }

    const enviar = (e) => {
        e.preventDefault()

        if (!imagen) {
            setError('Agrega una foto del producto.')
            return
        }

        // Si la foto no cambió al editar, se conservan todas las imágenes
        const imagenes =
            editando && imagen === productoInicial.imagen
                ? productoInicial.imagenes
                : [imagen]

        onGuardar({
            nombre: formulario.nombre.trim(),
            categoria: formulario.categoria,
            unidad: formulario.unidad,
            precio: Math.round(Number(formulario.precio)),
            disponibilidad: Math.round(Number(formulario.cantidad)),
            descripcion: formulario.descripcion.trim(),
            imagen,
            imagenes
        })
    }

    return (
        <form className="publish-form" onSubmit={enviar}>
            <h2>{editando ? 'Editar producto' : 'Publicar producto'}</h2>

            <div className="publish-field">
                <label htmlFor="categoria">Categoría</label>
                <div className="publish-input">
                    <span className="publish-icon" aria-hidden="true">▦</span>
                    <select
                        id="categoria"
                        name="categoria"
                        value={formulario.categoria}
                        onChange={actualizarCampo}
                    >
                        {categorias.map(categoria => (
                            <option key={categoria.nombre} value={categoria.nombre}>
                                {categoria.nombre}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="publish-field">
                <label htmlFor="nombre">Nombre del producto</label>
                <div className="publish-input">
                    <span className="publish-icon" aria-hidden="true">✎</span>
                    <input
                        id="nombre"
                        name="nombre"
                        type="text"
                        placeholder="Ej: Fresas frescas"
                        value={formulario.nombre}
                        onChange={actualizarCampo}
                        required
                    />
                </div>
            </div>

            <div className="publish-field">
                <label htmlFor="unidad">Unidad de venta</label>
                <div className="publish-input">
                    <span className="publish-icon" aria-hidden="true">⚖</span>
                    <select
                        id="unidad"
                        name="unidad"
                        value={formulario.unidad}
                        onChange={actualizarCampo}
                    >
                        {unidades.map(unidad => (
                            <option key={unidad} value={unidad}>
                                {unidad}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="publish-field">
                <label htmlFor="precio">Precio por {formulario.unidad} (COP)</label>
                <div className="publish-input">
                    <span className="publish-icon" aria-hidden="true">$</span>
                    <input
                        id="precio"
                        name="precio"
                        type="number"
                        min="1"
                        step="1"
                        placeholder="Ej: 12000"
                        value={formulario.precio}
                        onChange={actualizarCampo}
                        required
                    />
                </div>
            </div>

            <div className="publish-field">
                <label htmlFor="cantidad">
                    Cantidad disponible ({formulario.unidad})
                </label>
                <div className="publish-input">
                    <span className="publish-icon" aria-hidden="true">▣</span>
                    <input
                        id="cantidad"
                        name="cantidad"
                        type="number"
                        min={editando ? 0 : 1}
                        step="1"
                        placeholder="Ej: 50"
                        value={formulario.cantidad}
                        onChange={actualizarCampo}
                        required
                    />
                </div>
            </div>

            <div className="publish-field">
                <label htmlFor="descripcion">Descripción</label>
                <div className="publish-input">
                    <span className="publish-icon" aria-hidden="true">✉</span>
                    <input
                        id="descripcion"
                        name="descripcion"
                        type="text"
                        maxLength="200"
                        placeholder="Cuéntale al comprador sobre tu producto"
                        value={formulario.descripcion}
                        onChange={actualizarCampo}
                        required
                    />
                </div>
            </div>

            <div className="publish-field">
                <p className="publish-label">Foto del producto</p>
                <div className="publish-photo">
                    {imagen ? (
                        <img src={imagen} alt="Vista previa del producto" />
                    ) : (
                        <span className="publish-photo-empty">
                            Aún no has elegido una foto
                        </span>
                    )}

                    <label htmlFor="foto" className="publish-photo-button">
                        {imagen ? 'Cambiar foto' : 'Elegir foto'}
                    </label>
                    <input
                        id="foto"
                        type="file"
                        accept="image/*"
                        onChange={elegirFoto}
                        hidden
                    />
                </div>
            </div>

            {error && <p className="publish-error" role="alert">{error}</p>}

            <div className="publish-actions">
                {onCancelar && (
                    <button type="button" className="publish-cancel" onClick={onCancelar}>
                        Cancelar
                    </button>
                )}
                <button type="submit" className="publish-submit">
                    {editando ? 'Guardar cambios' : 'Publicar'}
                </button>
            </div>
        </form>
    )
}

export default PublishProductForm
