import logoImg from '../assets/Categorias/logo.jpg'

function ProducerBanner() {
    return (
        <section className="producer-banner" id="productor">
        <img
            src={logoImg}
            alt="Logo AgriMarket"
            className="logo-icon"
        />

        <strong>
            ¿Eres productor? Publica tus productos sin intermediarios.
        </strong>

        <button>
            Registrarme como productor →
        </button>
        </section>
    )
}

export default ProducerBanner
