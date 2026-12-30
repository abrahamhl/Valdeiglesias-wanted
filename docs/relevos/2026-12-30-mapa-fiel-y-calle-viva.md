# 2026-12-30 · mapa fiel, calle viva y armas (0.15.0)

**Quién:** Abraham + IA · **Rama/PR:** `claude/sleepy-ptolemy-1xclyy`, PR #2 · **Estado:** hecho; falta probarlo en aparatos de verdad

## Qué se quería
Corregir lo que salió al jugar la 0.14.0: coche que volaba, policía rota, tirones, casa fea, monte uniforme, iglesia y castillo poco fieles, calles vacías, menús confusos, más armas y online fácil.

## Qué está hecho y comprobado
- Todo lo de `docs/next.md`, «Mapa fiel, calle viva y armas».
- `npm test`: 337 pasan (18 necesitan emulador). `test:humo`, `--movil` y `test:next`: sin errores. `test:aparatos`: PC y móvil a la vez, todo bien, voz incluida.
- Coste: bajo dentro; mínimo en el límite (una de cuatro medidas se pasó: 249 dibujos de 240, según la gente que pase); medio se pasa en texturas (854 de 700 MB).

## Qué falta, en orden
1. Jugar en un móvil y un PC reales: fluidez, sonido y dos casas con internet distinto. Aquí no hay gráfica, así que los FPS no están medidos.
2. Said publica las reglas de Firebase; sin eso el online nuevo no funciona en la web de verdad.
3. Texturas de «medio»: comprimirlas (KTX2) o soltar interiores lejanos.
4. Probar a mano: portes del lado oscuro, app «Armas» y perder la bolsa al detenerte.
5. Más fachadas distintas, el Ayuntamiento según foto y construirse la casa propia entera.
6. Siguientes bloques: policía jugable con cámaras, comercio y deudas, chat.

## Decisiones de la persona
- Casinos fuera. No es un juego +18; el lado oscuro es opcional y secreto.
- Se mantiene la estética actual, con piezas de Blender.

## Cuidado con
- Las paredes de un barrio faltaron en UNA captura (medio, tras teletransporte, (−85, −507)). No se ha repetido ni se sabe la causa.
- La cámara de cine esquiva coches y casas; falta mirarla en móvil.
- La espadaña con campana ha sustituido al nido de cigüeña. El andamio de la iglesia es invención del juego.
- Las panorámicas de todosobremadrid.com solo se han mirado: tienen los derechos reservados, no copiar nada.
