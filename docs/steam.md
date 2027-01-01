# ¿Se puede sacar en Steam y cobrar?

Estado a 1-1-2027, versión 0.22.0. No es asesoría legal: antes de cobrar, una consulta con alguien de propiedad intelectual.

## Respuesta corta
- **Sacarlo:** sí, es posible. El juego ya arranca como programa de Windows, con mando y pantalla completa.
- **Cobrar hoy:** no. Falta cerrar la parte legal (abajo). El código y los modelos no lo impiden; los papeles, sí.
- **Recomendación:** primero la página «próximamente» con una demo gratis, para saber si interesa antes de poner precio.

## Lo que pide Steam
| Qué | Dato | Fuente |
| --- | --- | --- |
| Tasa por juego | 100 USD; se recupera a partir de 1.000 USD de ventas | [Steam: tasa](https://partner.steamgames.com/doc/gettingstarted/appfee) |
| Identidad e impuestos | Los comprueban; puede tardar hasta 30 días | [Steam: alta](https://partner.steamgames.com/doc/gettingstarted/onboarding) |
| Página «próximamente» | Visible al menos 2 semanas antes de salir | [Steam: lanzamiento](https://partner.steamgames.com/doc/store/releasing) |
| Revisión | De 3 a 5 días | [Steam: lanzamiento](https://partner.steamgames.com/doc/store/releasing) |
| IA | Hay que declarar lo hecho con IA que llega al jugador | [Steam: cuestionario](https://partner.steamgames.com/doc/gettingstarted/contentsurvey) |
| Derechos | Prohibido publicar lo que no es tuyo o no tienes permiso para usar | [Steam: alta](https://partner.steamgames.com/doc/gettingstarted/onboarding) |

La parte que se queda Steam suele citarse como el 30 %, pero no hay aquí una fuente oficial: se ve en el contrato al darse de alta.

## Lo legal, punto por punto
| Tema | Cómo está | Qué falta |
| --- | --- | --- |
| Música, modelos y texturas de otros | Licencias libres, con autor en `CREDITOS.md` y **dentro del juego** (Pausa, Créditos) | Nada |
| Radios de internet | **Fuera de la edición de tienda** (`--tienda`) | Permiso de cada emisora si se quieren |
| Gente y negocios del pueblo | Con nombre inventado en todo lo que se ve (`next/nombres-previa.js`) | Quien quiera salir, por escrito |
| Coches | Nombres inventados, pero **varios imitan modelos reales** | Que lo mire el abogado; quizá cambiar parrillas y faros |
| Guardia Civil y Policía Local | Salen con su nombre | Preguntar o usar un cuerpo inventado |
| Edificios reales | Castillo, iglesia, ayuntamiento, plaza de toros | Preguntar al ayuntamiento y a los dueños |
| Mapa de OpenStreetMap | Se puede [usar cobrando](https://osmfoundation.org/wiki/Licence/Licence_and_Legal_FAQ) si se cita; ya se cita | Mirar si `data.json` obliga a compartir esa base de datos |
| Autores | Tres, sin acuerdo firmado | **Lo primero:** reparto, quién decide y a nombre de quién va |
| Licencia del código | No hay, y los repositorios son públicos | Decidir y escribirla |
| Nombre | No lleva «GTA» | Que nadie lo use en la publicidad |
| Edad | Violencia, atracos y alcohol | Rellenar el cuestionario de edades de Steam |

## Formas de ganar dinero, de la más sencilla a la más difícil
1. **Patrocinios del pueblo** (`docs/patrocinio.md`): vallas y locales. No dependen de Steam.
2. **Demo gratis y juego completo de pago** en Steam.
3. **Trabajo por encargo:** el mismo motor con otro pueblo o para un ayuntamiento.

Fuera: cajas al azar, apuestas y nada que venda ventaja. Juega gente menor.

## Lo que le falta al juego para pagarlo con gusto
1. Que veinte personas lo prueben y digan dónde se atascan. **Es lo que más vale ahora.**
2. La historia principal comprobada de principio a fin por una persona.
3. Estabilidad probada en varios ordenadores y móviles de verdad.

## En este orden
1. Acuerdo firmado entre los tres.
2. Consulta legal con esta tabla delante.
3. Veinte personas probando.
4. Página «próximamente» con vídeo de 30 segundos y demo.
5. Con los seguidores que salgan, decidir precio y fecha.

Montar la edición de tienda: `npm run -s app:pc -- --tienda`.
