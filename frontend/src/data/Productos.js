import { PRODUCTOR_DEMO } from './demo'

// Unidades de venta disponibles al publicar un producto
export const unidades = ['kg', 'lb', 'unidad', 'atado', 'litro']

// Fotos de los productos de ejemplo: están en public/productos/.
// BASE_URL es la ruta donde se publica la app ('/' en desarrollo)
const foto = (nombre) => `${import.meta.env.BASE_URL}productos/${nombre}.webp`

// Productos de ejemplo, publicados por la cuenta demo de productor
// (Finca La Esperanza). Entrando con esa cuenta se pueden editar, pausar,
// eliminar y responder sus solicitudes como cualquier otro producto.
export const productos = [
    {
        id: 1,
        nombre: 'Fresas frescas',
        categoria: 'Frutas',
        productorId: PRODUCTOR_DEMO.id,
        finca: PRODUCTOR_DEMO.finca,
        ubicacion: PRODUCTOR_DEMO.ubicacion,
        precio: 8000,
        unidad: 'kg',
        disponibilidad: 25,
        descripcion: 'Fresas frescas cultivadas en nuestra finca, seleccionadas cuidadosamente para garantizar su calidad.',
        imagen: foto('fresas-1'),
        imagenes: [
            foto('fresas-1'),
            foto('fresas-2'),
            foto('fresas-3')
        ]
    },
    {
        id: 2,
        nombre: 'Lechuga',
        categoria: 'Verduras',
        productorId: PRODUCTOR_DEMO.id,
        finca: PRODUCTOR_DEMO.finca,
        ubicacion: PRODUCTOR_DEMO.ubicacion,
        precio: 3000,
        unidad: 'unidad',
        disponibilidad: 40,
        descripcion: 'Lechuga fresca cosechada en nuestra finca.',
        imagen: foto('lechuga'),
        imagenes: [
            foto('lechuga')
        ]
    },
    {
        id: 3,
        nombre: 'Queso campesino',
        categoria: 'Lácteos',
        productorId: PRODUCTOR_DEMO.id,
        finca: PRODUCTOR_DEMO.finca,
        ubicacion: PRODUCTOR_DEMO.ubicacion,
        precio: 12000,
        unidad: 'kg',
        disponibilidad: 15,
        descripcion: 'Queso campesino elaborado artesanalmente.',
        imagen: foto('queso-campesino'),
        imagenes: [
            foto('queso-campesino')
        ]
    },
    {
        id: 4,
        nombre: 'Papa criolla',
        categoria: 'Verduras',
        productorId: PRODUCTOR_DEMO.id,
        finca: PRODUCTOR_DEMO.finca,
        ubicacion: PRODUCTOR_DEMO.ubicacion,
        precio: 4500,
        unidad: 'kg',
        disponibilidad: 50,
        descripcion: 'Papa criolla seleccionada, ideal para preparar tus comidas favoritas.',
        imagen: foto('papa-criolla'),
        imagenes: [
            foto('papa-criolla')
        ]
    },
    {
        id: 5,
        nombre: 'Zanahoria',
        categoria: 'Verduras',
        productorId: PRODUCTOR_DEMO.id,
        finca: PRODUCTOR_DEMO.finca,
        ubicacion: PRODUCTOR_DEMO.ubicacion,
        precio: 2500,
        unidad: 'kg',
        disponibilidad: 35,
        descripcion: 'Zanahorias frescas cultivadas en nuestra finca.',
        imagen: foto('zanahoria'),
        imagenes: [
            foto('zanahoria')
        ]
    },
    {
        id: 6,
        nombre: 'Tomate',
        categoria: 'Verduras',
        productorId: PRODUCTOR_DEMO.id,
        finca: PRODUCTOR_DEMO.finca,
        ubicacion: PRODUCTOR_DEMO.ubicacion,
        precio: 3500,
        unidad: 'kg',
        disponibilidad: 30,
        descripcion: 'Tomates frescos cosechados en nuestra finca.',
        imagen: foto('tomate'),
        imagenes: [
            foto('tomate')
        ]
    }
]
