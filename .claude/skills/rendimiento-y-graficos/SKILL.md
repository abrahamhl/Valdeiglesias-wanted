---
name: rendimiento-y-graficos
description: Presupuestos de rendimiento y técnicas gráficas por nivel de calidad (móvil y PC). Úsala antes de añadir efectos, modelos, sitios o detalle al mapa, y cuando el juego vaya a tirones, tarde en cargar o se cierre.
---
# Rendimiento primero, gráficos después

**Regla:** nada entra si no cabe en el presupuesto de «Mínima». Lo bonito se añade por niveles, de arriba abajo.

## Medir (sin gráfica de verdad)
```
npm run coste -- minimo      dibujos, triángulos y memoria; falla si se pasa
npm run coste -- bajo
npm run coste -- minimo --quien    qué línea del código creó lo que más se dibuja
node scripts/perf-tirones.mjs --movil --calidad=minimo    parones y su causa
```
Los fotogramas por segundo **solo** se saben en un móvil real. No los inventes.

## Topes (peor sitio medido)
| | Dibujos | Triángulos | Texturas | Mallas |
| --- | --- | --- | --- | --- |
| Mínima (30 fps) | 240 | 220 mil | 310 MB | 300 MB |
| Baja | 320 | 360 mil | 500 MB | 300 MB |

## Trampas ya pagadas
- En el móvil los vértices se borran al subirlos. Lo que tenga que leerlos (trocear, tejados) va antes de `__guardaMallas = null` (`next/tijera.js`).
- Detalle repetido por todo el pueblo: solo las caras que se ven. Balcones y rejas con cajas enteras eran 316 MB.
- No subas en la portada lo que está lejos ni los interiores: `subidas.apunta` ya filtra a 260 m.
- Si el regulador (`next/ritmo.js`) no puede arreglarlo, tiene que **bajar de calidad**, no quedarse quieto.
- Lo que se ve y es alto tiene que chocar: si añades tejados o torres, mira `next/cubiertas.js`.

## Las 12 técnicas y dónde van
| Técnica | ¿La tiene el juego? | Mínima | Baja | Media/Alta | PC Ultra/RTX |
| --- | --- | --- | --- | --- | --- |
| Ruido procedural | sí (`pueblo`, `cielo`, `hierba`) | poco | sí | sí | sí |
| Mapa de normales | sí (personas, coches) | no | no | sí | sí |
| Mapa de rugosidad | sí (coches) | no | coches | sí | sí |
| Oclusión ambiental | sí (`imagen.js`) | mancha bajo cada cosa | mancha | sí | sí |
| Sombras direccionales suaves | sí | no | no | 1024 px | hasta 4096 px |
| Dispersión subsuperficial (contraluz) | **no** | no | no | no | por hacer: banderas y hojas |
| Reflexión en agua y suelo mojado | sí, en pantalla; no planar | no | solo mojado | sí | sí |
| Cáusticas | **no** | no | no | no | por hacer: piscina y buceo |
| Borde Fresnel | sí (coches, cristales) | poco | sí | sí | sí |
| Niebla volumétrica | bruma y rayos de sol | niebla simple | bruma | sí | sí |
| Resplandor emisivo | sí (neón, faros, nitro) | sin halo | sí | sí | sí |
| Tonos ACES | sí | sí | sí | sí | sí |

En móvil barato, cada pasada a pantalla completa cuesta más que cien coches: por eso «Mínima» dibuja directo, sin pasadas.
