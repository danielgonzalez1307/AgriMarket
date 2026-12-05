import { useNavigate } from 'react-router-dom'
import logoImg from '../assets/Categorias/logo.jpg'
import { useAuth } from '../context/authContext'

function ProducerBanner() {
    const navigate = useNavigate()
    const { usuario } = useAuth()

    const esProductor = usuario?.rol === 'productor'

    return (
        <section className="producer-banner" id="productor">
            <img src={logoImg} alt="" className="logo-icon" />

            <strong>
                ¿Eres productor? Publica tus productos sin intermediarios.
            </strong>

            <button
                type="button"
                onClick={() => navigate(esProductor ? '/productor' : '/registro-productor')}
            >
                {esProductor ? 'Ir a mi panel →' : 'Registrarme como productor →'}
            </button>
        </section>
    )
}

export default ProducerBanner
