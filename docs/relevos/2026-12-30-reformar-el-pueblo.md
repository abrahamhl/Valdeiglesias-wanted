# 2026-12-30 · Reformar el pueblo (0.13.0)

**Quién:** Abraham + Claude · **Rama/PR:** `claude/sleepy-ptolemy-1xclyy`, PR #2 · **Estado:** hecho; faltan las reglas de la nube y probar en aparatos reales

## Qué se quería
Quitar los casinos. Edificios vistosos hechos con las propias piezas. Un bucle de supervivencia propio, inspirado en otros juegos. Romper y cuidar el pueblo entre todos. Vehículos municipales para el pueblo que manda. Y que banco, garaje y concesionario sirvan para algo.

## Qué está hecho y comprobado
- Azar fuera siempre: `tests/next-limpio.test.ts` recorre todos los textos, en modo limpio y con el lado oscuro.
- Planos, rincones, La Caja, lo de cada día y choques: `tests/next-pueblo.test.ts`.
- Jugado en el navegador, con capturas: levantar un plano, arreglar un rincón, ingresar, vaciar la cámara, cobradores, subasta, venta, puesta a punto, excavadora contra una obra ilegal, salir despedido.
- Humo de ordenador, móvil y Next sin errores. Reglas de la nube: 18 pruebas contra el emulador (hace falta Java 25).
- Coste: «bajo» dentro. «mínimo» está en el límite y cambia con la gente que pasa: 189–238 mil triángulos en la Corredera (tope 220). La 0.12.0, medida igual, 203–221. «medio» se pasa en texturas (971 MB, tope 700), y la 0.12.0 también (972).

## Qué falta, en orden
1. Said: publicar `nube/database.rules.json` (nodo `l`). Hasta entonces los rincones no se comparten en la sala.
2. Probar en teléfonos reales y con dos cuentas.
3. Bajar las texturas de «medio» y dar aire a «mínimo» en la Corredera.
4. Siguiente bloque: comercio y deudas entre jugadores, policía jugable con cámaras, chat seguro.

## Decisiones de la persona
- Sin casinos por ahora. El sabotaje y el vandalismo son tema central, con policía y vecinos reformando.

## Decisiones de la IA, por confirmar
- El local de apuestas pasa a ser La Caja, un banco inventado. Solo se atracan y sabotean sitios inventados.
- Sin rachas ni castigos por no entrar: los rincones nunca bajan solos de «bien».
- 300 piezas por jugador (eran 140).

## Cuidado con
- No añadas luces por sala: usa `lampara`.
- El valor de un rincón son 7 cifras y las reglas lo comprueban: si cambias `COSAS`, cambia las dos cosas.
