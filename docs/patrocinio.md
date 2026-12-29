# Patrocinio: cómo entra un negocio en el juego

El juego es gratis. Los negocios pagan por aparecer **dentro del pueblo**, en sitios que se usan para jugar, no en anuncios que tapan la pantalla.

## Qué hay para vender hoy
| Hueco | Cuántos | Dónde se cambia |
| --- | --- | --- |
| Valla de carretera | 10 (`VALLAS` en `next/comercio.js`) | `vallas` |
| Garaje, concesionario, inmobiliaria y súper del parque La Garnacha | 4 (`LOCALES`) | `locales` |
| Premio de la caja perdida del reparto (suceso al azar) | 1 | `sueltos.caja` |
| Cuña en la radio de las tres antenas, al escucharlas | 1 | `sueltos.antena` |
| Mecánico del garaje de casa: su nombre y su oferta | 1 | `sueltos.mecanico` |

Un hueco sin vender enseña «Este sitio es tuyo» o la marca inventada del parque. Los bares, clubes y tiendas que ya existen salen en el móvil del juego, app **Sitios**, con ruta. Todavía no tienen ficha de patrocinador.

## Poner o quitar un patrocinador
Solo se toca `next/patrocinios.json`:
```json
"pc_garaje": { "nombre": "Talleres Ejemplo", "lema": "Desde 1980", "oferta": "Revisión gratis enseñando la partida", "fondo": "#14213d", "tinta": "#ffffff", "web": "https://ejemplo.es", "hasta": "2027-06-30" }
```
- `nombre` hasta 28 letras, `lema` 44, `oferta` 90. Colores `#rrggbb`. `web` solo con `https://`.
- `hasta` es el último día contratado: después se quita solo, sin publicar nada nuevo.
- La web lo coge al publicar en `main`. La aplicación de Android y la de Windows llevan el archivo dentro: hay que sacar versión nueva.

## Reglas
1. Lo pagado lleva **«Publicidad»** a la vista. El código ya lo pone; no se quita.
2. Nombre y logotipo, solo con permiso por escrito del negocio.
3. Nada de tabaco, alcohol como reclamo, apuestas ni crédito rápido: juega gente menor de edad.
4. **Pendiente antes de cobrar:** el juego ya usa unos 80 nombres reales de tiendas y bares. Hay que pedir permiso o cambiarlos. También son la primera lista de clientes. Conviene que lo mire alguien que lleve lo legal.

## Qué se puede enseñar al negocio
El juego cuenta segundos mirando cada valla y visitas a cada local (`__next.comercio.informe`). Se queda en la partida de cada uno: **no se manda a ningún sitio**. Para dar cifras a un cliente haría falta sumarlas en un servidor, y eso pide consentimiento y aviso de privacidad. Está sin hacer a propósito, lo decide la persona.

## Cómo cobrar (propuesta por decidir)
- **Valla:** cuota mensual, lo más barato y rápido de vender.
- **Local con marca:** cuota mayor, exclusiva por gremio (un taller, una inmobiliaria).
- **Cupón:** una oferta que se enseña en la tienda real. Es la prueba más clara de que funciona, porque cuenta la propia tienda.
- **Misión con el negocio dentro:** precio cerrado por hacerla.

Cuenta para saber si sale rentable: `cuotas al mes − (servidor + horas de vender y montar)`. No hay precios puestos porque aún no hay datos de jugadores ni de clientes. Lo sensato: 3 a 5 negocios del pueblo, un mes de prueba con cupón, y poner precio con lo que salga.
