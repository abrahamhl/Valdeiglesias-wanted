# 2026-12-27 · rendimiento y mandos del móvil (Next)

**Quién:** Abraham + Claude · **Rama/PR:** `rendimiento-y-mandos` (sale de `pulido-next-08`, con `main` ya juntado) · **Estado:** hecho; falta jugarlo en el S21 FE y en el PC

## Qué se quería
Que el juego no dé tirones ni tarde al cargar, sobre todo en la mansión, conduciendo y volando. Y mandos de móvil como los de cualquier juego de móvil, con el joystick de timón en los aviones.

## Qué está hecho y comprobado
Medido con `scripts/perf-tirones.mjs`, el mismo medidor antes y después. **La máquina no tiene tarjeta gráfica: mide el trabajo del procesador, no los FPS reales.** Hay un 10-30 % de variación entre pasadas.

Tirones de más de 33 ms (y milisegundos perdidos en ellos):

| Tramo | Móvil antes | Móvil ahora | PC RTX antes | PC RTX ahora |
|---|---|---|---|---|
| Andar | 25 (1320) | 5 (227) | 36 (2302) | 27 (872) |
| Conducir | 33 (1587) | 11 (323) | 56 (2705) | 38 (1205) |
| Mansión | 9 (304) | 4 (111) | 8 (303) | 4 (104) |
| Entrar en locales | 15 (994) | 2 (98) | – | – |
| Volar | 3 (169) | 2 (58) | 9 (272) | 3 (86) |
| Caza | – | – | 5 (197) | 3 (118) |

Memoria en el móvil, según el tramo: de 775-940 MB a 617-719 MB. En PC sube unos 100 MB en vuelo y mansión.

Causas encontradas y arreglo:
- **En el móvil la preparación de la portada no servía:** `tijera.js` fallaba con las mallas ya soltadas de la memoria y se paraba todo lo demás. Ahora las salta, y cada paso va aparte.
- **Los sombreadores se compilaban con otras luces que las del juego:** 83 programas se volvían a compilar al empezar (ahora 24). `imagen.calienta` compila como en la calle y como en un local. Todas las luces de los locales van sueltas en la escena, para que siempre cuenten lo mismo.
- **Fotos y mallas subían de golpe a la gráfica:** ahora pasan por una cola con tope por fotograma (`next/subidas.js`).
- **Sitios lejanos** (mansión, romería…) se construían al acercarse: se levantan en la portada (`sitio.adelanta`).
- **Hierba, bosque y comarca** se rehacían enteros al moverse: ahora por partes, y en el aire menos veces.
- **Retratos de quien habla:** el dibujo (unos 100 ms) va en un hilo aparte.

Mandos (`next/tactil.js`, un solo sitio con tablas de posiciones):
- **Coche:** freno, freno de mano y gas en fila. Al deslizar el dedo del gas al de mano se pisan los dos: derrape.
- **Avión:** joystick de palanca (adelante baja, atrás sube), gas y freno a la derecha, sin ▲▼. **Helicóptero:** joystick inclina, y subir y bajar a la derecha. **Ala delta:** solo joystick.
- **Disparar desde el caza, el helicóptero de guerra y el hidroavión:** en el móvil el botón estaba escondido.
- **A pie:** pegar o disparar, grande; alrededor saltar, correr, apuntar y arma. Estirando el joystick se corre.
- Comprobado con toques simulados a 800×360 y 390×844: ningún botón se pisa.

Pasan: lint, tipos, 200 pruebas, humo (ordenador, móvil y Next) y `comprobar -- --rapido`.

## Qué falta, en orden
1. Jugarlo en el S21 FE y en el PC con la RTX 3060.
2. APK nueva: aquí no hay Android SDK ni la clave de firma. `npm run app:android` donde se hizo la anterior.
3. En PC, conducir y andar siguen siendo los peores tramos: 38 y 27 tirones en la prueba.
4. La versión nativa de Godot no está en el repo y no se ha tocado.

## Decisiones de la persona
- Pidió el orden de los botones y el joystick como timón. **Por confirmar** (las tomó la IA):
  - Si se pulsa JUGAR antes de estar listo, sale «PREPARANDO n %», 12 s como mucho.
  - Se quitó la luz añadida a cada sala en 0.8: cambiaba el número de luces y recompilaba todo.
  - Caras y ropa de los vecinos a 512 px en el móvil (antes 1024).
  - Vuelve el botón de apuntar en Next, que `main` había quitado.
  - En Ajustes: «Correr al estirar el joystick» (puesto) y «Avión: joystick hacia arriba sube» (quitado).

## Cuidado con
- Una luz nueva en un local va suelta en la escena (`g.scene.add`) con x > 3200. Dentro de un grupo que se esconde cambia el número de luces y vuelve el tirón.
- Para mover un botón del móvil, tocar solo las tablas de `next/tactil.js`.
