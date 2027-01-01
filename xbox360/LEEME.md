# Valdeiglesias Wanted para Xbox 360

Versión propia para la consola, en C y con [libxenon](https://github.com/Free60Project/libxenon) (libre). El pueblo, los coches, la gente, los sonidos y la física salen del juego de verdad; el motor es nuevo porque la consola no puede ejecutar JavaScript ni WebGL.

## Jugar (persona)
1. **La consola tiene que estar preparada para programas caseros** (RGH o JTAG, con XeLL). Una consola de fábrica no lo ejecuta, ni desde USB ni desde ningún sitio.
2. Memoria USB en **FAT32**. Copia en la raíz `xenon.elf` y la carpeta `valdeiglesias` (con `valde.dat` dentro).
3. Con la consola apagada, conecta la memoria y enciende con el **botón de expulsar**: arranca XeLL, que busca `xenon.elf` en la memoria.
4. Mando por cable o inalámbrico. Se guarda solo en `valdeiglesias/partida.bin`.

| A pie | En coche |
| --- | --- |
| Palanca izquierda: andar · derecha: mirar | Palanca: girar |
| A correr · X saltar | RT gas · LT freno y marcha atrás · A freno de mano |
| Y subir al coche | LT+RT hacer rueda · Y bajar |
| Back mapa · Start pausa | Back mapa · Start pausa |

## Qué trae y qué no
- **Sí:** 1,1 × 1,1 km del casco (castillo, iglesia, ayuntamiento y plaza de toros), andar y conducir, 6 coches, tráfico, vecinos, choques, 3 encargos contrarreloj con dinero, mapa, guardar y motores grabados de verdad.
- **Aún no:** historia, policía, armas, interiores, casas, monte transitable y online.

## Seguir programando (Antigravity u otra IA)
| Archivo | Qué es |
| --- | --- |
| `exporta.mjs` | Abre el juego y saca `valde.dat` y `sitios.json` |
| `fuente/juego.c` | El juego entero, sin nada de la consola |
| `fuente/fisica.h` | Conducción, caja de cambios y turbo, iguales que en `next/` |
| `fuente/consola.c` | Lo único que toca libxenon: pantalla, mando, sonido y USB |
| `fuente/pc.c` | La misma pantalla hecha a mano, para ver fotos sin consola |
| `fuente/prueba.c` | Un conductor automático que se pasa los encargos |
| `fuente/sombras.h` | Sombreadores ya traducidos del ejemplo `cube` de libxenon |

```
node --max-old-space-size=6000 xbox360/exporta.mjs xbox360/salida     (2 min; datos, unos 113 MB)
xbox360/compila.sh xbox360/salida                                    (necesita Docker; deja xenon.elf)
node xbox360/prueba-fisica.mjs                                       (la física de C contra la de JavaScript)
gcc -O2 -w -o prueba xbox360/fuente/prueba.c -lm && ./prueba xbox360/salida/valde.dat carpeta-de-fotos 900
```
**Antes de dar un cambio por bueno:** las cuatro órdenes bien y 3 encargos de 3. Lo nuevo del juego va en `juego.c`, para que se pueda probar sin consola.

Cosas que no se ven a la primera:
- Los sombreadores vienen traducidos y no hay traductor libre en el contenedor. Color = textura × (constante de luz · normal). La luz va horneada en `normal.x`. Sin niebla.
- `valde.dat` va en big-endian. El programa de PC lo da la vuelta al leer.
- Límite por dibujo: 65.535 índices. Ahora se ven como mucho unos 630 dibujos y 330.000 triángulos en el centro.

## Qué está probado
- Compila con el contenedor `free60/libxenon`.
- El juego (no la capa de consola) corre en un procesador PowerPC simulado y el conductor automático completa los encargos.
- **Sin probar en una Xbox 360 de verdad:** imagen, mando, sonido, velocidad y lectura del USB. Si se queda en negro, una foto de la última línea que salga en pantalla dice dónde se paró.
