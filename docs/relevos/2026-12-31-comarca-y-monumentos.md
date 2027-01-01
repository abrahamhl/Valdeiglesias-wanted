# 2026-12-31 · Comarca, monumentos por dentro y vida en el monte

**Quién:** Abraham + Claude · **Rama/PR:** `claude/sleepy-ptolemy-1xclyy`, PR #2 · **Estado:** hecho, app 0.17.0

## Qué se quería
Que romper tenga estrategia sin destrozar el casco, una finca en la ladera, acampar, máquinas, monumentos con interior e historia, y los pueblos de alrededor unidos por caminos.

## Qué está hecho y comprobado
- Las cuatro misiones de la Estrella y las cuatro de los pueblos, jugadas enteras con guion. La compraventa, la rotura del cristal y la contrarreloj, también.
- 379 puertas exteriores revisadas. No se llegaba al depósito municipal ni a la puerta sin rótulo: arregladas.
- Los tres finales y la multa en la puerta del Ayuntamiento.
- APK (código 21) y ZIP de PC abiertos desde el paquete ya extraído, sin errores.
- Lint, tipos y 393 pruebas. Humo del juego normal y de Next, en ordenador y móvil. `test:aparatos`: todo bien.
- `coste -- minimo` dentro. `-- bajo`: tres de cuatro medidas dentro; la otra, 322 dibujos de 320. `-- medio` se pasa en texturas (867 MB de 700), como en versiones anteriores.

## Qué falta, en orden
1. Ubicación exacta de la finca de la ladera: la dice Abraham.
2. Fotos del interior del Ayuntamiento para rehacerlo.
3. Texturas de la calidad media.
4. Probar en teléfonos de verdad y con dos cuentas reales.
5. Said: publicar las reglas (`cd nube && npx firebase-tools deploy --only database`).

## Decisiones de la persona
- Los negocios no se rompen, para poder ofrecer publicidad.
- Sin nombres de gente real. Casinos fuera. Lado oscuro opcional.

## Decisiones de la IA, por confirmar
- Pueblos resumidos y recolocados junto al borde, para no cargar el móvil.
- El camino largo a El Tiemblo se descartó: caía fuera del terreno detallado.

## Cuidado con
- Lo avisado en `docs/next.md`: límites del mapa, salas con `tarde` y el cuarto dato de `collideCircle`.
- Sin comprobar jugando a mano: la dificultad de las peleas y los trayectos enteros entre pueblos.
