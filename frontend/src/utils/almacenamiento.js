// Lectura y escritura segura en localStorage / sessionStorage.
// Nunca lanzan error: si el dato está dañado o el navegador no tiene
// espacio, se devuelve el valor por defecto / false en lugar de romper la app.

export function leer(clave, valorPorDefecto, almacen = globalThis.localStorage) {
    try {
        const guardado = almacen.getItem(clave)
        return guardado !== null ? JSON.parse(guardado) : valorPorDefecto
    } catch {
        return valorPorDefecto
    }
}

export function guardar(clave, valor, almacen = globalThis.localStorage) {
    try {
        almacen.setItem(clave, JSON.stringify(valor))
        return true
    } catch {
        // QuotaExceededError (sin espacio) o almacenamiento bloqueado
        return false
    }
}
