# 2026-12-29 · guerra de los pueblos, fincas, luz mediterránea, armas y estrategia

**Quién:** Abraham + Claude · **Rama/PR:** `claude/sleepy-ptolemy-1xclyy`, PR #2 del fork · **Estado:** hecho lo probado abajo; falta probar con gente y con aparatos reales

## Qué se quería
Que los pueblos pequeños puedan conquistar San Martín, jugar entre hermanos visitando y saboteando fincas, policía reconocible, protagonista con estilo Ismajaki, mejor imagen y armas, más anuncios, y saber qué potencial y protección tiene el juego.

## Qué está hecho y comprobado
- Conquista, fincas, sucesos, lancha, helicóptero, mecánico en casa y cargadores: probados en el juego con guion y captura. Las fincas, con un amigo **simulado**.
- Reglas de la base de datos: `npm run test:rules`.
- `test:humo` en ordenador y móvil: 54 interiores y 42 misiones, sin errores.
- `coste -- minimo` y `-- bajo`: dentro. `-- medio`: 1.019 MB de texturas, tope 700. Ya eran 996 en la versión de partida.
- Antigravity 0.8 y 0.9: no falta ningún commit de `main`, `rendimiento-y-mandos` ni `valdeiglesias-next`.

## Qué falta, en orden
1. Said publica las reglas: `cd nube && npx firebase-tools deploy --only database`. Sin eso, barrios y fincas compartidos no van por internet.
2. Probar con dos cuentas de verdad, un móvil y un ordenador con gráfica.
3. Llevar esta rama al repositorio de Ismael: PR desde el fork.
4. Bajar las texturas en calidad media.
5. Decidir lo de `docs/estrategia.md`: acuerdo entre los tres, licencia, repositorio privado o público.
6. Avisos de finca con la app cerrada: hace falta un servidor de notificaciones. Hoy se avisa al entrar o si se está jugando.

## Decisiones de la persona
- Prioridad a la conquista por Pelayos, Cadalso y El Tiemblo.
- El repositorio principal es el de Ismael; el de Abraham, para investigar.
- Por confirmar: que R recargue (con el cargador lleno sigue cambiando de arma).

## Cuidado con
- Compra de la lancha y el helicóptero por la Policía Local: **sin confirmar**. No anunciarlo como cierto.
- No hay LICENSE a propósito: lo deciden los tres autores.
- `poda.js` esconde lo que está lejos. Lo que se mueva y cuelgue de la escena necesita `userData.nxP`.
