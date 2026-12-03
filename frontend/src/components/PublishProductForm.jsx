import { useState } from 'react'
import { categorias } from '../data/Categorias'

// 12000 -> "12.000" (así guardamos los precios en el proyecto)
function formatearPrecio(numero) {
    return String(numero).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    }

    // Reduce la foto para que no ocupe tanto espacio en el navegador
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

    function PublishProductForm({ onPublicar }) {
    const [formulario, setFormulario] = useState({
        categoria: categorias[0].nombre,
        nombre: '',
        precio: '',
        cantidad: '',
        descripcion: ''
    })
    const [imagen, setImagen] = useState('')
    const [error, setError] = useState('')

    const actualizarCampo = (e) => {
        const { name, value } = e.target
        setFormulario({ ...formulario, [name]: value })
    }

    const elegirFoto = async (e) => {
        const archivo = e.target.files[0]
        if (!archivo) return

        if (!archivo.type.startsWith('image/')) {
        setError('El archivo debe ser una imagen.')
        return
        }

        try {
        const imagenReducida = await redimensionarImagen(archivo)
        setImagen(imagenReducida)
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

        onPublicar({
        id: Date.now(),
        nombre: formulario.nombre.trim(),
        categoria: formulario.categoria,
        finca: 'Finca La Esperanza',
        ubicacion: 'Sibaté, Cundinamarca',
        precio: formatearPrecio(Math.round(Number(formulario.precio))),
        unidad: 'kg',
        disponibilidad: Number(formulario.cantidad),
        descripcion: formulario.descripcion.trim(),
        imagen,
        imagenes: [imagen]
        })
    }

    return (
        <form className="publish-form" onSubmit={enviar}>
        <h2>Publicar producto</h2>

        <div className="publish-field">
            <label htmlFor="categoria">Categoría</label>
            <div className="publish-input">
            <span className="publish-icon">▦</span>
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
            <span className="publish-icon">✎</span>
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
            <label htmlFor="precio">Precio por kg (COP)</label>
            <div className="publish-input">
            <span className="publish-icon">$</span>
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
            <label htmlFor="cantidad">Cantidad disponible (kg)</label>
            <div className="publish-input">
            <span className="publish-icon">▣</span>
            <input
                id="cantidad"
                name="cantidad"
                type="number"
                min="1"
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
            <span className="publish-icon">✉</span>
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

        {error && <p className="publish-error">{error}</p>}

        <button type="submit" className="publish-submit">
            Publicar
        </button>
        </form>
    )
}

export default PublishProductForm