# AgriMarket — Frontend

Mercado en línea que conecta a productores del campo con consumidores, sin intermediarios.
Los productores publican sus productos; los consumidores envían solicitudes de compra que
el productor acepta o rechaza.

> **Prototipo sin backend.** Cuentas, productos y solicitudes se guardan en el
> `localStorage` del navegador (las contraseñas, en texto plano). No usar con datos reales.

## Cómo ejecutarlo

Requiere [Node.js](https://nodejs.org/) 20 o superior.

```bash
npm install      # solo la primera vez
npm run dev      # servidor de desarrollo en http://localhost:5173
npm run lint     # revisar el código con ESLint
npm run build    # versión de producción en dist/
```

## Funcionalidades

| Rol | Puede |
|---|---|
| Visitante | Ver el catálogo, filtrar por categoría, ubicación y precio, y ver el detalle de cada producto |
| Consumidor | Todo lo anterior + enviar solicitudes de compra y seguir su estado en **Mis solicitudes** |
| Productor | Publicar, editar, pausar y eliminar sus productos; aceptar o rechazar solicitudes (aceptar descuenta el inventario) |

## Estructura

```
src/
├── App.jsx              Rutas de la aplicación
├── App.css              Importa las hojas de estilos de styles/
├── pages/               Una pantalla por ruta (Home, Products, ProductDetail, …)
├── components/          Piezas reutilizables (Header, ProductCard, RutaProtegida, …)
├── context/             Sesión y cuentas de usuario (AuthProvider, useAuth)
├── hooks/
│   ├── useMercado.js    Productos y solicitudes + reglas de negocio
│   └── useLocalStorage.js
├── utils/               Formato de precios, ids y acceso seguro a localStorage
├── data/                Productos de ejemplo, categorías y unidades
└── styles/              CSS por sección (base, catálogo, detalle, productor, auth…)
```

## Convenciones

- Los precios se guardan como **número** (`12000`) y se formatean al mostrarse con `formatearPrecio`.
- Cada producto publicado guarda el `productorId` de la cuenta que lo creó; la propiedad
  se decide por ese id, nunca por el nombre de la finca.
- Las páginas que requieren sesión se envuelven en `<RutaProtegida rol="…">`.
- Sangría de 4 espacios en JS/JSX y 2 en CSS (ver `.editorconfig`).
