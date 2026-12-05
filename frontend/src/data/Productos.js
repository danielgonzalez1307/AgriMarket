// Unidades de venta disponibles al publicar un producto
export const unidades = ['kg', 'lb', 'unidad', 'atado', 'litro']

// Productos de ejemplo. No tienen productorId: no pertenecen a ninguna
// cuenta, solo sirven para que el catálogo no arranque vacío.
export const productos = [
    {
        id: 1,
        nombre: 'Fresas frescas',
        categoria: 'Frutas',
        finca: 'Finca La Esperanza',
        ubicacion: 'Sibaté, Cundinamarca',
        precio: 8000,
        unidad: 'kg',
        disponibilidad: 25,
        descripcion: 'Fresas frescas cultivadas en nuestra finca, seleccionadas cuidadosamente para garantizar su calidad.',
        imagen: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=700',
        imagenes: [
            'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=700',
            'https://images.unsplash.com/photo-1543528176-61b239494933?w=700',
            'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=700'
        ]
    },
    {
        id: 2,
        nombre: 'Lechuga',
        categoria: 'Verduras',
        finca: 'Finca La Esperanza',
        ubicacion: 'Sibaté, Cundinamarca',
        precio: 3000,
        unidad: 'unidad',
        disponibilidad: 40,
        descripcion: 'Lechuga fresca cosechada en nuestra finca.',
        imagen: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700',
        imagenes: [
            'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700',
            'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=700'
        ]
    },
    {
        id: 3,
        nombre: 'Queso campesino',
        categoria: 'Lácteos',
        finca: 'Lácteos El Paraíso',
        ubicacion: 'Sibaté, Cundinamarca',
        precio: 12000,
        unidad: 'kg',
        disponibilidad: 15,
        descripcion: 'Queso campesino elaborado artesanalmente.',
        imagen: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=700',
        imagenes: [
            'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=700'
        ]
    },
    {
        id: 4,
        nombre: 'Papa criolla',
        categoria: 'Verduras',
        finca: 'Finca La Esperanza',
        ubicacion: 'Sibaté, Cundinamarca',
        precio: 4500,
        unidad: 'kg',
        disponibilidad: 50,
        descripcion: 'Papa criolla seleccionada, ideal para preparar tus comidas favoritas.',
        imagen: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=700',
        imagenes: [
            'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=700'
        ]
    },
    {
        id: 5,
        nombre: 'Zanahoria',
        categoria: 'Verduras',
        finca: 'Finca La Esperanza',
        ubicacion: 'Sibaté, Cundinamarca',
        precio: 2500,
        unidad: 'kg',
        disponibilidad: 35,
        descripcion: 'Zanahorias frescas cultivadas en nuestra finca.',
        imagen: 'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=700',
        imagenes: [
            'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=700'
        ]
    },
    {
        id: 6,
        nombre: 'Tomate',
        categoria: 'Verduras',
        finca: 'Finca La Esperanza',
        ubicacion: 'Sibaté, Cundinamarca',
        precio: 3500,
        unidad: 'kg',
        disponibilidad: 30,
        descripcion: 'Tomates frescos cosechados en nuestra finca.',
        imagen: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=700',
        imagenes: [
            'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=700'
        ]
    }
]
