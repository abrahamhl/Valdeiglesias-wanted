# 2026-12-31 · Decorado con peso (0.20.0)

**Quién:** Abraham + Claude Code · **Rama/PR:** `claude/sleepy-ptolemy-1xclyy`, PR #2 · **Estado:** hecho

## Qué se quería
Casas de dinero, plaza de toros y barrios con piezas de Blender de estilo andaluz; más escena en misiones, sucesos y guerrilla. Y corregir lo que falló jugando: coche que salta, puntería, brazos, tirones, cierre al salir de la app y botín que desaparecía.

## Qué está hecho y comprobado
- Detalle en `docs/next.md`, «Decorado con peso».
- Humo en Next, PC y móvil: 69 interiores y 55 misiones sin errores.
- Coste dentro del tope en mínimo, bajo y medio. En mínimo la Corredera varía entre medidas según la gente que pase.
- Mirado en capturas: plaza, mansión, villa, barrios, los cinco decorados, cofres, base, lanchas y helicóptero.
- Disparo desde el coche: 12 de 12 tiros dan, con tres armas, dos cámaras y los dos lados.

## Qué falta, en orden
1. Jugarlo en teléfonos de verdad: aquí no hay gráfica, y ni la fluidez ni la vuelta tras una notificación se pueden medir en serio.
2. Confirmar en qué lado de la plaza de toros está la puerta grande de granito (`plaza.py`).
3. La excavadora aparcada junto a un edificio tapa la cámara en tercera persona.
4. En el patio del castillo tomado, parte de los sacos toca la maceta grande.

## Decisiones de la persona
Pendientes: si vale el nombre Villa Zoraida, dónde se pesca de verdad y quién publica las reglas de la base.

## Cuidado con
- No subir los topes de `coste`: si una pieza nueva se pasa, menos copias en Baja y Mínima (`detalle.js`).
- `web-next/` lo comparten APK y PC: empaquetar uno después del otro.
