# 2026-12-29 · pueblo vivo: encargos, policía, vecinos, pelea y sabotaje

**Quién:** Abraham + Claude · **Rama/PR:** `claude/sleepy-ptolemy-1xclyy`, PR #2 · **Estado:** hecho, falta jugarlo en teléfonos

## Qué se quería
Misiones menos intrusivas, con personalidad y ligadas al sitio y a la historia. Vecinos con papel en vez de masa al azar. Golpes con peso. Una policía que tenga sentido (en el monte no viene nadie) y que deje huella según tires al bien o al mal. Negocios y sitios importantes que no se derriben pero se puedan sabotear.

## Qué está hecho y comprobado
- Cómo funciona todo: `docs/next.md`, «Pueblo vivo».
- `tests/next-vivo.test.ts` (16 pruebas), humo de ordenador, móvil y Next, y presupuesto gráfico en mínimo.
- Jugado con guiones: tarjetas en ordenador y móvil, monte sin aviso, testigo que llama y patrullas que llegan, charla con un vecino con nombre, cadena de golpes, sabotaje de la chatarrería y app «Qué dicen».

## Qué falta, en orden
1. Jugarlo en teléfonos y ajustar a mano ritmo, dureza de la policía y daño de los golpes.
2. Encargos con varias partes que crucen personajes; hoy la continuidad está en las frases y la paga.
3. Lo pendiente del relevo anterior: casino y alcohol, comercio y deudas, policía jugable, chat.

## Decisiones de la persona
- Los negocios no se destruyen, se sabotean («saborearse» en el mensaje se entendió como «sabotearse»; por confirmar).

## Cuidado con
- `crime()` en Next no pone estrellas al momento. Una misión que las necesite tiene que usar `setWanted`.
- Las puertas de algunos locales se crean tarde: `echa()` las busca cada 2 s mientras el local esté cerrado.
- El sabotaje es solo para negocios inventados.
