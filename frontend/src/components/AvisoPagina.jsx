import { Link } from 'react-router-dom'
import Header from './Header'

// Página simple con un título, un texto y un enlace de salida.
// Se usa para "no encontrado", "acceso restringido", etc.
function AvisoPagina({ titulo, texto, enlace = '/productos', textoEnlace = 'Volver al catálogo', children }) {
    return (
        <div className="app">
            <Header />
            <main className="detail-not-found">
                <h2>{titulo}</h2>
                {texto && <p>{texto}</p>}
                {children}
                <Link to={enlace}>{textoEnlace}</Link>
            </main>
        </div>
    )
}

export default AvisoPagina
