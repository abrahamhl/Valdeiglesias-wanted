# 2026-12-28 · campaña primero, aplicación de Windows y material para Steam

**Quién:** abrahamhl + Claude · **Rama/PR:** `rendimiento-y-mandos`, PR #1 (borrador) · **Estado:** hecho, falta probar en equipos reales

## Qué se quería
APK nueva con menos encargos y la campaña por delante, enseñando lo que hay en el juego. Aplicación de PC para una RTX 3060, con capturas y tráiler para Steam.

## Qué está hecho y comprobado
- **Campaña primero** (`next/descubre.js`, `next/guia.js`): al avanzar se enseña un sitio nuevo y se ofrece ir. Los encargos llaman menos y no en medio de la historia; se ajusta en Ajustes. Probado en ordenador y móvil.
- **Calidad RTX**: faltaba su valor en varias tablas y salía sin monte ni mobiliario pequeño. Prueba en `tests/next-niveles.test.ts`.
- **Vista larga**: árboles sacados del modelo (`next/copas.js`) y bruma que ya no deja lomas blancas en el horizonte.
- **Coches negros al llegar**: esperan a tener la pintura en la gráfica (`next/subidas.js`, `next/flota.js`).
- **APK 0.9** (`versionCode` 9), firmada y verificada con `apksigner`.
- **Aplicación de Windows** (`npm run app:pc`). La misma carpeta se probó en Electron para Linux: carga, guarda, pantalla completa y salir.
- **Capturas y tráiler** (`scripts/captura.mjs`, `scripts/montaje.mjs`). Ver «Capturas y tráiler» en `docs/next.md`.

## Qué falta, en orden
1. Abrir el `.exe` en Windows con la RTX 3060 y apuntar fotogramas por segundo: aquí no hay ni Windows ni gráfica.
2. Probar la APK en un móvil de verdad.
3. Comprobar cuenta y amigos dentro de la aplicación de Windows (`juego://`): no se ha probado.
4. Conducir por el pueblo en PC sigue siendo el tramo con más tirones.
5. Mando de consola: el juego no lo lee todavía.
6. Antes de publicar en Steam: permiso de personas, negocios y marcas reales que aparecen, y créditos (música CC BY de Tanner Helland, mapas ODbL).

## Decisiones de la persona
- Pidió campaña antes que encargos, y PC a la máxima calidad.
- **Por confirmar** (las tomó la IA): la aplicación de PC es este juego en Electron, no el proyecto de Godot, porque aquí está la campaña entera. La APK va con clave nueva y nombre «Valdeiglesias 0.9» porque la clave de siempre no estaba.

## Cuidado con
- La clave de la APK nueva no está en el repositorio: la tiene abrahamhl. Sin ella no se puede actualizar esa app.
- Una calidad nueva hay que añadirla en **todas** las tablas por nivel; la prueba lo vigila.
- Grabar con más de dos navegadores a la vez agota 16 GB de memoria.
