# 2026-12-31 · El pantano vivo (0.18.0)

**Quién:** Bude + Claude Code · **Rama/PR:** `claude/sleepy-ptolemy-1xclyy`, PR 2 · **Estado:** hecho, pendiente de que lo jueguen personas

## Qué se quería
Que el pantano y las Cabreras tengan cosas que hacer: miradores, estrellas, aliens, caza, bomberos, pruebas militares, cantera, la osa, buitres y cabras.

## Qué está hecho y comprobado
- Qué hay y dónde está el código: `docs/next.md`, «El pantano vivo».
- Misiones recorridas con guiones en el navegador: `oso1`, `luz1`, `luz2`, rescate, incendio con autobomba y con helicóptero, noche de maniobras, batida y voladura.
- La pista militar la completa un corredor automático con teclado: 34,7 s de juego.
- `tests/next-pantano.test.ts`.
- Arreglado: en ventana estrecha de ordenador el objetivo de la misión se escribía encima del mapa y del nombre del sitio.
- Arreglado: la calidad media se pasaba de memoria de texturas.

## Qué falta, en orden
1. Que alguien lo juegue en un móvil de verdad y diga si las medallas de la pista son justas.
2. Dificultad de las peleas (maniobras, luz) con manos humanas.
3. Con la ventana muy baja (360 px de alto) un aviso de dos líneas toca el botón amarillo.
4. Heredado: muro crema de la Corredera, hierba sobre losas del castillo, laderas de Gredos repetidas.

## Decisiones de la persona
- Pedido por Bude: oso, cantera, bomberos, militares, caza y estrellas en el pantano.
- Por confirmar con Bude: nombres de los sitios y personajes nuevos.

## Cuidado con
- `cantera` en `main.js` es una fachada de dos canteras: para una concreta, `cantera.todas[i]`.
- El aparato que pilotas se mueve con `aereo.conduce`, no con `aereo.antes`: en las pruebas hay que llamar al primero.
