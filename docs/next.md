# Valdeiglesias Next

El mismo juego con más imagen, física, vecinos y pueblo real. Se abre en `/next.html`.
`index.html` no cambia. `game.js` sí, desde el 25-12-2026: ver «Qué cambia también en el juego normal».
Misiones, partida guardada y controles son los de siempre. **O** abre los ajustes y **T** compara con el juego normal.

## Cómo está montado
`next.html` carga `index.html` y añade `next/main.js`, que se engancha a `renderer.render`. Si algo falla, se apaga solo y sigue el juego normal.

| Archivo | Qué hace |
|---|---|
| `imagen.js` | Luz HDR, reflejos en mojado, sombras de contacto, bruma, rayos de sol, desenfoque, color |
| `luces.js` | Farolas, faros, frenos y sirenas que alumbran |
| `coches.js`, `cuerpos.js`, `fisica.js` | Suspensión, inercia, abolladuras y caídas con peso |
| `gente.js` | Cambia el cuerpo de cada persona por el avatar que más se le parece |
| `pueblo.js` | Ortofoto oficial y materiales escaneados con relieve en suelos, fachadas y tejados; ventanas con hueco, visillo y habitación |
| `cielo.js` | Nubes y horizonte real (Guisando, Gredos y Guadarrama) |
| `hierba.js` | Hierba en 3D donde la ortofoto es verde (calidad media y alta) |
| `panel.js` | Ajustes, niveles de calidad y comparación |
| `calle.js` | Sombra de contacto (móvil), contenedores con forma, coches de calle con el color del juego, pies a la altura del suelo |
| `tejados.js`, `foto.js` | Tejado a dos aguas con alero, hastial y chimenea en las casas del Catastro que en la ortofoto son de teja |
| `detalle.js` | Bordillos, farolas de forja, bancos, papeleras, macetas, bolardos, bajantes, cables, contadores y antenas, solo cerca de la cámara |
| `tijera.js` | Reparte las mallas enormes en cuadros y pinta solo los que se ven |
| `poda.js` | Deja de dibujar lo que ocuparía menos de unos píxeles (de 1.786 mallas a la vista, unas 950) |
| `ritmo.js` | Resolución y distancia de dibujado que bajan o suben solas, en móvil y en ordenador |
| `suelo.js` | Altura del suelo que se ve, para que nadie tenga los pies enterrados |
| `ajuar.js`, `vida.js` | Terrazas en la puerta de los bares, banderines, ropa tendida, geranios, motos; clientes, corrillos, gente al teléfono, palomas, golondrinas y hojas |
| `sonido.js` | Ambiente según hora y sitio, campanadas, pasos, motor con seis marchas, coches que pasan y música suave al andar |
| `ladera.js`, `skate.js`, `mandos.js`, `ajenos.js` | Traje de alas, bola gigante, monopatín y skatepark; sus botones, y cómo se ven en los amigos |
| `app/` | Manifiesto y service worker para instalarlo, también en iPhone (`docs/iphone.md`) |
| `subidas.js` | Cola de fotos y mallas hacia la gráfica: unas pocas por fotograma (`PRESUPUESTO`), para que girar una esquina no dé un tirón. En la portada se adelanta casi todo |
| `tactil.js` | Mandos del móvil: sitio de cada botón a pie, en coche, en avión, en helicóptero y en ala delta (tablas del principio), pedales en los que se desliza el dedo, joystick como palanca de vuelo y correr al estirarlo |
| `hud.js` | Iconos translúcidos en los botones y datos que solo salen cuando cambian |
| `vista.js` | Desde dónde se mira: al hombro al apuntar, mira del rifle de precisión y primera persona en todo (tecla C o botón del ojo). También a qué da la bala (`rayo`) |
| `../presenta/` | Página de presentación con descargas. Ver el final de este documento |
| `descubre.js` | Campaña primero: al avanzar capítulos enseña un sitio nuevo (plano del lugar y «Llévame») y separa las llamadas de encargos |
| `copas.js` | Árboles a lo lejos: láminas sacadas del modelo de verdad, solo en ordenador |
| `escritorio.js` | Lo que solo existe en la aplicación de Windows: «Salir del juego» y ventana / pantalla completa |
| `interfaz.css` | Portada y avisos en pantallas pequeñas |

Para rehacer los recursos: `scripts/next-gente.mjs`, `npm run modelos -- next/gente/*.glb` `scripts/next-texturas.py` y `scripts/next-horizonte.py`.

**Jugar desde un enlace:** `npm run next:navegador` monta `web-next/`, una carpeta que funciona en cualquier alojamiento de archivos, sin instalar nada.

## Coches, taller, carreras, peleas y cine (25-12)
| Archivo | Qué hace |
|---|---|
| `next/flota.js` | Cambia la carrocería de los coches civiles por 16 modelos con ruedas, volante, luces, interior y puerta. Anima subir, robar y bajar. `c.nxF` guarda la malla y el material originales. |
| `next/taller.js` | Personalización (`PIEZAS`, `precio`, `mejora`) y nitro. Se guarda en `S.cars[id].mods.nx`; un coche sin dueño pierde lo montado. |
| `next/carreras.js` | Tres circuitos por calles reales con tres rivales. `traza()` suaviza la ruta y calcula la velocidad de cada curva. |
| `next/pelea.js` | Gimnasio, saco, combates e historia de cinco capítulos. `GOLPES` lleva el segundo de impacto medido en cada animación. Guardado en `vw_next_gym`. |
| `next/charla.js` | Cámara y gestos al hablar, y conversación con cualquier peatón. |
| `next/escenas.js` | Escena al llegar a pie a un monumento por primera vez. |

- **Animaciones sueltas:** `g.userData.accion = { n, v, t, a, bucle, queda }` manda sobre la postura. Lo lee `skinPose` en `game.js`, solo con Next.
- **Ganchos en `game.js`:** `montar()` y `echar()` (antes dentro de `enterExit`), `player.ocupado` (congela al jugador), `c.nxF.geo0` al identificar un coche y `nx` en los coches del concesionario.
- **Ojo:** el juego esconde por distancia los grupos de la escena según su `position`. Un grupo nuevo tiene que colocarse en su sitio, no en el origen.
- **Controles nuevos:** nitro, Mayús izquierda. Pelea: J, K, L, U, I, Espacio (guardia) y Mayús (esquiva). En el móvil, botones en pantalla.
- **Rehacer recursos:** `node scripts/next-coches.mjs <carpeta de glb>` y `node scripts/next-clips.mjs <ual1.glb> <ual2.glb>`.
- **Datos históricos:** <https://www.visitmadrid.es/en/where-to-go/towns-of-madrid/san-martin-valdeiglesias> · <https://www.comunidad.madrid/patrimonio-cultural/monasterio-santa-maria-real-valdeiglesias>
- **Sin hacer:** policía, camiones y motos siguen con su modelo de siempre; los conductores solo se ven dentro del coche en ordenador; las carreras no se han jugado enteras con mando o teclado, solo recorridas por una prueba automática.

## Fluidez, conducción, sonido, calle e interfaz (25-12, segunda tanda)
- **Fluidez.** Órdenes de dibujo por fotograma (plaza, Corredera, casco): móvil 457–818 → 315–443; ordenador en medio 622–927, frente a 948–1.448 en alto antes. JS por fotograma en móvil conduciendo 5,9 → 3,7 ms. En ordenador se empieza en «medio». Sin tarjeta gráfica real aquí: los FPS de un equipo concreto siguen por medir.
- **Cámara lenta.** Con menos de 20 FPS el juego iba más despacio que el reloj; ahora reparte el tiempo que falta.
- **Conducción** (`conduce` en `fisica.js`): giro limitado por agarre, sin inercia de hielo, derrape solo con el freno de mano. Medido: deportivo 0-100 en 4,1 s, turismo 0-50 en 4,1 s, frenada 100-0 en 22 m. Se apaga en Ajustes › Conducción de Next.
- **Sonido.** Tres interruptores en los ajustes: ambiente y motores, música al pasear, radio al subir al coche. Si apagas la radio, no vuelve sola. Todo obedece al botón Sonido.
- **Calle.** 39 terrazas, 497 sillas y 47 corrillos colocados junto a locales que ya estaban en el juego. Se ocupan según la hora y la lluvia. El sitio exacto de cada mesa y los banderines son inventados.
- **Interfaz.** Vida y hambre bajo el minimapa; dinero, calle, arma y reputación salen al cambiar. En ordenador la fila de botones aparece al mover el ratón suelto.

## Monte, robo, quedadas y calidad por equipo (25-12, tercera tanda)

- **Calidad por equipo:** `equipo.js` mira la gráfica y elige Mínima, Baja o Media. Mínima pinta directo a pantalla, sin efectos y a 30 fijos. Es la idea de los «Device Profiles» de Unreal.
- **Menos que pintar:** `bosque.js` (árboles y rocas por cuña de cámara), `visibles.js` (lista corta de la escena) y `tijera.js` (trozos de 44 m en Mínima).
- **Robo:** `robo.js` lleva las fases (va, rompe, abre, entra, puente, monta) y la interfaz. La ruta y el puente son funciones puras con pruebas.
- **Motores:** `motor.js` calcula cada explosión del seis, V8, V12, diésel, mono y tetracilíndrico. No hay grabaciones de marcas.
- **Monte:** `campo.js` lee `caminos.json` (OpenStreetMap, `scripts/next-caminos.py`), hace un plano de distancias para el sombreado y para el agarre, y pone matorral y polvo. `parche.js` es el suelo fino bajo el jugador.
- **Quedadas:** `lugares.js` pone los sitios, sienta a la gente y lleva la cámara. `jinete.js` coloca las manos en el manillar.

## Casas, niveles, móvil del juego, amigos y app (25-12, cuarta tanda)

| Archivo | Qué hace |
|---|---|
| `next/progreso.js` | Puntos y niveles (`da`), y los datos nuevos de la partida (`nx()`, guardados en la clave `nx`). |
| `next/obra.js` | Terrenos, casas, muebles, cultivos y sus cuentas. Sin dibujar nada, para poder probarlo. |
| `next/piezas.js` | Cómo se ve cada cosa: paredes, piscinas, huerto y 26 muebles de Poly Haven repetidos por instancias. |
| `next/finca.js` | Comprar, entrar, usar cada cosa, música de casa y nivelar el terreno de las obras grandes. |
| `next/editor.js` | Modo obra al estilo de los Sims, con dedo o ratón. |
| `next/movil.js` | Las aplicaciones nuevas del móvil del juego. |
| `next/salas.js` | Salas de amigos por código: quedar, escribir y correr a la vez. |
| `android/` | La app: `web-next/` entero dentro de una pantalla completa. Ver `android/README.md`. |

- **Salas:** cada jugador escribe solo su ficha en `online/salas/{código}/j/{uid}`; nadie manda en la sala. La hora de salida sale del reloj del servidor. Lo que llega de otros se pinta siempre como texto.
- **Límite:** Firebase gratis admite 100 conexiones a la vez y cada jugador en sala usa unas dos.
- **Coches nuevos:** Pléyade STR (bóxer turbo), Pádel GTR (dos litros turbo) y Horizonte R4 (seis en línea). `SERIE`, en `flota.js`, quita el alerón de fábrica al montar otro.
- **Carreras:** seis circuitos, con tres rivales o con amigos. `toma()` coloca la cámara de presentación por encima del suelo.

## La comarca, las bandas y la noche de los muertos (25-12, quinta tanda)

- **Datos de la comarca:** `comarca.js` (mundo 1:1 hasta Pelayos y la presa) y `comarca-previa.js` (explanadas `EXPL`). Con `?comarca=0` se juega el mapa corto y todo lo de fuera se apaga solo.
- **Obrador (`sitio.js`):** para añadir un sitio, `O.pon({ id, x, z, haz(k) })`; para un interior, `O.sala` y `O.salida`. No hace falta tocar `game.js`.
- **Historia:** `cronica.js` (11 capítulos, papeles y encargos), `guion.js` (piezas de misión), `alemania.js`, `incendio.js`, `tren.js` y `via.js`, `aereo.js`, `lancha.js`, `arsenal.js`.
- **Valle (`valle.js`):** monasterio, siete ermitas y miradores. **Muertos (`muertos.js`):** cuatro sellos, puzle y oleadas; `enOrden` y `oleada` tienen pruebas.
- **Buceo (`buceo.js`):** una sala con física y cámara propias; siete reliquias. **Reactor (`reactor.js`):** visita y sabotaje; todo inventado.
- **Derrapes (`deriva.js`)**, estado de los caminos (`campo.mal`, de 0 a 1), **mecánico (`mecanico.js`)**, fuegos y rayos (`fuegos.js`).
- **Trucos (`trucos.js`):** aplicación del móvil o tecleando la palabra. A los interiores se entra a pie: usa `apea()`.
- **Cuidado:** un error dentro de `antes()` apaga la capa Next entera. Muchos obstáculos del pueblo no llevan altura: lo que vuele tiene que mirar la suya antes de chocar.

## El móvil
- Nivel «bajo»: un solo pase de imagen, texturas `-m` de 512 y nada de `backdrop-filter`.
- Medido a 766×360, misma escena, antes y después: descarga hasta poder jugar 20,4 → 18,1 MB; texturas 294 → 224 MB; triángulos 547.000 → 257.000.
- Tras la tanda de la calle (25-12), en cuatro sitios del pueblo: 518 → 556, 496 → 546, 658 → 738 y 651 → 712 miles de triángulos por fotograma (entre un 7 y un 12 % más).
- **No** ha mejorado el tiempo de pintado sin tarjeta gráfica (317 y 335 ms, dentro del ruido): ahí manda el número de píxeles. Falta medir en un teléfono de verdad.

## De dónde salen las ideas (GTA IV en PC)
- Path tracing con RTX Remix: calles mojadas y luces dinámicas. <https://www.dsogaming.com/mods/grand-theft-auto-4-path-tracing-rtx-remix-mod-released/>
- FusionFix (GPL-3.0: solo ideas, nada de código): sombras de contacto, rayos de sol, bruma, autoexposición. <https://github.com/ThirteenAG/GTAIV.EFLC.FusionFix>
- Euphoria: cuerpos con peso. <https://gta.wiki/w/Euphoria>
- Coches con suspensión e inercia. <https://traxion.gg/how-grand-theft-auto-iv-broke-the-open-world-mould-for-vehicle-physics/>

## Qué se ha mirado de juegos grandes en el navegador (24-12-2026)
- **GTA Vice City (reVC):** el motor rehecho en C++ se compiló a WebAssembly y corre en una pestaña; pide los archivos del juego original y Take-Two retiró una versión por derechos. Vale la técnica (empezar con poca descarga y traer el resto jugando), no los recursos. <https://korben.info/en/revcdos-vice-city-in-a-browser-tab.html>
- **GTA IV:** LibertyRecomp traduce la versión de Xbox 360 a PC; está empezando y exige copia propia. No hay versión para navegador que hayamos encontrado. <https://github.com/OZORDI/LibertyRecomp>
- **GTA 6:** solo consolas; Rockstar no ha anunciado PC, así que no hay port ni código que estudiar. <https://games.gg/grand-theft-auto-vi/guides/grand-theft-auto-6-pc-release-date/>
- **Call of Duty:** no hay versión web oficial; hay listas de ports de aficionados sin comprobar. Lo cercano y abierto es Quake 3 en WebAssembly. <https://github.com/SubmitGame/awesome-decomp-games> · <https://github.com/lklacar/q3js>
- **Mundos abiertos hechos para la web:** habitaciones falsas tras cada ventana y materiales escaneados. Se ha tomado la idea y se ha escrito el código desde cero. <https://github.com/OmerGilboaPc/Spider-Man-Open-World-Game-AI-Opus-5.5> · <https://vault80.com/blog/demos/window-mapping/SKILL.md>

## Fidelidad con San Martín: qué se ha medido
- **Calles y edificios:** al dibujar los 5979 edificios del Catastro y las calles sobre la ortofoto, coinciden a simple vista en la zona revisada (centro, unos 280 × 240 m).
- **Relieve:** el del juego (25 m) frente al oficial de 5 m, en 1,6 × 1,6 km: 1,22 m de error medio (RMS), 2,46 m en el 95 % y 8,1 m el peor. En las calles, 1,00 m. El de 5 m viene en metros enteros, así que parte es redondeo.
- **Horizonte:** calculado con el modelo de elevaciones del IGN desde el centro del pueblo. El monte más alto a la vista queda al oeste, a 5,8 km y 6° sobre el horizonte. Es fijo: no cambia al moverse por el mapa.
- **Iglesia, castillo y plaza de toros:** salen ya de su planta del Catastro, la misma de `data.json` → `cat`, contrastada con la ortofoto. La iglesia lleva crucero, cabecera, cubierta de pizarra y torre; el castillo, patio abierto, tres torres redondas, torre del homenaje al noreste y barbacana. Desde la 0.15.0, `next/monumentos.js` pone lo de alrededor: la plaza alta de la iglesia sobre la calle de abajo y la cerca del castillo con su camino y su patio.
- **Estimado, sin medida:** todas las alturas (salvo la barbacana, unos 4 m), las ventanas, las portadas, la puerta del castillo y el sitio exacto de la torre de la iglesia.
  Fuentes: <https://www.escapadarural.com/que-hacer/san-martin-de-valdeiglesias/castillo-de-la-coracera> · <https://todosobremadrid.com/que-hacer/iglesia-de-san-martin-obispo-de-san-martin-de-valdeiglesias/>
- **Carrefour:** en la ortofoto la nave está al noroeste de donde la pone el juego, que cae en el aparcamiento. No se ha movido: de ahí dependen la tienda y un garaje.

## Qué cambia también en el juego normal
- Castillo, iglesia, plaza de toros y Carrefour nuevos, con sus choques. Al campanario se sube ahora por el lado oeste de la torre, y al patio del castillo se puede entrar andando.
- Fachadas: los grises claros de las fotos del Catastro se tomaban por piedra; ahora son cal. Las casas sin foto usan los tonos de las que sí tienen.
- Los coches aparcados junto a la acera y el tráfico extra salen solo con Next.

## Guía, acción y radio (tanda C)
- **`next/guia.js`**: círculos en la calle (una sola orden de dibujo), tarjeta Aceptar / Ahora no, siete tipos de trabajillo que salen cerca de ti, avisos del pueblo marcados y lista «¿Qué hago?» (botón bajo el radar, tecla J, menú y mapa). Con la guía activa, las misiones de `game.js` ya no arrancan solas al pisarlas.
- **`next/accion.js`**: salto, combo de puños, caída, puntería a dos manos, policía armada (desde 2 estrellas) y patrullas que tiran (desde 3), gente que huye o graba, velo y latido con poca vida, pistola de partida una vez por partida guardada (`S.nx.arma`).
- **`next/radio.js`**: el botón de música abre el menú (emisora, volumen, apagar).
- **Motor**: cuatro grabaciones reales mezcladas según las revoluciones; `mezcla()` y `explosiones()` tienen prueba.
- **Alcantarilla**: tapa en (-880, 344), junto al Jin Bazar, cuya posición (-857, 372) ya estaba en `PLACES`.

## Mundo, alturas y bandas (tandas D y F)
- **`next/destino.js`**: buscador «¿A dónde vamos?» con sinónimos. **`next/mapa.js`**: puntos por clase, filtros de un toque, sitio elegido siempre señalado; dentro de Next sustituye a los puntos que pintaba `game.js`.
- **`next/altura.js`** castillo, torre, andamio, parkour y ala delta · **`next/tiro.js`** campo de tiro y armería · **`next/bandas.js`** zonas · **`next/ratas.js`** misión de las alcantarillas · **`next/tiempo.js`** tormenta, tornado y huracán.
- **`next/cohete.js`** lanzadera humana y cohete de la estación · **`next/retratos.js`** retratos ilustrados · **`next/personaje.js`** once personajes para elegir.
- **`calle.js` → `despeja()`**: quita el choque de postes y troncos dentro del carril. Medido sobre 52.148 puntos de calle: queda 1 con roce (antes, 208 de 74.872 con un muestreo más fino).

## Jugar en grupo (tanda E)
- **`next/grupo.js`**: seis juegos (`golpe`, `airsoft`, `deriva`, `monte`, `caza`, `pesca`), solos o con la sala. Con sala: `plan.k` lleva el juego, `plan.t` es la semilla de los sitios (salen iguales a todos) y cada uno publica `p|plan|puntos|extra` en su ficha. En el golpe, los puntos son una máscara de bits que se une entre todos.
- **Copiloto**: puerta que sigue al coche del amigo; al subir, `p.ocupado` y se dispara con `arsenal.desde()`.
- **`next/voz.js`**: audio directo entre móviles (WebRTC). Señales en `online/salas/<código>/voz/<para>/<de>`; llama siempre el identificador menor. Servidor STUN público y **sin TURN**: entre dos redes móviles muy cerradas puede no conectar. Los de la sala pueden ver la dirección de internet de cada uno: se avisa en pantalla.
- **`next/airsoft.js`**, **`next/caza.js`** (caza y pesca) y **`next/punteria.js`** (cámara de hombro).
- **`next/promotor.js`**: nueve solares, precio que cambia cada día, grúa, color, negocio, azotea y rótulo. Los tres pinares se pueden quemar: si lo apagas, el suelo baja al 22 %, y los vecinos te buscan. Se guarda en `S.nx.solares` y se sanea al leer.
- **Hace falta que Said despliegue `nube/database.rules.json`** para la voz y los seis juegos con sala. Hasta entonces, en solitario va todo.
- **Mínima**: `ARB.radio = 27` (árboles detallados solo de cerca). Castillo: de 388.000 a 201.000 triángulos.

## Con amigos, noche y retos (tanda G, app 0.5)
- **`next/batalla.js`** «Último en pie»: paracaídas, 24 cajas, niebla en ocho fases, 8, 9 u 11 bots. Con sala, el primer uid que siga dentro simula los bots y los publica en `b`; los daños van como sucesos `[seq, destino, daño]`. `plan.q = 'todos'` es todos contra todos; con cualquier otro valor, equipo. La baja a otro jugador se cuenta cuando su ficha confirma que ha caído.
- **`next/noche.js`**: de tres a cinco pruebas seguidas, puntos y podio en la plaza de toros. **`next/gestos.js`**: gestos (B) y marcar sitio (G). **`next/gatillo.js`**: disparo mantenido.
- **`next/retos.js`**: tres retos al día, iguales para todos (salen de la fecha), y racha. Escuchan los motivos de `prog.da(cuánto, motivo)`: si se cambia un motivo, hay que cambiarlo en `CAJONES`. Salen en «¿Qué hago?» → Jugar y en el móvil.
- **Resolución**: `ponPR` borra el lienzo, así que solo se llama justo antes de dibujar (`otraPR` en `main.js`). Hacerlo después de pintar daba un fotograma negro.
- **Mínima, durante la batalla**: hasta 121 órdenes y 163.000 triángulos en vertical, en las dos vistas medidas.
- Las reglas nuevas (`b`, `g` y el plan `batalla`) también esperan a que Said las despliegue.

## Conducción, sonido, palacio y campo (tanda I, app 0.7)

- **Conducción** (`fisica.js`): aceleración y topes más bajos, la cámara más cerca y golpes menos dañinos. La policía (`carPhys` en `game.js`, detrás de `window.__next`) acelera como tú, y aprieta (`car.tiron`) solo cuando se queda atrás.
- **Motores** (`motor.js`): ocho grabaciones reales a cuatro alturas de vueltas, que se funden según revoluciones y carga. `DE` dice qué motor lleva cada coche.
- **Armas** (`disparos.js`, `arsenal.js`): chasquido, cuerpo y cola de grabaciones reales, disparados en el mismo fotograma que el fogonazo.
- **Mansión** (`palacio.js`): la de 0.7; desde la 0.15.0 manda el chalé mediterráneo (ver «Mapa fiel, calle viva y armas»). Estilo «Palacio de neón» Carretera de puerta a puerta (`CARRIL`, `PUERTAS`) y torre desde la que saltar. Los otros estilos siguen en Reformas.
- **Saltar** (`salto.js`): desde un borde o ladera se elige paracaídas o ala delta. En el aire: Espacio, paracaídas; E, ala delta; X, traje.
- **Riscos y secretos** (`cumbres.js`): ocho riscos sobre cimas reales (los nombres son inventados), con cofre y dianas, y doce secretos que se buscan de oído.
- **Encargos** (`guia.js`): quien ofrece trabajo está en la calle y te llama; y suena el móvil de vez en cuando.
- **Neones** (`neones.js`): un marco de neón en cada comercio real (`ATTACH39.signs`). Todo el pueblo son dos órdenes de dibujo.
- **Zaeta 3.0 Biturbo**: deportivo japonés de los noventa, con modelo de licencia libre y nombre propio.

## Calidad y física de ordenador (tanda J, app 0.8)

- **Solo en ordenador.** En táctil `solidos.js` devuelve un objeto vacío, no se descarga Jolt y Ultra no sale en los ajustes.
- **Ultra** (`ultra.js`, `imagen.js`): brillo del sol y del cielo en asfalto y adoquín, relieve con profundidad, niebla con volumen, sombras más finas, hierba más densa y bordes limpios acumulando fotogramas. A quien ya jugaba en buena calidad se le sube una sola vez (`g.conUltra`).
- **Física** (`solidos.js`, Jolt): el mundo es sólido por losas de 32 m alrededor de lo que se mueve. Farolas, bancos, mesas y sillas se arrancan y vuelven a su sitio a los 40 s si estás a más de 95 m. A los coches se les sueltan parachoques, capó, maletero y puertas, y pueden volcar. `joltLoad50()` crea un mundo nuevo cada vez: no se llama dos veces.
- **Manos y armas** (`manos.js`, `armas.js`, `porte.js`): dedos con falanges que se cierran sobre cada empuñadura. En primera y en tercera persona.
- **Unreal** (`unreal/`, `docs/gemini-unreal.md`): datos reales y generador de Blender para una versión aparte.

## Tanque, derrumbes, parque comercial y mando más tranquilo (29-12)

- **Conducir** (`fisica.js`): puntas, aceleración y agarre más bajos y giro que pesa. Las pruebas de `tests/next.test.ts` fijan los límites.
- **Saltar es Espacio**; V pega o dispara. En el aire, Espacio abre el paracaídas.
- **Reaparecer** (`ultimo.js`): se vuelve al último sitio seguro, guardado en la partida (`nx.sitio`).
- **Tanque** (`tanque.js`): en la base militar. Truco de viaje: `tanque`. Aplasta coches y tira casas.
- **Derrumbes** (`ruinas.js`, `derribo.js`): `derribo.arranca` lee de la gráfica los triángulos de una casa, los copia a una pieza suelta que cae y los anula en la malla del pueblo. Va por triángulos, no por vértices: las casas pegadas comparten esquinas. Como mucho 4 a la vez; las que tienen puerta o misión no se caen. A los 4 minutos, lejos, se reponen.
- **Parque La Garnacha y vallas** (`comercio.js`, `patrocinios.json`): ver `docs/patrocinio.md`.
- **Fotos** (`subidas.js`): se abren fuera del hilo del juego (`createImageBitmap`). Subir una de 1024 pasó de 19,4 a 1,9 ms en Chromium sin gráfica. La ropa y la cara del protagonista pasan primero: antes salía negro.

## Pueblo vivo: encargos, ley, vecinos, pelea y sabotaje (29-12, app 0.12.0)
Todo vive en Next; el juego clásico no cambia.
- **Encargos (`tratos.js`, `guia.js`).** Cada trabajillo tiene dueño, sitios y horario (`TRATOS`), y un hilo de cinco frases que avanza al cumplir 1, 3, 6 y 10 veces. La paga sube un 6 % por vez, hasta el 60 %. Las veces se guardan en `S.nx.tratos`. Para añadir uno: su receta en `CURROS` y su fila en `TRATOS`.
- **Tarjeta (`#nxOf`).** Es una tira arriba, con un aspecto por tipo (`data-e`: albaran, calle, radio, reto, cine, movil, postal). Se esconde y se para mientras hablas o tienes algo abierto. En coche hay que detenerse para que salga. Al rechazar un encargo desaparece 5 minutos. Las llamadas y los sucesos son más raros (`ritmoOfertas`).
- **Ley (`ley.js`).** Todo delito pasa por `delito(n, severo)`: `crime` de `game.js` lo llama. Con un agente a la vista es inmediato. Si no, un vecino que lo haya visto u oído tarda 6-11 s en llamar, y el aviso va al sitio, no a ti. En el monte (`zonaDe` = null) solo llama quien esté cerca. Cada zona guarda su calor en `S.nx.ley.z`: sube las patrullas a pie y baja con el tiempo. Las misiones que ponen estrellas con `setWanted` siguen igual.
- **Fama.** `S.nx.ley.a`, de −100 a 100. La mueven los delitos vistos, los trabajillos (`TRATO`) y los motivos de `prog.da` (`BIEN`, `MAL`). Se ve en el móvil, «Qué dicen», y cambia cómo te saludan.
- **Vecinos (`vecindad.js`).** 175 puestos con oficio, nombre fijo y horario (`PUESTOS`, bares y tiendas). `gentio` y `trafico` dan la gente y los coches de cada hora. Lo que cada uno recuerda de ti está en `S.nx.gente` (−5 a 5, máximo 80 personas).
- **Pelea (`golpeo.js`).** Cadenas de golpes con remate, parón al impactar y reacción de quien recibe: huye, se encara o pide que pares; a veces se mete un amigo. Los que te rodean se turnan.
- **Sabotaje (`sabotaje.js`).** Los edificios de `FIRMES` y todo local con puerta no se derriban. Ocho negocios inventados tienen un cuadro de luz: cortarlo los cierra 7 horas de juego, y se puede reparar. No poner aquí negocios de verdad del pueblo.
- Pruebas: `tests/next-vivo.test.ts`.

## Modo limpio, coche y éxitos (29-12, app 0.11.0)
**Modo limpio (`limpio-previa.js`, `oscuro.js`).** Next arranca sin ninguna referencia a drogas ni tabaco. Una persecución de la policía a unos camellos sí puede salir.
- `limpio-previa.js` se carga antes que `game.js` y deja `window.__limpio`. En el juego normal (`index.html`) no existe y nada cambia.
- Se limpia en tres capas: las listas del juego (tiendas, misiones, puertas), los textos al mostrarse (`limpia`, `opciones`) y una red de seguridad sobre toda la página y los rótulos dibujados. **Texto nuevo:** `tests/next-limpio.test.ts` avisa si algo se cuela en `game.js`, `next/*.js` o `historia/personajes.yaml`.
- El lado oscuro se abre en una caseta sin rótulo al lado de la chatarrería, solo de 22 a 6, diciendo que se es mayor de edad. **Es una declaración, no una verificación.** Se guarda en el aparato (`localStorage.vw_oscuro`), no en la cuenta, y se recarga la página. Por la misma puerta se vuelve.
- Lo que se llevaba encima pasa a `nx.aparte` al jugar en limpio y vuelve al activar el lado oscuro. No se pierde.
- El casino y las apuestas se quitaron en la 0.13.0, también del lado oscuro. El alcohol sigue a la vista: falta decidirlo.

**Tu coche (`coche.js`, en `nx.coche`).** Estados: `g` garaje, `c` en la calle, `r` robado, `d` depósito.
- Se queda donde lo dejas y reaparece allí. Traerlo con la grúa cuesta 60 €. En la mansión cuenta como guardado; en un terreno tuyo no lo roban.
- Lo pueden robar si llevas más de 5 min lejos de él: 1,2 % por minuto de día y 5 % de noche, con al menos 25 min entre robos. La alarma lo baja a un tercio. El tiempo es el jugado, no el del reloj.
- Con GPS (400 €, **antes** del robo) sale en el mapa de 7 a 14 min. Sin él: preguntar (40 €), cámaras del centro (90 €) o denunciar. A los 30 min aparece en el depósito, junto al cuartel (120 €, más el 15 % de su precio si se quemó). Nunca se pierde.
- Los ladrones son del juego. Que un jugador le robe el coche a otro necesita reglas nuevas en la base de datos.
- Si sacas un coche del jugador por código, usa `g.spawnOwned`: `coche.corta` avisa si no está en el garaje. Para saberlo antes, `coche.fuera(id)`.

**Éxitos (`logros.js`, en `nx.log`).** Una tabla, `LOGROS`, por roles. Cuentan lo que ya da experiencia (`prog.da(xp, motivo)`), así que una actividad nueva solo necesita su motivo. Los del lado oscuro no salen en la lista si no está activado.

## Modo guerrilla (29-12, app 0.10.0)
Recoger, esconder, fabricar, construir y asaltar. Se inspira en las mecánicas de los juegos de supervivencia; no usa nada de la marca ni de los archivos de ninguno.
- **Archivos:** `fortin.js` (cuentas puras: piezas, costes, apoyo, reparto del botín), `muros.js` (modelos), `guerrilla.js` (el modo entero), `chatarra.js` (chatarrería, camión y grúa), `clanes.js` (la sala).
- **Recoger:** a golpes a un árbol, a las vetas de piedra y hierro del campo o a un coche quemado; el cuero sale de la caza. Con hacha o pico, el doble o más. Mochila de 150, camión de 400, almacén de 900. Vetas y árboles vuelven al día siguiente. Al morir, la mochila se queda en el suelo.
- **Construir:** tecla **L** a pie, o móvil del juego → Guerrilla → Construir. Dieciséis piezas (y cinco edificios enteros, ver «Reformar el pueblo») en rejilla de 3 m, hasta 4 pisos, 4 bases y 300 piezas en total. Piedra con banco de trabajo, hierro con banco de armero.
- **Lo que no se apoya, se cae:** se calcula al romper (`sueltas`). Dañan las explosiones, las balas, los golpes, los coches (según su velocidad y su peso) y los asaltantes.
- **En la calzada** una pieza añade un punto a `CORTES`: el tráfico da la vuelta. Si te quedas a menos de 45 m del corte, llega un camión con escolta.
- **Esconderse:** un almacén se ve a 72 m, y a 24 con red de camuflaje. Cuanto más guardas y más cerca del centro, más fácil es que otro pueblo lo encuentre (`riesgo`). Repartir en varias bases es la mejor defensa.
- **Si te saquean,** queda marcado el campamento de quien fue y los planos de tu base, para rehacerla a mitad de precio.
- **En la sala:** nodos `b` (bases de cada uno) y `g` (golpes de uno a otro). Nadie escribe en lo de otro: el juego del dueño aplica lo que le han hecho, con tope del 75 % por base cada 10 minutos. Los golpes van contra una versión publicada (`huella`); se guardan las cinco últimas.
- **Peña:** los de la misma etiqueta ven y usan los almacenes del otro. Traicionar se lleva el 75 %, te saca de la peña y queda a la vista 48 h.
- **Límites:** las zanjas son un dibujo con efecto, no hunden el terreno. Quien sepa mirar los datos de la sala puede leer dónde están las bases. Hay que publicar las reglas nuevas para que funcione por internet.

## Guerra de los pueblos, armas y luz mediterránea (29-12, app 0.9.2)

- **Conquista** (`conquista.js`): Pelayos, Cadalso y El Tiemblo pueden tomar los seis barrios, cortar calles, poner torres, altavoces y su figura. Tres antenas enseñan la defensa y avisan de los ataques.
- **Fincas de amigos** (`vecinos.js`): se visitan, se sabotean y se defienden con cámaras, guardas o sicarios. Barrios y fincas compartidos necesitan las reglas nuevas de `nube/database.rules.json` publicadas.
- **Sucesos** (`sucesos.js`): rebaño, avería, caja, furtivos y luces. Cada uno va aislado: si falla, se retira ese y el juego sigue.
- **Cargadores** (`cargador.js`): cada arma tiene los suyos; `S.ammo` sigue siendo el total. **R recarga**; con el cargador lleno cambia de arma, como antes. En el móvil, botón CARGAR. El tiro se abre al correr y a ráfagas, y pierde hasta la mitad de fuerza lejos.
- **Luz mediterránea** (`MEDI` en `pueblo.js`, `ajuar.js`, `detalle.js`): cal cálida, persianas verdes y azules, toldos, geranios y buganvillas. En equipos justos hay menos piezas y un solo color de toldo.
- **Policía** (`flota.js`, `lancha.js`, `helicoptero.js`): vinilos inspirados en los reales, con una placa inventada. La lancha sale con dos estrellas si vas en barca y el helicóptero con cuatro. Que haya helicóptero es licencia del juego.
- **Mecánico en casa** (`mecanico.enCasa`): repara gratis y abre el taller con todas las mejoras.
- **Poda** (`poda.js`): el helicóptero queda fuera. Antes se podaba como un edificio y no se veía.

## Límites conocidos
- En calidad media las texturas ocupan unos 1.000 MB y el tope es 700. Ya pasaba antes de estos cambios (996 MB en `69ab744`).
- Las alturas y alzados de los monumentos son estimados: hacen falta fotos de las cuatro caras.
- La ortofoto trae coches y sombras pintados en el suelo; de cerca (0,4 m por píxel) se ve borrosa.
- Las fachadas tienen relieve y ventanas con fondo, pero salen de cuatro tipos: no son la fachada real de cada casa.
- El protagonista nuevo no enseña la ropa ni el corte de pelo comprados; se puede apagar en los ajustes.
- La velocidad en una tarjeta gráfica real está sin medir: se ha hecho en un servidor sin tarjeta. Referencia de la primera versión, misma vista del castillo en calidad alta: 840 llamadas de dibujo y 3,4 millones de triángulos por fotograma, frente a 718 y 2,3 del juego normal. Los vecinos nuevos y el pueblo cuestan unos 0,25 ms de procesador por fotograma.

## Página de presentación (`presenta/`, 26-12)
- Se abre en `/presenta/`. Son tres archivos sin librerías: `index.html`, `presenta.css` y `presenta.js`. Los vídeos están grabados del propio juego, fotograma a fotograma.
- Cada vídeo se pide al acercarse. En el móvil se usa la versión pequeña (`-m.mp4`). Con ahorro de datos o movimiento reducido solo salen las fotos.
- **Descargas:** apuntan a la última versión de GitHub (`releases/latest/download/`). Los nombres no cambian nunca: `ValdeiglesiasWanted.apk` y `ValdeiglesiasWanted-PC.zip`. Con cada versión hay que cambiar en la página el tamaño y la huella SHA-256.
- **iPhone y ordenador:** se instala desde el navegador (`next.webmanifest`).
- **Ponerla de portada:** hoy la raíz sigue siendo el juego. Para que sea la presentación, en el Vercel del dominio: `"redirects": [{ "source": "/", "destination": "/presenta/", "permanent": false }]`. El juego de siempre queda en `/index.html`. Quien lo tenga instalado abre la raíz, así que también pasaría por la presentación.
- Seguridad: `docs/seguridad-web.md`.

## Aplicación de Windows
`npm run app:pc` deja `escritorio/salida/Valdeiglesias-Wanted-PC-<versión>.zip`: el juego entero en Electron, para descomprimir y jugar.
- `escritorio/principal.cjs`: la ventana, la gráfica buena, pantalla completa y los archivos, que se sirven en `juego://valdeiglesias/`. No cambies ese nombre: la partida guardada va con él.
- `escritorio/puente.cjs`: lo único que la página puede pedir (salir y cambiar la ventana). La página no tiene acceso a Node ni al disco.
- Electron se baja una vez y se comprueba con su SHA256. Para usar uno ya bajado: `VW_ELECTRON=ruta.zip`.
- El `.exe` no lleva firma de pago: Windows avisa la primera vez.

## Capturas y tráiler
```
node scripts/captura.mjs --fotos                    una captura por escena, en captura/
node scripts/captura.mjs --video --fps=30           los fotogramas (con --sigue continúa donde se quedó)
node scripts/montaje.mjs --a=captura/trailer.mp4    rótulos, música y cierre (hace falta ffmpeg)
```
Las escenas están en `scripts/captura-escenas.mjs`. Con una RTX: `--grafica --ancho=3840 --alto=2160 --fps=60`, y los mismos números en `montaje.mjs`.
Es el juego en calidad RTX con el reloj controlado: sirve para enseñar cómo se ve, **no para medir fluidez**.

## Reformar el pueblo (30-12, app 0.13.0)
Recoger → construir → cuidar → defender, y que cada sitio sirva para algo. Mecánicas inspiradas en juegos de supervivencia; nada de sus archivos ni de su marca.
- **Sin azar:** `limpio-previa.js` (`JUEGO`, `AZAR`) quita casino, apuestas, rascas y lotería siempre, también en el lado oscuro. En `index.html` (el juego clásico) el código sigue ahí. Las tragaperras de los bares quedan como mueble: no se usan.
- **Planos (`planos.js`):** puesto, casa, cochera, torre y patio, hechos con las mismas piezas que se ponen a mano. Construir → botón o tecla P «Planos». Se levantan pieza a pieza mientras estés cerca con material (en `S.nx.gue.ob`). Piezas nuevas: ventana `w`, tejado `t`, jardinera `j`, farol `l`.
- **Rincones (`rincones.js`):** ocho plazas con seis cosas cada una (fuente, flores, banco, farola…) y una ampliación. Valor de 7 cifras en `S.nx.rin`; en sala, nodo `l`. Dan renta diaria, la gente ayuda, los gamberros las rompen y las explosiones también. De noche bajan como mucho a «bien»: nunca se castiga por no entrar.
- **Cochera municipal (`municipal.js`):** excavadora, camión de brigada, grúa y camión de riego. Gratis si tu pueblo es el que manda en más barrios; si no, es robo. Jornal por derribar obras ilegales y cuidar rincones.
- **La Caja (`banco.js`):** en el local que era de apuestas. Lo guardado no se pierde; préstamo a diez días con cobradores si fallas; cámara acorazada (con la luz cortada, menos alarma; si te apartan, sigues por donde ibas). Banco inventado.
- **Hoy (`hoy.js`):** cada día un sitio tiene algo especial (`DIAS`). El motor se cansa (hasta −10 %) y se pone a punto en el garaje. En el concesionario se prueba y se vende.
- **Choques (`choques.js`):** parabrisas astillado, daño según el golpe, salir despedido y embestida corriendo.
- **Luz de interiores:** `lampara` en `sitio.js` es una sola luz que va a la sala donde estés. No añadas otra `PointLight`: cada una encarece todos los materiales.
- **Online:** el nodo `l` necesita las reglas nuevas de `nube/database.rules.json`. Hasta publicarlas, los rincones se quedan en cada partida.

## Con peso, con vida y con sitio (30-12, app 0.14.0)

- **Paredes invisibles:** `bldGeom` (`game.js`) orientaba cada pared mirando al centro de la casa. En las plantas del Catastro con entrantes, 1.924 paredes salían del revés y no se veían desde la calle. Ahora la referencia es un punto de dentro, pegado a la pared.
- **Conducción:** `next/ruedas.js` (giro, asfalto y tierra, salto y caída). En tierra se corre algo menos y el motor suena igual. `next/timbre.js`: una voz por motor y turbo (`vozDe`, `creaTurbo`).
- **Golpes:** `next/choques.js` suma golpe, chapa, cristal y piezas según fuerza y peso; el atropellado sale según la velocidad (rebota y se arrastra). `next/golpeo.js` lleva la mano hasta el cuerpo. `next/porte.js`: respirar, sacar el arma y recargar.
- **Escalar:** `next/escalada.js`, botón «ESCALAR» en cualquier pared o risco. **Aire:** `next/fijador.js`, el heli y el caza fijan blanco y tiran misiles.
- **Farmear:** `next/cantera.js` (pico, dinamita, excavadora, pedidos) y `next/suelto.js` (el material cae y rueda; se coge pasando por encima). La cantera está en (−325, 1548): **el Cadalso real queda fuera del mapa**.
- **Misiones que enseñan sitios:** `next/rumores.js`. Cuatro rumores (cueva, risco, tesoro, cantera) y el primer día en siete pasos: (cambiado en la 0.15.0: ocho pasos en cualquier orden y junto a casa) solar regalado, 60 de piedra y 40 de madera, casa, coche regalado, taller y quedada. No sale a quien ya va por el capítulo 3 o más.
- **Enemigos:** `next/cuadrilla.js`. Esperan en corro junto a la lumbre, cada uno con su ropa y altura, y si te ven de cerca llegan andando desde fuera de cámara.
- **Sucesos:** meteorito y procesión de velas (solo de noche) en `next/sucesos.js`.
- **Arte:** roca, tierra y árboles nuevos (`granito.js`, `molde.js`, `bosque.js`), Ayuntamiento completo (`consistorio.js`) y tapia de la mansión.
- **Pendiente:** en calidad «medio» las texturas pasan del tope (unos 980 MB contra 700); ya ocurría en la 0.13.0. El atlas de fachadas y la ropa a 1024 son lo que más pesa.

## Mapa fiel, calle viva y armas (30-12, app 0.15.0)

- **Conducir:** el coche pisa el suelo en los baches, cae con gravedad normal y no explota al aterrizar. `next/cine.js`: seis planos de cámara; la normal va a 4,65 m. La moto conserva sus saltos.
- **Policía:** se baja, habla antes de detener y no se atropella sola. Nada aparece delante de ti.
- **Carga:** `next/carga.js`, láminas propias en `next/carga/` con movimiento y avance real.
- **Monte:** `pinar.js` (formas de pino), `arboleda.js` (cada árbol con la altura del MDS del IGN) y `cortafuegos.js` (trazas de OpenStreetMap, con piedras).
- **Iglesia y castillo:** `monumentos.js`. `tala()` quita los árboles del mapa que caen dentro. La puerta de la iglesia está en la portada de poniente (`valle.js`, `puertas`).
- **Fachadas:** la planta baja va por tramos y cada portal nace en su acera (`plantas` y `tramos` en `game.js`). `g.PORTALES` guarda cada puerta de casa: [x, z, hacia fuera, umbral, dintel].
- **Muebles de Blender:** `scripts/blender/muebles.py` modela las piezas y Cycles hornea la sombra en los vértices → `next/muebles-datos.js`. `portal()` en `detalle.js` decide qué hay en cada puerta. Para otra pieza: función nueva, a `PIEZAS`, y su línea en `piezas()`.
- **Vecinos:** `ligera.js`, menos triángulos de lejos. No se visten hasta tener la ropa en la gráfica (`subidas.listas`): si no, salen negros.
- **Teléfono:** «Qué hacer ahora» (`ahora()` en `movil.js`) y apps por grupos (`GRUPOS`). Con el menú o el teléfono abiertos se esconden los avisos (`interfaz.css`).
- **Rótulos flotantes:** `rotuloCerca` (`game.js`) los desvanece cuando la cámara se pega.
- **Armas:** `forja.js` (cuentas) y `armeria.js` (piezas, banco, cajas y Fermín, que compra y vende de 16 a 6 h en cuatro sitios que rotan). Los portes solo salen con el lado oscuro.
- **Primer día:** `estreno.js` y `rumores.js`: parcela junto a casa, piedra, madera, taller y banco de armero en la misma zona, en cualquier orden y sin cortar el paso.
- **Online:** `partida.js`: solo, con amigos (código) o pueblo abierto. La voz y la posición van directas entre aparatos cuando la red deja. La partida privada se oculta en el juego, pero su posición pasa por el nodo público; vecinos y tráfico son de cada uno.
- **Coste (30-12):** bajo dentro de presupuesto; mínimo en el límite de dibujos (230-249, tope 240). «Medio» se pasa en texturas (854 MB, tope 700): son interiores subidos por adelantado para no dar tirón al entrar.

## Leyendas, botín, casas de piezas y coches de clan (30-12, app 0.16.0)
- **Historias:** textos y cuentas puras en `next/leyendas.js`. Cada parte va marcada como Documentado, Leyenda o Del juego; no metas nada como real sin fuente en `CREDITOS.md`. Los sitios, en `next/guisando.js`: toros (juego «en peso»), misión del quinto toro (`S.nx.gui.toro`, 0 a 4), monasterio con bandoleros una vez al día y pastoreo de cabras.
- **Laguna de Gredos:** `next/gredos.js`, zona aparte en x>20000 (Alemania ocupa 15000-20000), con el relieve real en `next/comarca/gredos.bin`. Se entra por la cueva del monasterio. La morrena que cierra la laguna y su fondo son inventados.
- **Botín:** `next/rareza.js` (puro) y `next/botin.js`. Cinco calidades. Para poner un cofre propio: `botin.fijos.push({ id, x, z, y, a, u, min, solo })`. Se guarda en `S.nx.bot`.
- **Casas de piezas:** `next/vivienda.js` (puro) y `next/caserio.js`. Son las del campo (100 sobre huellas reales); las del casco siguen siendo las de siempre. Solo se guardan los cambios (`S.nx.cas`, o `/m/$c` en la sala).
- **Coches de clan:** `next/yermo.js`, pestaña «Yermo» del taller y «Montar un coche de guerra» en la chatarrería. `coraza` divide el daño y `ariete` multiplica lo que rompe. Campos nuevos siempre al final de `CAMPOS` en `salas.js`.
- **Último en pie:** `escenario(sem)` elige San Martín o Guisando con la semilla. El reparto no puede mirar qué tiene cargado cada móvil: tiene que salir igual en todos.
- **Fallo arreglado en la sala:** casas, rincones y zonas se firmaban con el código del aparato (`uid_m`, `uid_o`) y las reglas piden la cuenta, así que el servidor los rechazaba. Ahora usan `cuenta()`. `test:aparatos` lo comprueba.

## Comarca, monumentos por dentro y vida en el monte (31-12, app 0.17.0)
- **Romper con estrategia:** `next/recio.js` (puro) dice qué aguanta cada pared y con qué se rompe: nivel de pico, delantera del coche o explosivos. `next/flacos.js` marca los puntos débiles. Los negocios y lo más importante del casco están protegidos. Las barricadas se pegan a la fachada más cercana.
- **Máquinas:** `next/maquinas.js`, con las cuentas del brazo en `next/brazo.js`. Rocas con mineral en `next/filones.js`. Teclas: B brazo, WASD, R/F, espacio y X.
- **La Ladera:** `next/bancal.js` (finca, sigilo, compra y búnker) y `next/bici.js`. El sitio es inventado sobre terreno real, hacia (20, −3535). En modo limpio es un huerto de pimientos.
- **Acampar:** `next/acampada.js`. Se guarda en `S.nx.aca`. Gente: Candela (armas), Poleas (mecánica) y Rastro (exploración).
- **Monumentos por dentro:** `next/historico.js`: iglesia, Ayuntamiento, castillo, refectorio y manantial, con cuatro misiones (`his1`–`his4`) y tres finales. Estado en `S.nx.his`. El interior del Ayuntamiento es una recreación: no hay fuente.
- **Salas que se levantan al entrar:** `obrador.sala({ tarde: true, … })`. Hasta la primera visita no hay ni mallas ni paredes: no leas `s.k` ni `s.g` desde fuera sin haber entrado.
- **Pueblos de al lado:** `next/pueblos.js`. Cadalso, El Tiemblo, Navas del Rey y Aldea del Fresno en resumen: plaza, iglesia, unas catorce casas y lo propio de cada uno. **No están en su sitio exacto:** van junto a una carretera real, cerca del borde. Su explanada y su entrada están en `comarca-previa.js` (`EXPL`, `VIAS`).
  Comercio (`GENERO`, `precio`, `rompe`, `cabe`), un encargo y una contrarreloj por pueblo. Estado en `S.nx.pue`. La carga no se guarda: al volver a abrir se devuelve lo pagado.
- **Hasta dónde se puede ir:** `next/campo.js` frena en x −5150 a 8850 y, al oeste de x −1790, en z −2550. Más allá no hay suelo detallado: no pongas nada fuera.
- **Para probar choques:** la altura es el **cuarto** dato de `collideCircle(o, r, rebote, y)`. Sin ella, un atrio bajo cuenta como muro.
- **Sonido de motor:** corte a 13 por segundo y aleteo del turbo a 17 Hz. Son ajustes nuestros a oído; ninguna fuente da una cifra.

## El pantano vivo (31-12, app 0.18.0)
Todo se abre hablando con alguien o acercándose. En la guía y en el mapa salen con su nombre. Datos de la partida en `S.nx`: `oso`, `est`, `luz`, `ret`, `mil`, `can2`.
- **Camino del Oso y Cabreras** (`cabreras.js`): osa que avisa antes de cargar (`animo`), se calma con miel, cabras, buitres y carroña. Misión `oso1` con Quiteria.
- **Miradores y estrellas** (`valle.js`, `estrellas.js`): diez miradores con catalejo; `HITOS` son los sitios que se buscan y `safari` la fauna (la da `cabreras.fauna()`). Observatorio con siete constelaciones de verdad (`CIELO`, J2000) que se unen con el dedo.
- **La luz** (`ovni.js`): misiones `luz1` y `luz2`; al acabar, el platillo se pilota.
- **Retén** (`reten.js`): avisos al azar (fuego con `incendio.empieza` o rescate), ensayo con bidones y cuatro categorías (`RANGOS`). La autobomba (`isTruck`, `reten`) riega con `incendio.canon`; el helicóptero (`bambi`) carga y suelta agua desde `aereo.js`.
- **Maniobras** (`maniobras.js`): once aros sobre siete obstáculos (`AROS`), medallas (`MEDALLAS`), tirolina y noche con focos (`foco`, `vistoEn`). Un corredor automático sin fallos la hace en 34,7 s de juego; de ahí salen los tiempos. Con el oro se saca el tanque.
- **Segunda cantera** (`cantera.js`): `creaCantera(g, op, deps, sitio)` con `CADALSO` y `PANTANO`. `junta()` da una fachada que contesta la más cercana. En la del pantano hay voladura diaria: cuatro cargas y detonador.
- **Batida** (en `reten.js`): `caza.empieza({ solo: { jabali: 6, … } })` limita las especies; matar protegidos resta.
- **Memoria**: de calidad media para abajo las fotos de los modelos se quedan en 512 (`subidas.js`, `ladoModelo`) y los relieves en 256. Media pasó de 877 a 679 MB y ya cumple el tope.
- **Ojo**: lo pintado en el suelo encima de `tierra` va en `asfalto` o `raya`; con el material normal la tierra lo tapa. El suelo de un sitio nuevo se aplana en `EXPL` (`comarca-previa.js`).

## Dos pueblos y una central (31-12, app 0.19.0)
Une lo que había suelto. Datos de la partida en `S.nx`: `frente`, `ctl`, `gua`, `ani`, `pla`, `cam`, `paz`.
- **Guerra de barrios** (`frente.js`, con la cabeza de `tropa.js`): aviso de reunión, convoy y toma con barra. Tres tácticas (`TACTICAS`), recuerdan la que les falló en cada barrio, se cubren, flanquean y huyen si quedan tres de cada diez. En la sala lanza el ataque quien la lleva; viaja como mensaje normal (`parte`, `leeParte`) y `test:aparatos` lo comprueba.
- **Controles** (`control.js`): `SITIOS` y `montados(dia, hora)`. Señal de alto, papeles, alcoholímetro (`sopla`), registro del maletero, multa, coche inmovilizado o detención. Escapar es posible y caro: pinchos y patrulla. Una misión lo permite con `control: 'pelayos'`; en las demás no paran.
- **Guardas** (`guardas.js`): `RECINTOS` cerrados (central y base) y de paso libre (Costa de Madrid, San Ramón, Pelayos). Sospechan, avisan, alarma, refuerzo propio y llamada a la Guardia Civil (`PLAZOS`): si caen antes de llamar, no hay sirenas. Las cámaras se cortan (`corte`).
- **Animales** (`animales.js`): perro o gato de la protectora, que acompaña y ayuda; gatos por la calle que huyen si corres.
- **Plaza y deporte** (`plaza.js`): la plaza de toros se puede pisar (`g.PLAZA`; `hgt` deja llano el ruedo). Recorte sin daño al toro, penaltis en el campo de fútbol, velada en el pabellón y tres puestos de vigía de tres niveles que dan más aviso y se pueden volar. `BU` se rellena al montar: antes de eso la plaza no existe.
- **Campo** (`campestre.js`): Barberillo, corro de velas, molino, seis puestos de pesca con pez y hora, y Villa Zoraida. **La villa es inventada** y no señala ninguna casa real.
- **Tercera parte** (`contable.js`): capítulos 18 a 22. «La Contable» paga a los dos pueblos para que se peleen y nadie mire a la central. Al acabar, `S.nx.paz` y los ataques tardan más.
- **Rumores nuevos** (`rumores.js`): `senda` y `corro`.
- **Coste**: los semáforos van en una sola malla con color por luz; matrículas y tubos de escape solo de cerca; los puestos de vigía no se pintan desde el otro lado del pueblo. Mínimo: 226 a 230 dibujos en la Corredera (tope 240).
- **Ojo**: `Molde.pon` necesita color siempre; sin él la malla revienta al cerrarse.

## Decorado con peso (31-12, app 0.20.0)
Edificios y piezas hechos en Blender, conducción sin saltos, puntería que engancha y botín en el suelo.
- **Obras** (`obras.js`, `scripts/blender/arq.py`): mansión, plaza de toros y Villa Zoraida. Cada una es una sola malla con sombra y faroles horneados y una textura por capas compartida (`capas.webp`; `capas-m.webp` en el móvil). Rehacer una: `python scripts/blender/plaza.py next/obras` (Blender 5.x como módulo de Python). En un sitio se pone con `k.obra('plaza', { y, paleta, choca })`; los choques y suelos viajan dentro del `.bin`. De lejos y en Mínima no se dibuja el detalle fino. Suelos bajo una obra: material `losa`, no `acera` (la acera se adelanta y tapa los cantos).
- **Calles** (`detalle.js`, `muebles.py`): balcones con geranios y mantones, paredes de macetas azules, retablos de azulejo, bancos de azulejo, tinajas, pozo, carro y farolillos de feria junto a la plaza. Rehacer: `python scripts/blender/muebles.py next/muebles-datos.js`.
- **Atrezo** (`atrezo.js`; piezas en `ATREZO` de `muebles.py`, salen con `python scripts/blender/muebles.py next/atrezo-datos.js`): `DECORADOS` tiene mando, barrio, puesto, monte y verbena. `atrezo.levanta(tipo, x, z, { de, calidad, sin, fijo })` busca hueco pieza a pieza, une todo en una malla, pone choques y se retira solo. Lo usan los corros de enemigos, la reunión y los barrios tomados, los campamentos, las fiestas y las peleas de misión, que se montan antes de que llegues. Los cajones se abren cuando no queda nadie en pie.
- **Cofres y base**: cofre de Blender con los herrajes del color de su rareza (en Baja y Mínima, el de cajas); banco, almacén, barriles y alambrada de la base también, y al romperse vuelven a las cajas con sus daños (`muros.js`).
- **Conducción** (`ruedas.js`, `fisica.js`, `choques.js`): la rueda copia el suelo y el coche no despega en los baches; el golpe de una caída se reparte entre coche y ocupantes.
- **Puntería** (`iman.js`): al apuntar o disparar, la vista va a quien te ataca y lo sigue; un tirón cambia de blanco. En coche elige `iman.auto()`. Con ratón ayuda poco.
- **Cuerpo al volante** (`volante.js`): manos en el aro, brazo por la ventanilla al disparar, y en primera persona por dentro si el blanco está al otro lado. `TIMON` guarda el timón de cada lancha.
- **Salir de la app** (`ausente-previa.js`, `sigue.js`): se calla, se guarda y se pausa; si Android mata el proceso, se vuelve al mismo sitio, coche, misión y sala. En línea los demás siguen jugando.
- **Botín** (`despojo.js`, `icono.js`, `suelto.js`): lo que rompes y a quien tumbas suelta iconos en el suelo; los cuerpos se quedan; cada tipo de coche da un recambio distinto que se vende o paga un arreglo.
- **Memoria**: `aprieta()` en `molde.js` y `aligera()` en `game.js` guardan normales en un byte y colores en dos. Mallas en Baja: de 308 a 289 MB.
- **Ojo**: `atrezo-datos.js` llega después de empezar; `pieza()` da `null` hasta entonces. Lo que se añada debe tener plan B.

## Más fácil, con hilo y con caminos (01-01, app 0.21.0)
Pensado para quien no ha jugado nunca: pocos botones, una cosa cada vez y siempre algo que hacer.
- **Pantalla fácil** (`facil.js`, `hud.js`, `interfaz.css`): botones con nombre, saltar el más grande, flechas en el suelo y cinco pasos para aprender. Al abrir el juego y al reaparecer sale una tarjeta con dónde estás y qué puedes hacer. Nunca más de una ayuda a la vez: las demás miran `facil.calma`.
- **El camino** (`camino.js`): 11 pasos encadenados, de juntar madera al pico de nivel 3, que enlazan árboles, banco, cantera, base, trialera, tren, cofres hundidos y cueva. Es una sugerencia de esa tarjeta, no obliga, y cuenta lo que ya tengas hecho. Se guarda en `nx().cam`.
- **Consejos** (`consejos.js`): según lo que te pasa, uno cada vez y una sola vez por partida (`nx().dicho`). `nx().con` es otra cosa: la gente que conoces.
- **Láminas de carga** (`carga.js`): Ismajaki y tres más al azar. Se hacen con capturas del juego y `scripts/next-escenas.py`.
- **Historia** (`mensajes.js`, `faro.js`): las llamadas han pasado a mensajes y la banda se conoce poco a poco. La misión principal se ve de lejos en naranja y empieza al quedarse un segundo en el círculo.
- **Casa**: Ismajaki vive en (260, 480). `ultimo.js` muda las partidas que dormían en la vieja, y se aparece donde lo dejaste.
- **Agua** (`nado.js`, `buceo.js`, `cueva.js`): nadar y bucear en todo el pantano, cofres hundidos y la cueva de la Encantada, que es inventada.
- **Tren** (`tren.js`, `vagon.js`, `via.js`): locomotora de vapor, coches de madera por los que se anda, plataforma para subir el coche, revisor, cuatro viajeros y un maletín que buscar. Para en San Martín, Pelayos, la presa, el apeadero de Navas y el Cofio.
  - Lo real: la línea Madrid–Villa del Prado–Almorox iba a tener un ramal hasta San Martín. Se hizo obra y hasta una inauguración con una locomotora traída por carretera, pero nunca llevó viajeros. Fuentes: [Spanish Railway](https://www.spanishrailway.com/ferrocarril-de-san-martin-de-valdeiglesias-al-valle-del-tietar/) y [A21](https://a21.es/el-sueno-del-tren-en-una-noche-de-verano/).
  - Lo inventado: el tramo de la presa al Cofio, el apeadero de Navas y todos los personajes.
- **Carreteras y monte** (`sendas.js`; asfalto en `game.js`, `TONO`): cada tipo con su tono, hitos, entradas al pueblo, pistas de tierra con roderas, matorral y tres trialeras de losas con un 4x4 aparcado abajo. Los turismos se frenan en la roca.
- **Choques** (`collideCar` y choque entre coches en `game.js`, `trompo` en `fisica.js`): se dañan los dos, y un golpe fuera del centro los hace girar.
- **Ritmo** (`ritmo.js`): si el móvil no llega a 60, se queda fijo en 30 en vez de ir a saltos.
- **Ojo**: `flota.saca(n, color)` te sienta en el coche; para dejarlo aparcado, tercer parámetro a `true`. Un peatón sin calle (`seg` nulo) para el juego: usa `echar()`.

## Con mando y con motor (01-01, app 0.22.0)
- **Mando** (`pad.js`): cualquier mando estándar. Los botones se vuelven las teclas de siempre, así que lo nuevo que tenga tecla ya funciona; el gas, el freno y el giro van con todo su recorrido. En las ventanas, la cruceta salta entre botones (solo los que de verdad se ven), A pulsa y B cierra. Una ventana nueva debe llevar `role="dialog"` para que el mando la encuentre, y su botón de cerrar, la clase `close`.
- **Créditos** (`creditos.js`): en la portada y en Pausa. Salen de `CREDITOS.md`: no hay otra lista que mantener.
- **Edición de tienda**: `npm run -s app:pc -- --tienda` pone `window.__tienda` y quita las emisoras de internet.
- **Motores** (`motor.js`, `motores-datos.js`, `scripts/motores-reales.py`): grabaciones reales (CC0) enderezadas a varios regímenes. En `GRABADOS`, `b` son muestras a 32.000 Hz, no segundos.
- **Turbo y hacer rueda** (`brio.js`, `fisica.js`): cada motor con su empuje; freno y gas a la vez, rueda.
- **Vinilos y sombra** (`libreas.js`), **figuras de avión y helicóptero** (`acro.js`).
- **Coches exclusivos** (`scripts/next-coches.mjs`): trasgo, cierzo, morlaco, avispa, granito, coloso y bravia. Nombres inventados; algunos recuerdan a coches reales (`docs/steam.md`).
- **Jugador automático** (`scripts/juega.mjs`): empieza de cero solo con los mandos y apunta dónde se atasca. `node scripts/juega.mjs 25 --seg=290 --semilla=1 --rastro --fotos=carpeta`.
- **Primeros capítulos**, ajustados con el jugador automático:
  - Sin emboscadas al azar (`stepGate` en `game.js`) hasta el tercero ni ataques de otros pueblos (`frente.js`) hasta el cuarto.
  - Daño a la mitad en los cinco primeros y un tercio menos en los dos siguientes (`perdona` en `facil.js`); la mitad más de tiempo en los cuatro primeros.
  - En las peleas de los seis primeros capítulos no acude la policía por los golpes, ni suben las estrellas al huir (`estrellas` en `ley.js`); son cuatro rivales como mucho y se huye con dos estrellas. Al empezar una huida, hasta el octavo: 12 s de ventaja y vida a 70 como poco (`beginStep`).
  - El puñetazo elige primero a quien te pega, no al amigo de en medio. Subido a un coche ya no eres intocable. Los rivales rodean también las paredes de cerca (`tapado50`).
  - El avance de capítulo se guarda al acabar la misión, no al final de la escena (`storyMk.escena`).
  - El GPS marca solo el capítulo siguiente, y el círculo de la misión es mayor si llegas en coche (`EN_COCHE` en `faro.js`).
- **Coche encajado** (`salida.js`): si pisas y no sales del sitio, vuelve a la calle. Hacer rueda o esperar parado no cuenta.
- **Comprobar un paquete**: `node scripts/paquete-arranca.mjs <carpeta>`; con la edición de tienda falla si queda alguna emisora en directo.
