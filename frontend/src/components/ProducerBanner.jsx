import { useNavigate } from 'react-router-dom'
import logoImg from '../assets/Categorias/logo.jpg'
import { useAuth } from '../context/authContext'

function ProducerBanner() {
    const navigate = useNavigate()
    const { usuario } = useAuth()

    const esProductor = usuario?.rol === 'productor'

    const irAProductor = () => {
        navigate(esProductor ? '/productor' : '/registro-productor')
    }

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

        <button onClick={irAProductor}>
            {esProductor ? 'Ir a mi panel →' : 'Registrarme como productor →'}
        </button>
        </section>
    )
}

export default ProducerBanner