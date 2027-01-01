# 2027-01-01 · Mando, motores de verdad y un comienzo que se puede jugar

**Quién:** Abraham + Claude · **Rama/PR:** `claude/sleepy-ptolemy-1xclyy`, PR #2 · **Estado:** hecho, app 0.22.0

## Qué se quería
Auditar el juego, seguir un plan y dejarlo jugable de verdad, con Steam como meta. Además: motores con sonido real, coches exclusivos y una versión para Xbox 360.

## Qué está hecho
- Motores con grabaciones CC0, hacer rueda, diez vinilos, figuras de avión y siete coches exclusivos.
- Mando de consola en el ordenador, créditos dentro del juego y edición de tienda sin radios de internet.
- Primeros capítulos: los fallos los encontró `scripts/juega.mjs`, que empieza de cero solo con los mandos. El peor: la primera misión podía no arrancar nunca si llegabas en coche.
- Xbox 360: juego propio en C (`xbox360/LEEME.md`).
- Informe de Steam y de lo legal: `docs/steam.md`.
- Con el jugador automático se han superado los capítulos 1 a 5. Del 6 en adelante no está comprobado jugando.

## Qué falta, en orden
0. Seguir con `node scripts/juega.mjs 30 --cap=5 --rastro` y arreglar lo que salga, capítulo a capítulo.
1. Probar en aparatos de verdad: móvil, mando y Xbox 360. Nada de eso se ha podido probar aquí.
2. Lo legal de `docs/steam.md`: acuerdo entre los tres autores, licencia, coches que recuerdan a modelos reales.
3. Said: publicar las reglas de la base de datos.
4. Pulir: la excavadora tapa la cámara, las laderas de Gredos se repiten, hierba sobre las losas del castillo.

## Decisiones de la persona
- El tamaño de los coches y la cámara no se tocan. Los motores suenan con grabaciones, no calculados.

## Cuidado con
- Los contenedores de `game.js` gastan los números al azar aunque no se pongan: si se quita uno de esos `R()`, se mueve medio pueblo.
- El mando convierte botones en teclas: si cambias una tecla, mira `pad.js`.
