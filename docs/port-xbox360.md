# Llevar Valdeiglesias Wanted a Xbox 360

Guía para la IA que lo haga (Antigravity u otra). Es un juego **aparte**: no toca la versión de móvil, navegador ni PC.

## Lo primero que hay que saber
- **No se puede convertir el juego tal cual.** Está escrito en JavaScript y dibuja con WebGL, y la consola no tiene ninguno de los dos. Hay que escribir un motor nuevo en C o C++ y darle los datos de este.
- **Tiene 512 MB de memoria** para todo, también la gráfica. En calidad Mínima el juego ya usa unos 283 MB de texturas y 276 MB de mallas, así que hay que cargar el pueblo por trozos.
- **Para probarlo en la consola** hace falta una preparada para programas caseros. El kit oficial de Microsoft no es libre: no lo descargues de sitios dudosos ni lo metas en el repositorio.
- **Sin confirmar:** qué herramientas libres funcionan hoy. Mira primero si [libxenon](https://github.com/Free60Project/libxenon) sigue vivo y compila. Si no, para y dilo antes de escribir nada.

## Punto de partida
- Versión 0.20.0: commit `9edb96b862c8d337d88af1a23a0e724e30b43384`. La 0.21.0 es la última de la rama `claude/sleepy-ptolemy-1xclyy`.
- Lee `AGENTS.md` y, para cada sistema, su apartado de `docs/next.md`. No leas `game.js` entero: usa `npm run -s mapa`.

## Qué se aprovecha
| Parte | Dónde | Qué hacer |
| --- | --- | --- |
| Calles, casas y relieve | `data.json`, `next/comarca/` | Partir en casillas y pasar a binario |
| Coches y gente | `next/coches/*-m.glb`, `next/gente/*.glb` | Vienen comprimidos (meshopt): descomprimir y pasar a un formato propio |
| Edificios de Blender | `next/obras/`, `scripts/blender/` | Volver a exportar con menos triángulos |
| Texturas | `tex/`, `next/**/*.webp` | Pasar a DXT1 o DXT5, a 256 o 512 píxeles |
| Reglas de conducir | `next/fisica.js`, `next/ruedas.js` | Son cuentas sin gráficos: se traducen casi línea a línea |
| Historia y frases | `historia/`, `next/cronica.js`, `STORY` en `game.js` | Sacar a un archivo de datos |
| Pruebas | `tests/` | Dicen qué debe salir de cada regla: tradúcelas también |

No se aprovecha: el dibujo (Three.js), las pantallas (HTML y CSS), las cuentas, la nube ni el online.

## En qué orden
1. Un programa que arranque en la consola, pinte un cubo y lea el mando.
2. El casco del pueblo, sin gente, andando con cámara en tercera persona.
3. Un coche con las reglas de `fisica.js`. Compara sus números con los de `tests/next.test.ts`.
4. Diez vecinos y cinco coches a la vez, a 30 imágenes por segundo.
5. La primera misión entera, guardar y cargar.
6. El resto del mapa, por trozos. Solo entonces, más misiones.

Cada paso se da por hecho cuando funciona **en la consola**, con un vídeo. Un emulador vale para ir probando, no para terminar.

## Reglas
- Nada sacado de los GTA ni de otros juegos: ni código, ni modelos, ni sonido.
- Las licencias de lo que se use están en `CREDITOS.md`. Lo nuevo se apunta allí.
- Repositorio o rama aparte. Las decisiones las toma la persona.
