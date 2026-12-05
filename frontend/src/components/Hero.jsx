// El filtro se aplica mientras se escribe, por eso no hay botón "Buscar"
function Hero({ busqueda, setBusqueda }) {
    return (
        <section className="hero" id="inicio">
            <div className="hero-contenido">
                <h1 className="hero-titulo">
                    Productos <span className="hero-resaltado">frescos</span>
                    <br />
                    directo del productor
                </h1>

                <p className="hero-subtitulo">
                    <span aria-hidden="true">🌱</span>
                    Apoya el campo, consume local
                </p>

                <div className="search">
                    <span aria-hidden="true">⌕</span>
                    <input
                        type="search"
                        aria-label="Buscar productos"
                        placeholder="¿Qué producto buscas?"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>
            </div>
        </section>
    )
}

export default Hero
