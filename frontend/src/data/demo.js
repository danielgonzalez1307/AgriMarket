// Cuentas de demostración: permiten probar la app sin registrarse.
// No se guardan en localStorage: viven aquí, en el código, así siempre
// existen (aunque se borren los datos del navegador) y nadie puede
// registrar otra cuenta con su correo. Las cuentas nuevas funcionan igual
// que siempre y se guardan aparte.

export const PRODUCTOR_DEMO = {
    id: 'demo-productor',
    rol: 'productor',
    nombre: 'José Rodríguez',
    finca: 'Finca La Esperanza',
    ubicacion: 'Sibaté, Cundinamarca',
    telefono: '3001234567',
    cultiva: ['Frutas', 'Verduras', 'Lácteos'],
    correo: 'productor@agrimarket.demo',
    contrasena: 'demo123'
}

export const CONSUMIDOR_DEMO = {
    id: 'demo-consumidor',
    rol: 'consumidor',
    nombre: 'Laura Gómez',
    telefono: '3109876543',
    direccion: 'Calle 45 # 12-30, Bogotá',
    correo: 'consumidor@agrimarket.demo',
    contrasena: 'demo123'
}

export const CUENTAS_DEMO = [PRODUCTOR_DEMO, CONSUMIDOR_DEMO]

// Solicitudes de ejemplo entre las dos cuentas demo, para que el panel del
// productor no arranque vacío: una por responder y otra ya aceptada.
// Solo se cargan la primera vez (cuando el navegador no tiene datos).
function solicitudDemo({ id, productoId, productoNombre, cantidad, unidad, precio, ...resto }) {
    return {
        id,
        productoId,
        productoNombre,
        finca: PRODUCTOR_DEMO.finca,
        productorId: PRODUCTOR_DEMO.id,
        consumidorId: CONSUMIDOR_DEMO.id,
        nombre: CONSUMIDOR_DEMO.nombre,
        telefono: CONSUMIDOR_DEMO.telefono,
        correo: CONSUMIDOR_DEMO.correo,
        direccion: CONSUMIDOR_DEMO.direccion,
        cantidad,
        unidad,
        total: precio * cantidad,
        ...resto
    }
}

export const solicitudesEjemplo = [
    solicitudDemo({
        id: 'demo-solicitud-1',
        productoId: 4,
        productoNombre: 'Papa criolla',
        cantidad: 5,
        unidad: 'kg',
        precio: 4500,
        mensaje: 'Para el almuerzo familiar del domingo.',
        estado: 'Aceptada',
        fecha: '2026-12-01T14:00:00.000Z',
        respondidaEn: '2026-12-01T18:00:00.000Z',
        vistaPorConsumidor: true
    }),
    solicitudDemo({
        id: 'demo-solicitud-2',
        productoId: 1,
        productoNombre: 'Fresas frescas',
        cantidad: 2,
        unidad: 'kg',
        precio: 8000,
        mensaje: '¿Me las pueden entregar el sábado en la mañana?',
        estado: 'Pendiente',
        fecha: '2026-12-05T16:30:00.000Z'
    })
]
