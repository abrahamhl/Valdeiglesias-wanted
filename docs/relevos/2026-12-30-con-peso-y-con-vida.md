# 2026-12-30 · con peso, con vida y con sitio (app 0.14.0)

**Quién:** Abraham + Claude Code · **Rama/PR:** `claude/sleepy-ptolemy-1xclyy`, PR #2 (borrador) · **Estado:** hecho

## Qué se quería
Arte menos infantil, animaciones y golpes creíbles, coches que giren y suenen a lo suyo, escalar con botón, disparar desde el aire, farmear en la cantera al estilo LEGO Fortnite y misiones que enseñen los sitios.

## Qué está hecho y comprobado
Detalle por archivo en `docs/next.md`, «Con peso, con vida y con sitio».
- Paredes del revés del pueblo: 1.924 corregidas en `bldGeom` (foto antes y después de la misma esquina).
- Atropellos medidos en el juego: 2 m a 20 km/h, 5 m a 50 y 10 m a 85, con rebote. 90 choques contra paredes sin atravesar ninguna.
- En móvil: escalar casa, risco y Pared del Almodón enteros; misiles del helicóptero y del caza; primer día y las cuatro misiones de rumores hasta el final.
- Primer coche regalado en partida nueva: aparece, se monta y anda.
- Ray tracing: dibuja plaza, Marquesina de noche y mansión sin errores (en un ordenador sin gráfica: sirve para ver que sale bien, no para medir fluidez).
- `npm run test:humo` normal y `--movil`, lint, typecheck y vitest en verde.

## Qué falta, en orden
1. Medir fotogramas por segundo en un ordenador y un móvil de verdad.
2. Bajar las texturas de «medio» (unos 980 MB contra un tope de 700; ya pasaba en la 0.13.0).
3. Escuchar los motores y turbos nuevos con cascos: aquí solo se han medido en números.
4. Siguiente bloque propuesto: policía jugable con cámaras; después comercio y deudas entre jugadores, y chat.
5. Que Said publique las reglas de la base de datos (`cd nube && npx firebase-tools deploy --only database`).

## Decisiones de la persona
Encargo de Abraham del 30-12. Decidido por la IA y pendiente de su visto bueno: solar y primer coche regalados, casa básica por 60 de piedra y 40 de madera, las cuatro misiones inventadas, meteorito y procesión de velas, y la cantera en el borde del mapa que mira a Cadalso (el pueblo real queda fuera).

## Cuidado con
- `bldGeom`: la referencia de `face()` tiene que estar dentro de la casa y pegada a la pared, no en su centro.
- `consistorio.js` se apoya en la caja del Ayuntamiento de `game.js`: si se mueve una, mueve la otra.
