# AgriMarket — Frontend

Mercado en línea que conecta a productores del campo con consumidores, sin intermediarios.
Los productores publican sus productos; los consumidores envían solicitudes de compra que
el productor acepta o rechaza.

> **Prototipo sin backend.** Cuentas, productos y solicitudes se guardan en el
> `localStorage` del navegador (las contraseñas, en texto plano). No usar con datos reales.
>
> Para empezar de cero: DevTools (F12) → Application → Local Storage → borrar.

## Cómo ejecutarlo

Requiere [Node.js](https://nodejs.org/) **22 o superior** (en concreto 22.22+, 24.15+ o 26+;
lo más fácil es instalar la versión LTS más reciente). Las herramientas de pruebas
(Vitest y jsdom) no funcionan con Node 20. Para ver tu versión: `node -v`.

```bash
npm install      # solo la primera vez
npm run dev      # servidor de desarrollo en http://localhost:5173
npm run lint     # revisar el código con ESLint
npm test         # pruebas con Vitest (se repiten al guardar; q para salir)
npm run test:run # pruebas una sola vez
npm run coverage # pruebas + cobertura (tabla en la terminal y coverage/index.html)
npm run build    # versión de producción en dist/
```

## Despliegue en Vercel

- **Root Directory:** `frontend` (el proyecto no está en la raíz del repositorio).
- `vercel.json` define el build como `npm run test:run && npm run build`: primero corren
  todas las pruebas y solo si pasan se construye y se publica. Si una falla, el despliegue
  se cancela y la página sigue mostrando la versión anterior. Las pruebas se ven en
  vercel.com → el despliegue → **Build Logs**. Carpeta de salida: `dist`.
- Para publicar cambios desde la terminal: `npx vercel deploy --prod` (dentro de `frontend`).
- `vercel.json` redirige todas las rutas a `index.html`, para que recargar la página en
  `/productos`, `/productor`, etc. no dé error 404 (las rutas las maneja React Router).

## Cuentas de demostración

Para probar sin registrarse, en **Iniciar sesión** está el recuadro *¿Solo quieres probar?*
(o se pueden escribir los datos):

| Cuenta | Correo | Contraseña |
|---|---|---|
| Productor — Finca La Esperanza (dueño de los 6 productos de ejemplo) | `productor@agrimarket.demo` | `demo123` |
| Consumidora — Laura Gómez | `consumidor@agrimarket.demo` | `demo123` |

Las cuentas demo viven en `src/data/demo.js` (no en localStorage), así que siempre existen.
La primera vez también se cargan dos solicitudes de ejemplo entre ellas (una aceptada y otra
pendiente). Las cuentas nuevas que se registren funcionan igual que siempre.

## Funcionalidades

| Rol | Puede |
|---|---|
| Visitante | Ver el catálogo, filtrar por categoría, ubicación y precio, y ver el detalle de cada producto |
| Consumidor | Todo lo anterior + enviar solicitudes de compra, seguir su estado en **Mis solicitudes**, cancelarlas mientras estén pendientes y recibir una notificación cuando el productor responde |
| Productor | Publicar, editar, pausar y eliminar sus productos; aceptar o rechazar solicitudes (aceptar descuenta el inventario). Ve primero las solicitudes pendientes. Al eliminar un producto, sus solicitudes pendientes se rechazan automáticamente |

- La búsqueda y los filtros viven en la URL (`/productos?q=papa&categoria=Verduras`):
  se pueden compartir, y el botón **Inicio** / **Productos** los limpia.
- La sesión es **por pestaña** (`sessionStorage`): se puede tener un productor en una
  pestaña y un consumidor en otra. Los datos sí se comparten y se sincronizan entre pestañas.

## Estructura

```
src/
├── App.jsx              Rutas de la aplicación
├── App.css              Importa las hojas de estilos de styles/
├── pages/               Una pantalla por ruta (Home, Products, ProductDetail, …)
├── components/          Piezas reutilizables (Header, ProductCard, RutaProtegida, …)
├── context/             Sesión y cuentas de usuario (AuthProvider, useAuth)
├── hooks/
│   ├── useMercado.js    Estado del mercado: aplica las reglas y guarda el resultado
│   ├── useLocalStorage.js  useLocalStorage / useSessionStorage (con sync entre pestañas)
│   └── useParametrosUrl.js Filtros guardados en la URL
├── utils/
│   ├── reglas.js        Reglas de negocio como funciones puras (aceptar, cancelar, filtrar…)
│   ├── formato.js       Precios, ids, texto sin tildes
│   └── almacenamiento.js Lectura/escritura segura en localStorage
├── test/                Configuración y utilidades de las pruebas
├── data/                Productos de ejemplo, cuentas demo, categorías y unidades
└── styles/              CSS por sección (base, catálogo, detalle, productor, auth…)
```

## Pruebas

Vitest + jsdom + Testing Library (`@testing-library/react`, `user-event`, `jest-dom`)
y cobertura con `@vitest/coverage-v8`. Todas siguen el patrón **AAA**, marcado con
comentarios en cada prueba:

```js
it('aceptar descuenta la cantidad del inventario', () => {
    // Arrange: preparar los datos
    const mercado = crearMercado()

    // Act: ejecutar lo que se prueba
    const resultado = responderSolicitud(mercado, 's1', ACEPTADA)

    // Assert: comprobar el resultado
    expect(buscar(resultado.mercado.productos, 'p1').disponibilidad).toBe(7)
})
```

| Tipo | Archivos |
|---|---|
| Unitarias (reglas y utilidades) | `utils/*.test.js` |
| Hooks y contexto | `hooks/useLocalStorage.test.js`, `context/AuthProvider.test.jsx` |
| Componentes | `components/*.test.jsx`, `pages/*.test.jsx` |
| Integración (la app completa) | `App.test.jsx` |

**Cobertura mínima:** `vite.config.js` exige 85% de líneas, instrucciones, funciones y
ramas. Si la cobertura baja de ahí, `npm run coverage` falla (y GitHub Actions marca ❌).

**Integración continua:** `.github/workflows/pruebas.yml` (en la raíz del repositorio)
corre lint, pruebas con cobertura y build en GitHub Actions en cada push y pull request.

## Convenciones

- Los precios se guardan como **número** (`12000`) y se formatean al mostrarse con `formatearPrecio`.
- Cada producto publicado guarda el `productorId` de la cuenta que lo creó; la propiedad
  se decide por ese id, nunca por el nombre de la finca.
- Las páginas que requieren sesión se envuelven en `<RutaProtegida rol="…">`.
- Productos y solicitudes se guardan juntos en una sola clave (`mercado`), así cada acción
  es una sola escritura. Las claves antiguas (`productos`, `solicitudes`) se migran solas.
- Las reglas de negocio van en `utils/reglas.js` (sin React ni localStorage) y se prueban
  en `utils/reglas.test.js`. Las pruebas viven junto al archivo que prueban (`*.test.js`).
- Sangría de 4 espacios en JS/JSX y 2 en CSS (ver `.editorconfig`).
