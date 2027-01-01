# 2026-12-29 · conducción, móvil y PC a la vez, tanque, patrocinio

**Quién:** Abraham + Claude · **Rama/PR:** `claude/sleepy-ptolemy-1xclyy` (sale de `rendimiento-y-mandos`) · **Estado:** hecho lo probado abajo, falta lo de la lista

## Qué se quería
Quitar la pose en cruz, conducción creíble, sonido menos enlatado, reaparecer donde se dejó, menos tirones, saltar con Espacio, mejor apuntado, nombres y cuerpos que casen, mejores gráficos, sitios útiles que se puedan patrocinar, tanque y destrucción, y jugar a la vez en móvil y ordenador.

## Qué está hecho y comprobado
- Pose: `node scripts/pose-vehiculos.mjs`, los 12 casos bien. Bajo el paracaídas, manos en los mandos.
- Misma cuenta en dos aparatos: `npm run test:aparatos` y `npm run test:rules`, con emuladores.
- Tanque, boquetes y casas que se derrumban sin tocar a la vecina: capturas en PC y móvil.
- Parque comercial, vallas y app Sitios: `docs/patrocinio.md`.
- Fotos subidas fuera del hilo del juego. Andando, con `perf-tirones`, de 17 tirones a 7 (una pasada). **Conduciendo, igual que antes: 20 y 21.**
- `test:humo`, `test:humo -- --movil`, `test:next`, `coste -- minimo|bajo`: bien.

## Qué falta, en orden
1. Said publica las reglas: `cd nube && npx firebase-tools deploy --only database`. Hasta entonces la partida se junta bien, pero los dos aparatos de una cuenta no se ven entre sí.
2. Probar en un móvil y un PC con gráfica de verdad. Aquí no hay.
3. Tirones conduciendo: mirar lo que pasa dentro de `img` al entrar en zona nueva y las subidas de 4 MB.
4. Fachadas: más variedad de puertas y ventanas. Los materiales ya son escaneados y libres; lo que canta es la repetición.
5. El tanque es sencillo de forma: se puede cambiar por un modelo libre.
6. Permiso de los negocios reales que ya salen, antes de cobrar a nadie.

## Decisiones de la persona
- Pidió texturas de Google Maps. No se han copiado: sus condiciones no lo permiten. Panoramax (libre) solo tenía 2 fotos en el centro. Vía limpia: fotos propias de las fachadas.
- Por confirmar: puntas de velocidad nuevas, precios y quién se anuncia, y si se recogen datos de audiencia.

## Cuidado con
- `derribo.js` escribe en la memoria de la gráfica. Si alguien marca `needsUpdate` en la malla del pueblo, las casas caídas reaparecen.
- La V ya no salta: pega o dispara.
- `cloudPush(true)` pisa la nube: solo para muerte permanente y elegir partida a mano.
