# 🌱 AgriMarket

[![Pruebas](https://github.com/danielgonzalez1307/AgriMarket/actions/workflows/pruebas.yml/badge.svg)](https://github.com/danielgonzalez1307/AgriMarket/actions/workflows/pruebas.yml)

**Ver en línea:** https://agrimarket-xi-two.vercel.app

Mercado en línea que conecta a **productores del campo** con **consumidores**, sin
intermediarios. Los productores publican sus productos y los consumidores les envían
solicitudes de compra, que el productor acepta o rechaza.

Proyecto de la materia **Análisis y Diseño de Sistemas**, hecho con **React + Vite**.

> **Prototipo sin backend:** cuentas, productos y solicitudes se guardan en el navegador
> (`localStorage`). No usar con datos reales.

## Probarlo sin registrarse

En **Iniciar sesión** está el recuadro *¿Solo quieres probar?*, o se pueden escribir los datos:

| Cuenta | Correo | Contraseña |
|---|---|---|
| Productor — Finca La Esperanza | `productor@agrimarket.demo` | `demo123` |
| Consumidora — Laura Gómez | `consumidor@agrimarket.demo` | `demo123` |

También se pueden crear cuentas nuevas de productor o de consumidor.

## Qué se puede hacer

- **Visitante:** ver el catálogo, buscar y filtrar por categoría, ubicación y precio, y ver el detalle de cada producto.
- **Consumidor:** enviar solicitudes de compra, seguir su estado, cancelarlas mientras estén pendientes y recibir un aviso cuando el productor responde.
- **Productor:** publicar, editar, pausar y eliminar sus productos, y aceptar o rechazar solicitudes (aceptar descuenta el inventario).

## Ejecutarlo en tu computador

Requiere [Node.js](https://nodejs.org/) 22 o superior (la versión LTS más reciente).

```bash
cd frontend
npm install      # solo la primera vez
npm run dev      # abre http://localhost:5173
```

## Pruebas

136 pruebas con Vitest y Testing Library, escritas con el patrón **AAA**
(Arrange · Act · Assert), y cobertura de código cercana al **91%**. Se exige un
**mínimo de 85%** de cobertura: si baja, las pruebas fallan.

```bash
cd frontend
npm run test:run                  # correr todas las pruebas
npx vitest run --reporter=verbose # ver cada prueba por nombre
npm run coverage                  # cobertura (tabla + reporte en coverage/index.html)
```

Las pruebas también corren solas:
- **En GitHub** (GitHub Actions), en cada push y en cada pull request: el resultado
  aparece como ✅ / ❌ junto a cada commit y en la pestaña **Actions**, donde además se
  puede descargar el reporte de cobertura.
- **En Vercel**, antes de cada despliegue: si alguna prueba falla, no se publica la
  versión nueva.

## Más información

Estructura del código, convenciones, pruebas y despliegue en Vercel:
[frontend/README.md](frontend/README.md).
