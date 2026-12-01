
function Categories({ categorias, categoriaActiva, setCategoriaActiva }) {
    return (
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
            <img src={categoria.imagen} alt={categoria.nombre} />
            <strong>{categoria.nombre}</strong>
            </button>
        ))}
        </section>
    )
}

export default Categories
