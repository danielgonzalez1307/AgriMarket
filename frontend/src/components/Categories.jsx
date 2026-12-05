// Pulsar una categoría activa la vuelve a desactivar (muestra todas)
function Categories({ categorias, categoriaActiva, setCategoriaActiva }) {
    return (
        <section className="categories" aria-label="Categorías">
            {categorias.map((categoria) => {
                const activa = categoriaActiva === categoria.nombre

                return (
                    <button
                        type="button"
                        key={categoria.nombre}
                        className={`category ${activa ? 'active' : ''}`}
                        aria-pressed={activa}
                        onClick={() =>
                            setCategoriaActiva(activa ? 'Todas' : categoria.nombre)
                        }
                    >
                        <img src={categoria.imagen} alt="" />
                        <strong>{categoria.nombre}</strong>
                    </button>
                )
            })}
        </section>
    )
}

export default Categories
