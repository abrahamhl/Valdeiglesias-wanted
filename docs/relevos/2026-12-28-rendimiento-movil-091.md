# 2026-12-28 · rendimiento del móvil (0.9.1) y choque con la iglesia

**Quién:** abrahamhl + Claude · **Rama/PR:** `rendimiento-y-mandos`, PR #1 · **Estado:** hecho en código; falta probarlo en un móvil real

## Qué se quería
El juego seguía injugable por el lag en el móvil. Quitar lo pesado que no suma a la diversión, cargar mejor el mapa, y que el ala delta no atraviese la iglesia.

## Qué está hecho y comprobado
Medido con `npm run coste -- minimo` (nuevo), mismo script antes y después:

| Calidad mínima | Antes | Ahora |
| --- | --- | --- |
| Triángulos en la calle | 302 mil | 210 mil |
| Texturas | 582 MB | 295 MB |
| Mallas | 551 MB | 276 MB |
| Preparación (en este equipo) | 24 s | 10-12 s |

Causas encontradas:
1. **El pueblo no se troceaba.** El juego borra los vértices al subirlos; si Next llegaba tarde, se pintaban enteras cuatro mallas (650.000 triángulos). Ahora esperan en `__guardaMallas` hasta que acaba `tijera.js`.
2. **El regulador se rendía.** Si bajar resolución y vista no bastaba, `ritmo.js` se quedaba fijo y no bajaba nunca de calidad. Ahora baja tras tres medidas por debajo de 24 por segundo.
3. **Calidad mal elegida.** Mali-G57, Adreno 61x y móviles de 4 GB empezaban en «Baja». Ahora en «Mínima». La calidad guardada en el móvil se olvida una vez.
4. **Balcones y rejas:** 316 MB. En móvil solo se hacen las caras que se ven.
5. **Se subía todo en la portada**, también interiores y sitios a kilómetros. Ahora, lo que está a menos de 260 m; los sitios, a menos de 420 m.

Recortado en calidad mínima: fotos y piel de los vecinos a menos resolución, árboles buenos a 20 m, mobiliario y rejas más cerca, sin antenas. No se ha borrado ningún sitio, misión ni archivo.

Iglesia: los muros chocaban hasta 14 m y el tejado sube a 23; al posarse, el ala delta bajaba al suelo por dentro. `next/cubiertas.js` guarda la altura visible de iglesia, castillo, plaza de toros y ermita del Rosario. 752 vuelos simulados contra la iglesia con ala delta, avioneta, helicóptero y caza: ninguno la atraviesa. Traje y paracaídas usan la misma comprobación, sin esa simulación. Ya se puede aterrizar en tejados.

Pasan lint, tipos, 212 pruebas y las tres pruebas de humo.

## Qué falta, en orden
1. Probar la 0.9.1 en un móvil real. Aquí no hay gráfica: los fotogramas por segundo no se han medido.
2. Tirones al conducir en PC (24-30 en la última medida): sin tocar.
3. Terminar el vídeo y las capturas de Steam. Pausado hasta que el rendimiento esté confirmado.
4. Contraluz y cáusticas en PC: las dos técnicas de la lista que el juego no tiene.
5. La torre de parkour (34 m) se puede atravesar volando.

## Decisiones de la persona
- Quitar lo pesado que no sume a la diversión. Se ha bajado por calidades, sin borrar contenido.

## Cuidado con
- Las cifras de «Mínima» del relevo anterior y del PR eran la mitad de las reales: contaban fotogramas que se saltan por ir a 30.
- Reglas y topes: `.claude/skills/rendimiento-y-graficos/SKILL.md`.
