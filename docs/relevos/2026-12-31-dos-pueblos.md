# 2026-12-31 · Dos pueblos y una central (0.19.0)

**Quién:** Bude + Claude Code · **Rama/PR:** `claude/sleepy-ptolemy-1xclyy`, PR 2 · **Estado:** hecho, pendiente de que lo jueguen personas

## Qué se quería
Que los sitios sueltos (central, base, plaza de toros, polideportivo, campo) formen parte de la historia y de la partida con amigos; ataques avisados con una IA que pelee con sentido; controles de verdad; seguridad privada; animales; pesca y sitios del campo.

## Qué está hecho y comprobado
- Qué hay y dónde está el código: `docs/next.md`, «Dos pueblos y una central».
- Los cinco capítulos nuevos se completan. Con guiones y atajos: teletransporte entre puntos y obras puestas a mano. En el 21 se pasa el control entero.
- Control en móvil: coche robado, armas en el maletero, alcoholímetro, multa; al acabar devuelve el mando.
- Aviso de ataque y caída del barrio entre dos cuentas distintas: `npm run test:aparatos`.
- Rumores, guardar y volver a cargar, vigías construidos hasta el nivel 3.
- Pruebas: `next-frente`, `next-control`, `next-guardas`, `next-animales`, `next-plaza`, `next-campestre`, `next-contable`.

## Fallos que salieron al probar
- Los burladeros no se veían ni paraban al toro: sus ángulos se calculaban antes de existir la plaza.
- La senda de Canto el Guarro no arrancaba: el sitio no tenía punto en el mapa.
- Mínimo y bajo se pasaban un poco del presupuesto gráfico: recortado, sin subir los topes.

## Qué falta, en orden
1. Jugarlo en móviles de verdad y con amigos de verdad.
2. Dificultad con manos humanas: tomas, controles, penaltis y velada.
3. Heredado: muro crema de la Corredera, hierba sobre losas del castillo, laderas de Gredos repetidas.

## Decisiones de la persona
- Pedido por Bude: todo lo de arriba. De Haití y El Salvador solo se toma la idea de bandas pagadas desde fuera; no salen países, personas ni víctimas reales.
- Por confirmar con Bude: que la mansión morisca sea inventada, y los nombres nuevos.

## Cuidado con
- Los ataques salen solos: en las pruebas, `__next.frente.espera = 1e9`.
- Un control solo se monta a menos de 260 m.
