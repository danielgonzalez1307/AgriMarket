function Hero({ busqueda, setBusqueda }) {
    return (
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
    )
}

export default Hero
