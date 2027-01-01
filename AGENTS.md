# Valdeiglesias Wanted · guía corta para cualquier IA

Juego 3D estilo GTA de San Martín de Valdeiglesias. Se juega en el navegador, móvil y ordenador.
Web: https://valdeiglesias.saiid.es (sirve `main`: **lo que entra en `main` se publica**).
Trabajan Ismael, su hermano y Said, cada uno con su IA. Decide siempre la persona; la IA propone, explica y prueba.

## Al empezar
1. `git pull origin main`.
2. Lee el último relevo: `ls docs/relevos | tail -3`. Dice qué quedó a medias.
3. Abre solo lo que toque tu tarea (tabla de abajo). **No leas `game.js` entero**: son 14.000 líneas.

## Encontrar cosas en `game.js` sin leerlo (necesita `npm ci` una vez)
```
npm run -s mapa -- bloques          bloques y sus líneas
npm run -s mapa -- quien openDlg    dónde está, quién la amplía, quién la usa
npm run -s mapa -- ver openDlg      su código
npm run -s mapa -- busca gasolina   nombres y comentarios
npm run -s mapa -- pisadas          funciones que amplían otros bloques
npm run -s mapa -- libre            siguiente número de bloque y de interior
```

## Qué leer según la tarea
| Tarea | Dónde |
| --- | --- |
| Código del juego, piezas útiles, qué trae cada bloque | `docs/GUIA.md` (busca la palabra, no lo leas entero) |
| Añadir contenido al juego | `.claude/skills/nuevo-bloque/SKILL.md` |
| Va lento, tarda en cargar o quieres añadir un efecto gráfico | `.claude/skills/rendimiento-y-graficos/SKILL.md` |
| Frases y misiones de texto | `historia/LEEME.md` |
| Cuentas, partida en la nube, online | `docs/GUIA.md`, apartados «Partida en la nube» y «Online» |
| Encargos, policía por testigos, fama, vecinos con horario, pelea y sabotaje | `docs/next.md`, «Pueblo vivo» |
| Modo limpio y lado oscuro, coche con GPS y robo, éxitos | `docs/next.md`, «Modo limpio, coche y éxitos» |
| Modo guerrilla: bases, materiales, chatarrería, asaltos y peñas en la sala | `docs/next.md`, «Modo guerrilla» |
| Cantera y material suelto, escalar, misiles, misiones de sitios, primer día, enemigos en corro, choques | `docs/next.md`, «Con peso, con vida y con sitio» |
| Monte, iglesia y castillo, muebles de Blender, armas por piezas, cámara de cine, partida sola o con amigos | `docs/next.md`, «Mapa fiel, calle viva y armas» |
| Leyendas y Gredos, botín por rarezas, casas hechas de piezas, coches de clan | `docs/next.md`, «Leyendas, botín, casas de piezas y coches de clan» |
| Niveles de pared, máquinas, La Ladera, acampar, monumentos por dentro, pueblos de al lado y comercio | `docs/next.md`, «Comarca, monumentos por dentro y vida en el monte» |
| Pantano: osa, miradores, estrellas, platillo, retén de bomberos, maniobras, segunda cantera, batida | `docs/next.md`, «El pantano vivo» |
| Guerra de barrios con IA, controles, guardas, animales, plaza de toros, pesca, villa y tercera parte de la historia | `docs/next.md`, «Dos pueblos y una central» |
| Edificios y piezas de Blender, decorados de misiones, cofres, conducción, puntería, manos al volante, salir de la app, botín en el suelo | `docs/next.md`, «Decorado con peso» |
| Pantalla fácil, camino, consejos, mensajes, tren por dentro, nadar y bucear, trialeras, láminas de carga | `docs/next.md`, «Más fácil, con hilo y con caminos» |
| Mando de consola, créditos, edición de tienda, motores grabados, hacer rueda, vinilos, figuras de avión, coches exclusivos, jugador automático | `docs/next.md`, «Con mando y con motor» |
| Steam, cobrar y lo legal | `docs/steam.md` |
| Rincones, planos de edificios, cochera municipal, La Caja, choques, lo especial de cada día | `docs/next.md`, «Reformar el pueblo» |
| Next: coches, taller, casas, amigos, app de Android | `.agents/skills/next/SKILL.md` y `docs/next.md` |
| Potencial, licencias y colaborar con otros juegos | `docs/estrategia.md` |
| Hacia dónde va el juego: pueblo compartido, misiones de equipo, bosque | `docs/plan-1.0.md` |
| Versión de Unreal para ordenador potente, Blender | `docs/gemini-unreal.md` y `unreal/` |
| Versión de Xbox 360 (ya hay una jugable, en C) | `xbox360/LEEME.md` y `docs/port-xbox360.md` |
| Motor de pruebas Babylon | `src/`, `docs/GUIA.md` («Motor nuevo de pruebas») |
| Por qué se decidió algo | `docs/decisiones/` |
| Dejar el trabajo a otro | `.claude/skills/relevo/SKILL.md` |

## Lo que rompe el juego si no lo sabes
- Los bloques **amplían funciones de otros** (`const antes = f; f = () => { antes(); … }`). Antes de tocar una, mira `quien`. `save` la amplían 15 bloques.
- Datos nuevos de la partida: dentro de `save()`/`applySave()`. No cambies el nombre de los que ya existen: hay partidas guardadas.
- Modelos `.glb` siempre con `GLB.load(...)`. Nada de `renderer.setPixelRatio`: usa `applyQuality()`.
- En cada fotograma no crees listas ni funciones; para el HUD, `setHTML(el, html)`.
- No escondas un objeto del que dependa otro visible, ni leas los vértices del pueblo después de dibujarlo (en móvil se sueltan de la memoria).
- Si cambias la lista `CORE` de `sw.js`, sube el número de `CACHE`. Si cambias un archivo de `lib/`, cámbiale también el nombre.
- Las ventanas a pantalla completa que deban parar el juego van en `isPaused()`.
- Recursos de fuera: solo con licencia libre y apuntados en `CREDITOS.md`. Nada sacado de los GTA (ni código, ni modelos, ni audio).

## Antes de subir
```
node -e "new Function(require('fs').readFileSync('game.js','utf8'))"
npm run lint && npm run typecheck && npm test
npm run test:humo                 (unos 2 min: todos los interiores y misiones)
npm run test:humo -- --movil      (si tocas mallas, mandos o HUD)
```
Para dar algo por terminado: `npm run comprobar` pasa todo lo anterior y revisa ordenador, móvil, iPhone y Android (`-- --rapido` para ir probando).
La prueba de humo no mira si algo queda feo o tapado: abre el juego y míralo.
Si Chromium no está donde lo busca Playwright: `CHROMIUM=/ruta/al/chromium npm run test:humo`.
Rama corta, commits en español, Pull Request y esperar a que GitHub salga en verde.

## Al terminar
Si dejas algo a medias o has decidido algo importante, escribe un relevo en `docs/relevos/` (un archivo nuevo por sesión, nunca edites el de otro).
