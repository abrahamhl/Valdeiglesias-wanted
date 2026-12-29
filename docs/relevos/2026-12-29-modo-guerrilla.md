# 2026-12-29 · modo guerrilla

**Quién:** Abraham + Claude · **Rama/PR:** `claude/sleepy-ptolemy-1xclyy`, PR #2 del fork · **Estado:** hecho y probado con guion; falta probar con gente y con aparatos reales

## Qué se quería
Que San Martín sea un campo de guerrillas: recoger materiales, fabricar, construir y esconder bases, cortar calles, robar camiones, asaltar, reclutar, traicionar y vengarse.

## Qué está hecho y comprobado
- Todo lo de «Modo guerrilla» en `docs/next.md`.
- En el juego, con guion y captura: construir, chocar, subir, derrumbe, talar, picar, saquear un campamento, robar bidones con el camión, asalto a la base y barra en el móvil.
- La sala, con un amigo **simulado**: daño y robo en los dos sentidos, tope del 75 %, unirse a la peña y traicionar.
- Reglas de la base de datos: `npm run test:rules`.

- `coste -- bajo`: dentro. `-- minimo`: va al límite; seis medidas en la Corredera dieron de 208 a 239 mil triángulos (tope 220) y la versión anterior, de 208 a 230.

## Qué falta, en orden
1. Said publica las reglas: `cd nube && npx firebase-tools deploy --only database`. Hasta entonces las bases no se ven entre jugadores.
2. Probar con dos cuentas de verdad en la misma sala.
3. Ajustar costes, vida y botín jugando: los números están juntos al principio de `next/fortin.js`.
4. Hundir de verdad el terreno en las zanjas, si se quiere: hay que tocar la malla del pueblo, y en el móvil no se pueden leer sus vértices.
5. Bajar triángulos en calidad mínima, que ya iba justa.

## Por confirmar con la persona
- Tecla **L** para construir.
- Robo del 50 %, del 75 % en venganza y en traición; 48 horas de plazo.
- Que con el juego cerrado te puedan asaltar en la sala: hoy sí; se aplica al volver a entrar.

## Cuidado con
- La chatarrería está en (-494, 400). El primer sitio elegido pisaba una nave: antes de poner algo, mira también `bGrid`.
- Una pieza con choque guarda en `q.f` cómo quitarse. Si la borras de la lista sin `descarta`, queda un muro invisible.
