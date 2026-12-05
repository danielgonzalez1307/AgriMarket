import Header from './Header'
import imagenLateral from '../assets/principal.jpg'

// Plantilla de las pantallas de login y registro: texto a la izquierda,
// tarjeta con el formulario a la derecha
function AuthLayout({ titulo, texto, ovalo = false, children }) {
    return (
        <div className="auth-page">
            <Header />

            <main className="auth-main">
                <section className={`auth-intro ${ovalo ? 'auth-intro--ovalo' : ''}`}>
                    <h1>{titulo}</h1>
                    <p>{texto}</p>
                    <img src={imagenLateral} alt="" />
                </section>

                <section className="auth-card">{children}</section>
            </main>
        </div>
    )
}

export default AuthLayout
