// Precios: se guardan como número (12000) y se formatean solo al mostrarlos
export function formatearPrecio(numero) {
    return `$ ${Number(numero).toLocaleString('es-CO')}`
}

// Id único. crypto.randomUUID solo existe en contextos seguros (https o
// localhost), así que hay un respaldo para cuando se abre por IP en la red local
export function nuevoId() {
    return (
        globalThis.crypto?.randomUUID?.() ??
        `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    )
}

// Compara un id guardado (número o texto) con el que llega en la URL (texto)
export function mismoId(a, b) {
    return String(a) === String(b)
}

// Texto para comparar en búsquedas: sin mayúsculas ni tildes,
// así "lacteos" encuentra "Lácteos" y "FRESA" encuentra "Fresas".
// NFD separa cada letra de su tilde; luego se borran las tildes (U+0300–U+036F)
export function normalizar(texto) {
    return String(texto)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
}
