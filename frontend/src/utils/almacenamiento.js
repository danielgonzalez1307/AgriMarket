// Lectura y escritura segura en localStorage.
// Nunca lanzan error: si el dato está dañado o el navegador no tiene
// espacio, se devuelve el valor por defecto / false en lugar de romper la app.

export function leer(clave, valorPorDefecto) {
    try {
        const guardado = localStorage.getItem(clave)
        return guardado !== null ? JSON.parse(guardado) : valorPorDefecto
    } catch {
        return valorPorDefecto
    }
}

export function guardar(clave, valor) {
    try {
        localStorage.setItem(clave, JSON.stringify(valor))
        return true
    } catch {
        // QuotaExceededError (sin espacio) o almacenamiento bloqueado
        return false
    }
}
