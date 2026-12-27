# 2026-12-27 · optimización, una sola mirilla, botones y noche

**Quién:** Ismael + Claude · **Rama/PR:** `optimizacion` · **Estado:** hecho

## Qué se quería
Botón de apuntar sin emoji, que los botones no se monten unos encima de otros, una sola cruz al apuntar (salían dos), la noche
algo más clara y un repaso de rendimiento de todo el juego (gráficos, tráfico, peatones).

## Qué está hecho y comprobado
- Mirilla: en Next se queda la suya (`#nxMira`) y se mueve a donde apunta el arma, roja si hay alguien a tiro (`updMira51`).
  Si Next deja de enseñar la suya (como hace la rama de Next 0.8 a pie), sale la del bloque 49. Captura en móvil y ordenador.
- Botón APUNTAR (sin emoji) dentro de `#btns` en el juego normal, al final del cuadro: no se solapa (comprobado midiendo los
  rectángulos de todos los botones y del HUD en un móvil apaisado de 844×390). En Next no se crea.
- Móvil apaisado bajo (≤ 430 px de alto): botones a 56 px; antes, con arma, la fila de arriba pisaba la barra de gánster.
- Noche: exposición del juego `.7 + .36·noche` (antes .22) y más luz de relleno (también se nota en Next). Los archivos de
  `next/` no se tocan: son del hermano de Ismael (decisión de Ismael).
- Rendimiento (swiftshader, `node scripts/perf-juego.mjs --raiz=…`, antes → después):
  - Juego normal: 461 → 378 órdenes de dibujo quieto, 475 → 395 conduciendo; en el móvil 367 → 257. Basura en memoria por
    fotograma 775 → 330 KB (la mayor parte salía de leer `c.x` de coches de formas distintas en las comprobaciones de
    todos contra todos: ahora `POSC`). En el castillo, 3,66 → 1,85 millones de triángulos sin cambio visible (capturas comparadas).
  - Next: el trabajo del juego por fotograma baja de 2,1 a 1,3 ms (lo de los coches es común).
- `npm run lint`, `typecheck`, `vitest`, `test:humo` y `test:humo -- --movil` en verde.

## Qué falta, en orden
1. Probarlo en un móvil de verdad de noche y decir si hay que subir o bajar la luz.

## Decisiones de la persona
- Lo que hace su hermano (Next, PR #53) manda: si algo choca, se queda lo suyo y se quita lo de este PR. Este PR se junta
  después del #53, comprobando que todas sus líneas siguen igual (con #53 tal y como estaba el 27/12: 1.896 líneas suyas, ninguna pisada).

## Cuidado con
- La rama `valdeiglesias-next` (PR #53, Next 0.8) toca las mismas zonas: el bloque 49 (`updAim49`), el choque entre coches
  en `update` y `chooseNext`. `chooseNext` y `updAim49` se han dejado como estaban para que choque lo menos posible; al juntar,
  quedarse con lo de las dos (en el choque entre coches, las líneas nuevas de Next van dentro del bucle que ahora usa `POSC`).
- `edgePos()` devuelve siempre la misma lista: léela en el momento, no la guardes.
- `PODA51` usa `layers` (como `next/poda.js`), no `visible`.
