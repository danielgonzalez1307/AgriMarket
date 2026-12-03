import { useState, useEffect } from 'react'
import { AuthContext } from './authContext'

function leer(clave, valorPorDefecto) {
    try {
        const guardado = localStorage.getItem(clave)
        return guardado ? JSON.parse(guardado) : valorPorDefecto
    } catch {
        return valorPorDefecto
    }
    }

    function AuthProvider({ children }) {
    const [usuarios, setUsuarios] = useState(() => leer('usuarios', []))
    const [sesionId, setSesionId] = useState(() => leer('sesionId', null))

    useEffect(() => {
        localStorage.setItem('usuarios', JSON.stringify(usuarios))
    }, [usuarios])

    useEffect(() => {
        localStorage.setItem('sesionId', JSON.stringify(sesionId))
    }, [sesionId])

    const usuario = usuarios.find(u => u.id === sesionId) || null

    const registrar = (datos) => {
        const correo = datos.correo.trim().toLowerCase()

        if (usuarios.some(u => u.correo === correo)) {
        return { ok: false, error: 'Ya existe una cuenta con ese correo.' }
        }

        const nuevoUsuario = { ...datos, correo, id: Date.now() }
        setUsuarios(actuales => [...actuales, nuevoUsuario])
        setSesionId(nuevoUsuario.id)
        return { ok: true }
    }

    const iniciarSesion = (correo, contrasena, rol) => {
        const encontrado = usuarios.find(
        u =>
            u.correo === correo.trim().toLowerCase() &&
            u.contrasena === contrasena
        )

        if (!encontrado) {
        return { ok: false, error: 'Correo o contraseña incorrectos.' }
        }

        if (encontrado.rol !== rol) {
        return {
            ok: false,
            error:
            rol === 'productor'
                ? 'Esta cuenta no es de productor.'
                : 'Esta cuenta no es de consumidor.'
        }
        }

        setSesionId(encontrado.id)
        return { ok: true }
    }

    const cerrarSesion = () => setSesionId(null)

    return (
        <AuthContext.Provider
        value={{ usuario, registrar, iniciarSesion, cerrarSesion }}
        >
        {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider