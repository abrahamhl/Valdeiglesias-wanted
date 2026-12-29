# 2026-12-29 · modo limpio, coche con GPS y robo, éxitos

**Quién:** Abraham + Claude · **Rama/PR:** `claude/sleepy-ptolemy-1xclyy`, PR #2 · **Estado:** hecho, falta jugarlo en teléfonos

## Qué se quería
Que quien juegue no vea ninguna referencia a drogas, con un lado oscuro opcional y en secreto. Que el coche se quede donde lo dejas, te lo puedan robar y lo localices si antes le pusiste GPS. Muchos éxitos para distintas maneras de jugar.

## Qué está hecho y comprobado
- Modo limpio por defecto en Next y puerta secreta de ida y vuelta (`tests/next-limpio.test.ts`; probado en el juego recorriendo personajes y tiendas).
- Coche: aparcar, GPS, robo, ladrones, recuperarlo y sacarlo del depósito, probado de principio a fin en el juego.
- 71 éxitos en la aplicación «Éxitos» del móvil; 3 son del lado oscuro.
- Cómo funciona todo: `docs/next.md`, «Modo limpio, coche y éxitos».

## Qué falta, en orden
1. Decidir qué se hace con el casino, las apuestas y el alcohol.
2. Comercio, dealer y deudas entre pueblos.
3. Cámaras y policía jugable.
4. Chat con bloqueo, silencio y denuncia, y encuentros.
5. Robo de coches entre jugadores de verdad: necesita reglas nuevas en la base de datos.

## Decisiones de la persona
- El juego no es para mayores de 18. El lado oscuro es opcional y secreto.
- El coche no se pierde para siempre.
- El repositorio privado se crea más adelante.

## Cuidado con
- Un texto nuevo sobre drogas se oculta solo, pero la prueba tiene que seguir en verde.
- «Tengo 18 años» es una declaración. Para una tienda de aplicaciones hay que contestar el cuestionario de edad con todo lo que lleva la app, también lo escondido.
- La firma de Android y su clave no se suben nunca.
