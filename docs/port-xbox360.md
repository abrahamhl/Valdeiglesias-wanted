# Llevar Valdeiglesias Wanted a Xbox 360

**Ya hay una primera versión jugable: está en `xbox360/`.** Empieza por `xbox360/LEEME.md`: cómo se pone en la consola, qué trae, cómo se compila y cómo se prueba. Si tienes trabajo de una versión anterior, compáralo con ella y quédate con lo mejor de cada una, sin rehacer lo que ya funciona.

## Lo que hay que saber
- No se puede convertir el juego tal cual (JavaScript y WebGL): es un motor en C que lee los datos del juego.
- La consola tiene 512 MB para todo. Ahora se usan unos 230.
- Hace falta una consola preparada para programas caseros (RGH o JTAG). El kit oficial de Microsoft no es libre: no lo descargues ni lo metas en el repositorio.
- [libxenon](https://github.com/Free60Project/libxenon) compila hoy con el contenedor `free60/libxenon`. Nada de esto se ha probado aún en una consola de verdad.

## Siguientes pasos, en orden
1. **Arrancarla en la consola** y apuntar qué falla: imagen, mando, sonido, velocidad.
2. Medir los fotogramas por segundo. Si va justa: menos distancia en `juego.c` y texturas DXT1.
3. La primera misión de la historia, con sus diálogos (`STORY` en `game.js`, `npm run -s mapa -- ver STORY`).
4. Policía y búsqueda. Después, interiores.
5. El resto del mapa, por trozos que se cargan al acercarse.

Cada paso se da por hecho cuando funciona **en la consola**.

## Reglas
- Nada sacado de los GTA ni de otros juegos: ni código, ni modelos, ni sonido.
- Lo nuevo de fuera, con licencia libre y apuntado en `CREDITOS.md`.
- No toca la versión de móvil, navegador ni PC. Las decisiones las toma la persona.
