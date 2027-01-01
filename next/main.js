// Valdeiglesias Next: se engancha al momento de pintar del juego. game.js no se toca ni se copia.
import { cubierta } from './cubiertas.js';
import { cojea, conduce, dano, punta, trompo } from './fisica.js';
import { creaImagen } from './imagen.js';
import { creaLuces } from './luces.js';
import { creaCoches } from './coches.js';
import { creaEscritorio } from './escritorio.js';
import { creaPad } from './pad.js';
import { creaCreditos } from './creditos.js';
import { creaFlota } from './flota.js';
import { creaRobo } from './robo.js';
import { creaTaller } from './taller.js';
import { creaPelea } from './pelea.js';
import { creaCharla } from './charla.js';
import { creaCarreras } from './carreras.js';
import { creaEscenas } from './escenas.js';
import { creaCuerpos } from './cuerpos.js';
import { creaGente } from './gente.js';
import { creaPueblo } from './pueblo.js';
import { creaCielo } from './cielo.js';
import { creaHierba } from './hierba.js';
import { creaCalle, despeja } from './calle.js';
import { creaTejados } from './tejados.js';
import { creaDetalle } from './detalle.js';
import { creaAtrezo } from './atrezo.js';
import { creaSubidas } from './subidas.js';
import { creaTijera } from './tijera.js';
import { creaSonido } from './sonido.js';
import { creaActua } from './actua.js';
import { creaHud } from './hud.js';
import { creaVida } from './vida.js';
import { preparaSuelo } from './suelo.js';
import { creaPoda } from './poda.js';
import { creaBosque } from './bosque.js';
import { creaArboleda } from './arboleda.js';
import { creaCortafuegos } from './cortafuegos.js';
import { creaSendas } from './sendas.js';
import { creaCampo } from './campo.js';
import { creaComarca } from './comarca.js';
import { creaLanchas } from './lancha.js';
import { creaArsenal } from './arsenal.js';
import { creaCargador } from './cargador.js';
import { manejo, creaAereo } from './aereo.js';
import { creaObrador } from './sitio.js';
import { creaSitios } from './sitios.js';
import { creaSitios2 } from './sitios2.js';
import { creaEscalada } from './escalada.js';
import { creaNeones } from './neones.js';
import { creaSalto } from './salto.js';
import { creaCumbres } from './cumbres.js';
import { creaTren } from './tren.js';
import { creaVagon } from './vagon.js';
import { creaIncendio } from './incendio.js';
import { creaGuion } from './guion.js';
import { creaAlemania } from './alemania.js';
import { creaCronica } from './cronica.js';
import { NOMBRES } from './nombres.js';
import { creaTrucos } from './trucos.js';
import { creaJinete } from './jinete.js';
import { creaPostura } from './postura.js';
import { creaFijador } from './fijador.js';
import { creaRuedas, pesa } from './ruedas.js';
import { creaLugares } from './lugares.js';
import { creaVisibles } from './visibles.js';
import { creaRitmo, ESCALAS, VISTAS, creaPauta } from './ritmo.js';
import { creaProgreso } from './progreso.js';
import { creaFinca } from './finca.js';
import { creaEditor } from './editor.js';
import { creaSalas, nombreSitio } from './salas.js';
import { creaMovil, comparte, invita } from './movil.js';
import { creaValle } from './valle.js';
import { creaPueblos } from './pueblos.js';
import { creaHistorico } from './historico.js';
import { creaDespojo } from './despojo.js';
import { creaMuertos } from './muertos.js';
import { creaBuceo } from './buceo.js';
import { creaNado } from './nado.js';
import { creaConsejos } from './consejos.js';
import { creaCamino } from './camino.js';
import { SITIO as CANTERA } from './cantera.js';
import { creaReactor } from './reactor.js';
import { creaFuegos } from './fuegos.js';
import { creaDeriva } from './deriva.js';
import { creaMecanico } from './mecanico.js';
import { creaAccion } from './accion.js';
import { creaRadio } from './radio.js';
import { creaCasa } from './casa.js';
import { creaRopa } from './ropa.js';
import { creaGuia } from './guia.js';
import { creaPanel, opciones } from './panel.js';
import { creaAltura } from './altura.js';
import { creaMonumentos } from './monumentos.js';
import { creaTiro } from './tiro.js';
import { creaCohete } from './cohete.js';
import { creaMandos } from './mandos.js';
import { creaTactil } from './tactil.js';
import { creaBrio } from './brio.js';
import { creaSalida } from './salida.js';
import { creaFacil } from './facil.js';
import { creaLadera } from './ladera.js';
import { creaSkate } from './skate.js';
import { creaAjenos } from './ajenos.js';
import { creaRetratos } from './retratos.js';
import { creaFaro } from './faro.js';
import { creaMensajes } from './mensajes.js';
import { creaPersonaje } from './personaje.js';
import { creaPunteria } from './punteria.js';
import { creaConsistorio } from './consistorio.js';
import { creaAirsoft } from './airsoft.js';
import { creaBatalla } from './batalla.js';
import { creaGatillo } from './gatillo.js';
import { alza, creaVista } from './vista.js';
import { creaPorte } from './porte.js';
import { creaComercio } from './comercio.js';
import { creaSolidos } from './solidos.js';
import { creaGestos } from './gestos.js';
import { creaNoche } from './noche.js';
import { creaRetos } from './retos.js';
import { creaCaza } from './caza.js';
import { creaGrupo } from './grupo.js';
import { creaPase } from './pase.js';
import { creaVoz, sesion } from './voz.js';
import { creaPartida } from './partida.js';
import { creaPromotor } from './promotor.js';
import { creaMapa } from './mapa.js';
import { creaBandas } from './bandas.js';
import { creaConquista } from './conquista.js';
import { creaContable } from './contable.js';
import { creaCampestre } from './campestre.js';
import { creaPlaza } from './plaza.js';
import { creaAnimales } from './animales.js';
import { creaGuardas } from './guardas.js';
import { creaControl } from './control.js';
import { creaTropa } from './tropa.js';
import { creaFrente } from './frente.js';
import { vistehelicoptero } from './helicoptero.js';
import { creaVecinos } from './vecinos.js';
import { creaGuerrilla } from './guerrilla.js';
import { creaChatarra } from './chatarra.js';
import { creaCoche } from './coche.js';
import { creaLogros } from './logros.js';
import { creaOscuro } from './oscuro.js';
import { creaLey } from './ley.js';
import { creaPatrulla } from './patrulla.js';
import { creaVecindad } from './vecindad.js';
import { creaGolpeo } from './golpeo.js';
import { creaSabotaje } from './sabotaje.js';
import { creaRincones } from './rincones.js';
import { creaHoy } from './hoy.js';
import { creaMunicipal } from './municipal.js';
import { creaSuelto } from './suelto.js';
import { creaRumores } from './rumores.js';
import { creaArmeria } from './armeria.js';
import { creaEstreno } from './estreno.js';
import { creaCine } from './cine.js';
import { creaCuadrilla } from './cuadrilla.js';
import { CADALSO, creaCantera, junta, PANTANO } from './cantera.js';
import { creaReten } from './reten.js';
import { creaManiobras } from './maniobras.js';
import { creaBanco } from './banco.js';
import { creaChoques } from './choques.js';
import { creaClanes } from './clanes.js';
import { creaSucesos } from './sucesos.js';
import { creaRatas } from './ratas.js';
import { creaTiempo, pontelo } from './tiempo.js';
import { creaDestino } from './destino.js';
import { creaEscuadron } from './escuadron.js';
import { creaClandestino } from './clandestino.js';
import { creaCosta } from './costa.js';
import { creaUltimo } from './ultimo.js';
import { creaSigue } from './sigue.js';
import { creaVolante } from './volante.js';
import { creaIman } from './iman.js';
import { creaTanque } from './tanque.js';
import { creaRuinas } from './ruinas.js';
import { creaAcampada } from './acampada.js';
import { creaBancal } from './bancal.js';
import { creaBici } from './bici.js';
import { claro } from './claro.js';
import { creaFilones } from './filones.js';
import { creaMaquinas } from './maquinas.js';
import { creaFlacos } from './flacos.js';
import { creaCaserio } from './caserio.js';
import { creaBotin } from './botin.js';
import { ariete, coraza } from './yermo.js';
import { creaGredos } from './gredos.js';
import { creaGuisando } from './guisando.js';
import { creaCabreras } from './cabreras.js';
import { creaEstrellas } from './estrellas.js';
import { creaOvni } from './ovni.js';
import { clase, compuerta, grafica } from './equipo.js';

await window.__esperaCom; // si el código llega antes que los datos, sin esto se quedaba con el mapa corto
const g = window.__game;
if (!g?.renderer) console.error('Next: el juego no ha arrancado');
else {
  const tactil = document.body.classList.contains('touch'), gpu = grafica(g.renderer.getContext()), equipo = clase(gpu, navigator.deviceMemory, tactil), op = opciones(tactil, equipo), luces = creaLuces(g), img = creaImagen(g, op, luces), sube = creaSubidas(g, img.pinta, op), coches = creaCoches(g, op), flota = creaFlota(g, op), robo = creaRobo(g, op, flota), taller = creaTaller(g, op, flota), pelea = creaPelea(g, op), charla = creaCharla(g, op, pelea), carreras = creaCarreras(g, op, flota), escenas = creaEscenas(g, op), cuerpos = creaCuerpos(g, op), gente = creaGente(g, op, img, sube), pueblo = creaPueblo(g, op), comarca = creaComarca(g, op, pueblo.u), arsenal = creaArsenal(g, op), lanchas = creaLanchas(g, op, comarca, arsenal), aereo = creaAereo(g, op, comarca, arsenal), extra = {}, obrador = creaObrador(g, op, comarca), sitios = creaSitios(g, op, comarca, obrador, extra), _s2 = creaSitios2(g, op, comarca, obrador, sitios, extra), escalada = creaEscalada(g, op, aereo), tren = creaTren(g, op, comarca, obrador, sitios, extra), campo = creaCampo(g, op, pueblo), jinete = creaJinete(g, op), postura = creaPostura(g), lugares = creaLugares(g, op, campo), cielo = creaCielo(g, op), hierba = creaHierba(g, op), calle = creaCalle(g, op), tijera = creaTijera(g, op), tejados = creaTejados(g, op, pueblo), detalle = creaDetalle(g, op, tejados), solidos = creaSolidos(g, op, { detalle, coches, luces }), tanque = creaTanque(g, op, { arsenal, comarca, extra, obrador }), ruinas = creaRuinas(g, op, { pueblo, solidos, detalle, pinta: img.pinta }), poda = creaPoda(g, op), visibles = creaVisibles(g, op, img.adelanta), bosque = creaBosque(g, op), sonido = creaSonido(g, op), vida = creaVida(g, op, detalle, sonido), hud = creaHud(g), actua = creaActua(g), prog = creaProgreso(g), pase = creaPase(g, op, { prog }), finca = creaFinca(g, op, prog, taller, lugares), editor = creaEditor(g, op, prog, finca), salas = creaSalas(g, op, prog, flota, carreras, lugares), incendio = creaIncendio(g, op, comarca, aereo, extra), _n = extra.N = NOMBRES, guion = creaGuion(g, op, { arsenal, extra }), alemania = creaAlemania(g, op, { flota, guion, extra }), cronica = creaCronica(g, op, { comarca, lanchas, aereo, arsenal, tren, extra, sitios, escalada, incendio, alemania, guion, flota, prog, obrador }), valle = creaValle(g, op, comarca, obrador, prog, guion), historico = creaHistorico(g, op, { obrador, prog, valle, guion, arsenal }), muertos = creaMuertos(g, op, valle, prog, arsenal), vagon = creaVagon(g, op, { tren, prog }), buceo = creaBuceo(g, op, comarca, obrador, prog, extra), nado = creaNado(g, op, { comarca, escalada, buceo, prog }), reactor = creaReactor(g, op, obrador, sitios, extra, incendio), deriva = creaDeriva(g, op, campo, prog), mecanico = creaMecanico(g, op, obrador), fuegos = creaFuegos(g, op), _t = valle.todas = () => fuegos.lanza(g.player.x, g.player.z, 18), escuadron = creaEscuadron(g, op, aereo, arsenal), altura = creaAltura(g, op, { obrador, aereo, extra, prog }), punteria = creaPunteria(g), airsoft = creaAirsoft(g, op, { obrador, arsenal, punteria }), _consistorio = creaConsistorio(g, op, obrador), _monumentos = creaMonumentos(g, op, { obrador }), batalla = creaBatalla(g, op, { arsenal, punteria }), caza = creaCaza(g, op, { obrador, arsenal, prog, punteria, comarca }), grupo = creaGrupo(g, op, { salas, airsoft, batalla, caza, deriva, arsenal, guion, prog, extra }), gatillo = creaGatillo(g, { grupo }), vista = creaVista(g, op, { arsenal, prog, choca: batalla.choca, tapa: batalla.tapa, gatillo, gente }), iman = creaIman(g, op, { vista, arsenal, choca: batalla.choca }), porte = creaPorte(g, op, { arsenal, gente, vista, alza }), volante = creaVolante(g, op, { flota, postura, porte, arsenal, vista, jinete }), gestos = creaGestos(g, op, { salas }), retos = creaRetos(g, { prog }), noche = creaNoche(g, op, { salas, grupo, prog, gestos, fuegos: { lanza: (...a) => fuegos.lanza(...a) } }), voz = creaVoz(g, op, salas), promotor = creaPromotor(g, op, { obrador, incendio, prog, extra }), comercio = creaComercio(g, op, { obrador, taller, promotor, mecanico, prog }), cohete = creaCohete(g, op, { obrador, aereo, prog, extra }), mandos = creaMandos(g), ladera = creaLadera(g, op, { comarca, obrador, aereo, prog, mandos }), salto = aereo.salto = creaSalto(g, op, { aereo, altura, ladera, prog, mandos }), cumbres = creaCumbres(g, op, { obrador, escalada, salto, prog }), neones = creaNeones(g, op, { obrador }), skate = creaSkate(g, op, { obrador, prog, mandos, cohete, ladera }), retratos = creaRetratos(g, op, { gente, extra }), faro = creaFaro(g, op, { retratos }), personaje = creaPersonaje(g, op, { gente, prog, retratos }), tiro = creaTiro(g, op, { obrador, arsenal, prog, extra }), bandas = creaBandas(g, op, { arsenal, prog, extra }), conquista = creaConquista(g, op, { bandas, salas, prog, extra }), vecinos = creaVecinos(g, op, { finca, salas, prog, arsenal }), sucesos = creaSucesos(g, op, { prog, extra, comercio }), guerrilla = creaGuerrilla(g, op, { prog, arsenal, bandas, salas, comarca, extra }), chatarra = creaChatarra(g, op, { obrador, guerrilla, prog, arsenal }), clanes = creaClanes(g, op, { salas, guerrilla, pase }), ratas = creaRatas(g, op, { obrador, arsenal, prog, extra, guion }), tiempo = (pontelo(g), creaTiempo(g, op, { prog, incendio, extra })), clandestino = creaClandestino(g, op, { taller, coches }), costa = creaCosta(g, op, { comarca, obrador, deriva, taller, guion, extra, prog }), trucos = creaTrucos(g, { escuadron, aereo, lanchas, comarca, extra, incendio, muertos, reactor, fuegos }), movil = creaMovil(g, op, { prog, finca, editor, salas, carreras, lugares, flota, taller }), mensajes = creaMensajes(g, op, { prog, retratos, movil }), accion = creaAccion(g, op, { arsenal, sonido, prog }), radio = creaRadio(g, op), ropa = creaRopa(g, op, { prog, gente }), casa = creaCasa(g, op, { prog, flota, taller, obrador, sitios, extra, sonido, ropa }), guia = creaGuia(g, op, { guion, cronica, incendio, prog, extra }), destino = creaDestino(g, op, { guia });
  const partida = creaPartida(g, { salas, comparte: (c, b) => comparte(invita(c), b) }); movil.sigue(partida); finca.usaEditor(editor); comarca.monte?.usa(bosque); const arboleda = creaArboleda(g, op, bosque.copas, comarca), sendas = creaSendas(g, op, comarca, prog), consejos = creaConsejos(g, op, { prog, luces }), cortafuegos = comarca.on ? creaCortafuegos(g, op, comarca, prog) : { antes() {} }; hierba.tapa = (x, z) => rincones.tapa(x, z) || campestre.tapa(x, z) || municipal.tapa(x, z) || cantera.tapa(x, z) || cabreras.tapa(x, z) || ovni.tapa(x, z) || reten.tapa(x, z) || maniobras.tapa(x, z) || caserio.tapa(x, z) || guisando.tapa?.(x, z) || finca.tapa(x, z) || cumbres.tapa(x, z) || (Math.abs(x + 338) < 21 && Math.abs(z + 338) < 14); const ultimo = creaUltimo(g, { prog, comarca }), sigue = creaSigue(g, op, { ultimo, flota, salas }), ajenos = creaAjenos(g, { salas, ladera, skate }); finca.alCambiar(hierba.limpia); carreras.llama(nombreSitio);
  const aviso = document.getElementById('hint'); let quita = 0;
  const avisa = (t) => { aviso.textContent = t; aviso.style.opacity = 1; clearTimeout(quita); quita = setTimeout(() => { aviso.style.opacity = 0; }, 2600); };
  sesion(false);
  const mandosMovil = creaTactil(g, op, manejo); aereo.tactil = mandosMovil;
  creaEscritorio(g); creaCreditos(); const pad = creaPad(g, { avisa, pausa: (si) => g.pausa(si) }), panel = creaPanel(g, op, avisa), r = g.renderer, pos = new THREE.Vector3(), giro = new THREE.Quaternion();
  let ult = performance.now(), roto = false, lento = 0;
  const mapa = document.getElementById('ovMap'), pausa = document.getElementById('ovPause'), portada = document.getElementById('start'), parado = () => mapa?.classList.contains('on') || pausa?.classList.contains('on') || document.hidden;

  // la resolución la lleva Next en todos los equipos (el ajuste del juego solo mira cada 3 s y no pasa de 1 en el móvil)
  const topeR = () => Math.max(0, ESCALAS.filter((e) => e <= Math.max(1, devicePixelRatio)).length - 1), pauta = creaPauta(), CUADRO = () => op.directo || pauta.a30 ? 33.3 : 16.7, ritmo = creaRitmo(!tactil && op.rtx ? topeR() : 4, topeR(), CUADRO(), tactil ? op.directo ? 1 : 2 : 0), ponPR = r.setPixelRatio.bind(r), escala = () => Math.min(Math.max(1, devicePixelRatio), ESCALAS[ritmo.i]);
  r.setPixelRatio = () => ponPR(escala()); ponPR(escala());
  const puerta = compuerta(33.3); let directo = op.directo, fino = op.ultra, rtx0 = !!op.rtx;
  /** Hasta dónde llegan los árboles buenos: cada uno son 7.000 triángulos. */
  function arboles() { g.ARB.radio = tactil ? { minimo: 24, bajo: 36, medio: 48 }[op.nivel] ?? 75 : op.rtx ? 150 : op.directo ? 32 : 110; }
  /** Tras cambiar de calidad: ritmo, sombras y materiales. */
  function aplica() {
    arboles(); pauta.reinicia(); ritmo.reinicia(CUADRO()); op.vista = 1; ponPR(escala()); sombras(); sombraFina();
    if (directo === op.directo) { if (fino !== op.ultra || rtx0 !== !!op.rtx) { fino = op.ultra; rtx0 = !!op.rtx; pueblo.rehace(); } return; } directo = op.directo; fino = op.ultra; rtx0 = !!op.rtx; pueblo.rehace(); flota.rehace(); g.scene.traverse((o) => { for (const m of [].concat(o.material || [])) m.needsUpdate = true; });
  }
  // el juego apaga las sombras en todos los móviles: en los potentes se encienden, y en los justos se quedan las manchas bajo cada cosa
  function sombras() { if (!tactil) return; const si = op.nivel === 'medio' || op.nivel === 'alto'; if (r.shadowMap.enabled === si) return; r.shadowMap.enabled = g.sun.castShadow = si; g.scene.traverse((o) => { for (const m of [].concat(o.material || [])) m.needsUpdate = true; }); }
  /** En Ultra y RTX, el mapa de sombras va a 4096 px. */
  function sombraFina() { const q = tactil ? 1024 : op.ultra && r.capabilities.maxTextureSize >= 8192 ? 4096 : 2048, s = g.sun.shadow; if (s.mapSize.x === q) return; s.mapSize.set(q, q); s.map?.dispose(); s.map = null; r.shadowMap.needsUpdate = true; }
  sombraFina();
  let otraPR = false, sombra = 0, pend = false; // fotogramas desde la última vez que se repintó el mapa de sombras
  // el teléfono de la portada no pinta nada: se aprovecha para compilar y subir texturas sin prisa
  let caliente = 0, vuelta = 0;
  const intenta = (n, f) => { try { return f(); } catch (e) { console.error('Next, al preparar ' + n + ': ' + (e?.stack || e)); return false; } }; // si una parte falla, las demás se preparan igual
  function calienta(cam, jugando = false) {
    if (caliente === 0) { if ((pueblo.listo && bosque.listo && campo.prepara() && tejados.prepara(12) && detalle.prepara(12)) || performance.now() > 25000) caliente = 1; }
    else if (caliente === 1) { caliente = 2; intenta('el bosque', () => bosque.empieza()); intenta('los cuadros', () => tijera.empieza()); }
    else if (caliente === 2) { intenta('la comarca', () => comarca.antes(.2)); const t = performance.now(); while (intenta('los sitios', () => obrador.adelanta(tactil ? g.player : null))) if (performance.now() - t > 8) return; caliente = 3; }
    else if (caliente === 3) { caliente = 4; sombras(); intenta('la calle', () => calle.prepara()); intenta('los materiales', () => img.calienta(g.scene, cam)?.catch(() => {})); for (const x of Object.values(pueblo.u)) sube.foto(x.value); sube.apunta(g.scene, g.player.x, g.player.z); }
    if (!jugando) sube.antes(false);
  }
  // Quien pulsa JUGAR nada más verlo espera aquí a que todo esté subido, con su porcentaje, en vez de sufrirlo a tirones por la calle. Nunca más de 12 s (22 en el móvil: más vale esperar aquí que a tirones por la calle)
  const botonJugar = document.getElementById('go'); let turno = 0, abriendo = false, vistos = 0; const lista = () => caliente === 4 && sube.falta === 0;
  botonJugar?.addEventListener('click', (e) => {
    if (!e.isTrusted) return; window.__carga?.abre(.1, 'Aparcando los coches'); abriendo = true; if (roto || lista()) return; e.stopImmediatePropagation(); e.preventDefault(); if (turno) return;
    if (tactil) try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch?.(() => {}); } catch { /* sin pantalla completa */ } // solo se puede pedir en el mismo toque
    const t0 = performance.now(), txt = botonJugar.textContent; turno = setInterval(() => { const k = caliente < 4 ? caliente * .1 : .4 + .6 * (1 - sube.falta); botonJugar.textContent = `PREPARANDO ${Math.round(k * 100)} %`; window.__carga?.pon(k * .9, k < .4 ? 'Plantando el monte' : 'Pintando fachadas'); if (!lista() && !roto && performance.now() - t0 < (tactil ? 22000 : 12000)) return; clearInterval(turno); turno = 0; botonJugar.textContent = txt; botonJugar.click(); }, 120);
  }, true);

  /** ¿Tiene su propia cámara lo que se está haciendo? */
  const otraVista = () => !!(vagon.on || cohete.on || ladera.on || salto.on || skate.on || promotor.on || noche.on || grupo.mira || tiro.on || taller.on || ropa.on || casa.on || editor.on || pelea.on || charla.con || buceo.D || valle.mirando || lugares.sentado || robo.fase);

  r.render = (scene, cam) => {
    if (!g.firme && !roto) preparaSuelo(g);
    // solo la vista principal del jugador: ni fotos del cielo, ni el directo del móvil, ni minijuegos
    if (roto || scene !== g.scene || r.getRenderTarget() || cam.near !== .3 || r.getScissorTest()) return img.pinta(scene, cam);
    if (otraPR && portada.style.display === 'none') { otraPR = false; ponPR(escala()); }
    const t = performance.now(), ms = t - ult, dt = parado() ? 0 : Math.min(.05, ms / 1000); ult = t;
    const jugando = portada.style.display === 'none';
    if (jugando && abriendo) { window.__carga?.pon(.92 + vistos * .006, 'Encendiendo las farolas'); if (++vistos > 14 && ms < 90 || vistos > 45) { abriendo = false; vistos = 0; window.__carga?.cierra(); } } // los primeros fotogramas, los más pesados, los tapa la lámina
    partida.late(ms); if (!jugando) { sigue.antes(0); salas.antes(Math.min(.2, ms / 1000)); if (luces.busca()) { pueblo.antes(); calienta(cam); } return; } // la portada tapa el juego: no se pinta detrás
    if (caliente < 4 && (vuelta = (vuelta + 1) % 4) === 0) calienta(cam, true); // si se entró antes de acabar, lo que falta se prepara poco a poco
    sombras(); const fov = cam.fov;
    try {
      pos.copy(cam.position); giro.copy(cam.quaternion);
      sube.antes(true); coche.antes(dt); logros.antes(dt); oscuro.antes(dt); ley.antes(dt); patrulla.antes(dt); actua.antes(dt); vecindad.antes(dt); golpeo.antes(dt); sabotaje.antes(dt); rincones.antes(dt); hoy.antes(dt); municipal.antes(dt); cantera.antes(dt); cabreras.antes(dt); estrellas.antes(dt); ovni.antes(dt); reten.antes(dt); maniobras.antes(dt); despojo.antes(dt); suelto.antes(dt); cortafuegos.antes(dt); sendas.antes(dt); cuadrilla.antes(dt); tropa.antes(dt); frente.antes(dt); control.antes(dt); guardas.antes(dt); animales.antes(dt); plaza.antes(dt); campestre.antes(dt); rumores.antes(dt); caserio.antes(dt); botin.antes(dt); gredos.antes(dt); guisando.antes(dt); flacos.antes(dt); filones.antes(dt); maquinas.antes(dt); bici.antes(dt); bancal.antes(dt); acampada.antes(dt); armeria.antes(dt); estreno.antes(dt); cine.antes(); banco.antes(dt); choques.antes(dt); mandosMovil.antes(); facil.antes(dt); consejos.antes(dt); camino.antes(dt); carreras.antes(dt); pelea.antes(dt); charla.antes(dt); escenas.antes(dt); pueblo.antes(); vida.antes(dt, luces.noche); gente.antes(dt, cam); luces.actualiza(dt, cam, op); robo.antes(dt, cam); comarca.antes(dt); lanchas.antes(dt); aereo.antes(dt); obrador.antes(dt, luces.noche); sitios.antes(dt); escalada.antes(dt); tren.antes(dt); incendio.antes(dt); guion.antes(dt); alemania.antes(dt); cronica.antes(dt); valle.antes(dt); historico.antes(dt); pueblos.antes(dt); muertos.antes(dt); buceo.antes(dt); nado.antes(dt); faro.antes(dt); mensajes.antes(dt); reactor.antes(dt); deriva.antes(dt); mecanico.antes(); fuegos.antes(dt); trucos.antes(dt); arsenal.antes(dt); cargador.antes(dt); tanque.antes(dt); ruinas.antes(dt); campo.antes(dt, luces.noche); lugares.antes(dt, luces.noche); jinete.antes(dt); flota.antes(dt, cam, luces.noche, coches); coches.antes(dt, cam); solidos.antes(dt); taller.antes(dt, luces); if (taller.on) taller.camara(cam); /* antes de recortar: el plató está lejos */ cuerpos.antes(dt, cam); cielo.antes(dt, luces.noche); hierba.antes(dt, cam); calle.antes(dt, cam, luces.noche); if (!tijera.n.trozos) tijera.empieza(); if (!bosque.n) bosque.empieza(); if (campo.matas[0]?.layers.mask && bosque.n) bosque.mete(campo.matas); bosque.antes(cam); arboleda.antes(cam); tijera.antes(cam); tejados.antes(cam); detalle.antes(cam, luces.noche); poda.antes(dt, cam); sonido.antes(dt, cam, luces.noche, vida, taller); hud.antes(dt); prog.antes(dt); finca.antes(dt, luces.noche); salas.antes(dt); movil.antes(dt); accion.antes(dt); radio.antes(); ropa.antes(); casa.antes(dt, luces.noche); costa.antes(dt); altura.antes(dt); gatillo.antes(dt); vista.antes(dt, !otraVista()); iman.antes(dt); atrezo.antes(dt); sigue.antes(dt); grupo.antes(dt); gestos.antes(dt); noche.antes(dt); voz.antes(dt); promotor.antes(dt); cohete.antes(dt); ladera.antes(dt); salto.antes(dt); cumbres.antes(dt); neones.antes(luces.noche); skate.antes(dt); mandos.antes(dt); ajenos.antes(dt); retratos.antes(dt); personaje.antes(dt); tiro.antes(dt); bandas.antes(dt); conquista.antes(dt); vecinos.antes(dt); sucesos.antes(dt); guerrilla.antes(dt); chatarra.antes(dt); clanes.antes(dt); if (!volador) volador = vistehelicoptero(g); ratas.antes(dt); tiempo.antes(dt); clandestino.antes(dt); escuadron.antes(dt); guia.antes(dt); ultimo.antes(dt);
      const sm = r.shadowMap; sombra++; if (sm.enabled && sm.needsUpdate && sombra < (op.ultra ? 1 : op.nivel === 'alto' ? 2 : tactil && Math.abs(g.player.car?.vx || 0) + Math.abs(g.player.car?.vz || 0) > 9 ? 6 : 3)) { sm.needsUpdate = false; pend = true; } else if (pend || sm.needsUpdate) { sm.needsUpdate = true; pend = false; sombra = 0; }
      const e = g.player.car && coches.est.get(g.player.car);
      if (op.camara && e && !g.cine) { cam.rotateZ(e.r.x * .22); cam.rotateX(-e.p.x * .16); cam.position.y += e.h.x * .5; }
      if (vista.modo === 'mira') vista.camara(cam, dt); else if (cohete.on) cohete.camara(cam); else if (ladera.on) ladera.camara(cam, vista); else if (salto.on) salto.camara(cam, vista); else if (skate.on) skate.camara(cam, vista); else if (promotor.on) promotor.camara(cam); else if (noche.on) noche.camara(cam); else if (grupo.mira) grupo.camara(cam); else if (tiro.on) tiro.camara(cam); else if (taller.on) taller.camara(cam); else if (ropa.on) ropa.camara(cam); else if (casa.on) casa.camara(cam); else if (editor.on) editor.camara(cam, dt); else if (pelea.on && !g.cine) pelea.camara(cam, dt); else if (charla.con && !g.cine) charla.camara(cam, dt); else if (buceo.D) buceo.camara(cam); else if (vagon.on) vagon.camara(cam); else if (cine.on && !g.cine && !vista.on) cine.camara(cam, dt); else if (vista.on && !g.cine && !otraVista()) vista.camara(cam, dt); else if (acampada.V && !g.cine) acampada.camara(cam); else if (g.S.inside && !g.cine && obrador.encuadra(cam)); else if (valle.mirando && !g.cine) valle.camara(cam); else if (lugares.sentado && !g.cine) lugares.camara(cam, dt); else if (robo.fase && !g.cine) robo.camara(cam, dt); else if (taller.chorro > .02) { cam.fov = fov + taller.chorro * 11; cam.updateProjectionMatrix(); } if (g.player.car?.aire) aereo.camara(cam, dt); // el nitro estira la vista
      nado.camara(cam); actua.pinta(cam); postura.antes(dt); porte.antes(cam); volante.antes(dt); fijador.antes(dt, cam); comercio.antes(dt, cam); visibles.antes(cam); try { img.dibuja(scene, cam, dt); } finally { visibles.despues(); }
    } catch (e) { roto = true; r.setRenderTarget(null); r.autoClear = true; console.error('Next se ha desactivado: ' + (e?.stack || e)); img.pinta(scene, cam); }
    finally { porte.despues(); vista.despues(cam); solidos.despues(); coches.despues(); cielo.despues(); calle.despues(); tijera.despues(); tejados.despues(); detalle.despues(); if (roto) hierba.apaga(); cam.position.copy(pos); cam.quaternion.copy(giro); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } }
    if (dt && tactil && !op.directo && pauta.mide(ms)) ritmo.reinicia(CUADRO()); // este móvil va mejor a 30 fijos
    if (!dt || !ritmo.mide(ms)) { if (dt && ritmo.agotado && ms < 400) lento = ms > 24 ? lento + ms : Math.max(0, lento - ms * 2); else lento = 0; }
    else { op.vista = VISTAS[ritmo.vista]; if (op.nivel === 'bajo') op.msaa = ritmo.i > 1 ? 2 : 0; otraPR = true; } // cambiar de resolución borra el lienzo: se deja para antes del próximo dibujo, o se ve un destello negro
    // recortado todo lo demás y sigue sin llegar: baja un escalón de calidad y lo dice
    if (lento > (tactil ? 1200 : 2500) && op.nivel !== (tactil ? 'minimo' : 'bajo') && !/calidad=/.test(location.search)) { lento = 0; const n = { rtx: 'ultra', ultra: 'alto', alto: 'medio', medio: 'bajo', bajo: 'minimo' }[op.nivel]; panel.nivel(n); avisa('Next pasa a calidad ' + { ultra: 'ultra', alto: 'alta', medio: 'media', bajo: 'baja', minimo: 'mínima' }[n] + ' para ir fluido' + (tactil ? '' : ' (tecla O para cambiarla)')); }
  };
  // el coche del jugador se conduce con las cuentas de Next (los demás siguen con las del juego)
  const brio = creaBrio(g, { nx: (c) => taller.nx(c), punta });
  const salida = creaSalida(g);
  const conGenio = (c, gas, giro, mano, dt) => { salida.mira(c, gas, mano, dt); const acc = c.acc * hoy.tira(c), b = c.hp <= 0 ? { gas: Math.min(gas, 0) * .3, mano } : brio.paso(c, gas, mano, dt, acc), T = campo.bajo(c); conduce(c, { ...b, aire: c.vuela, giro, acc, max: punta(c.max) * cojea(c.hp) * T.punta, agarre: T.agarre * (g.S.rain ? .72 : 1) * (taller.agarre(c) ?? 1), peso: c.isTruck ? .62 : c.bike ? 1.12 : 1 }, dt); };
  const lleva = (c, gas, giro, mano, dt) => c.maq && (c.maq !== 'pala') ? maquinas.conduce(c, gas, giro, mano, dt) : c.tanque ? tanque.conduce(c, gas, giro, mano, dt) : c.agua ? lanchas.conduce(c, gas, giro, mano, dt) : c.tren ? tren.conduce(c, gas, giro, mano, dt) : c.aire ? aereo.conduce(c, gas, giro, mano, dt) : conGenio(c, gas, giro, mano, dt);
  if (window.self !== window.top) document.body.classList.add('marco'); // incrustado en otra página: sin cuenta ni nube
  sombras();
  const mapa2 = creaMapa(g, op, { guia, salas, desc: (id) => guia.desc(id) }); salas.juego = grupo; salas.noche = noche; despeja(g); arboles();
  escalada.mandos = mandos; escalada.postura = postura; aereo.postura = postura; const fijador = creaFijador(g, op, arsenal); aereo.fijador = fijador;
  luces.extra = obrador.focos; // los neones de los sitios alumbran como las farolas
  extra.mecanico = () => mecanico.enCasa(() => extra.garaje?.(), (c) => taller.abre(c)); let volador = false;
  const cargador = creaCargador(g), coche = creaCoche(g, op, { prog, extra }), logros = creaLogros(g, { prog, comarca }), oscuro = creaOscuro(g, { prog, obrador }); oscuro.pon(-438, 366, Math.PI);
  const ley = creaLey(g, op, { prog }), patrulla = creaPatrulla(g, op, { ley }), vecindad = creaVecindad(g, op, { ley }), golpeo = creaGolpeo(g, op, { sonido }), sabotaje = creaSabotaje(g, { prog, ley });
  const cuadrilla = creaCuadrilla(g, op), tropa = creaTropa(g, op, { arsenal }), control = creaControl(g, op, { ley, tropa, prog, extra }), guardas = creaGuardas(g, op, { ley, tropa, arsenal, prog, extra }), frente = conquista.frente = creaFrente(g, op, { conquista, tropa, bandas, salas, prog, extra, cuadrilla, arsenal });
  const rincones = creaRincones(g, op, { obrador, guerrilla, prog, ley, salas, conquista }), hoy = creaHoy(g, { prog, ley }), municipal = creaMunicipal(g, op, { obrador, guerrilla, conquista, rincones, hoy, prog, ley }), banco = creaBanco(g, op, { obrador, prog, ley, hoy, sabotaje }), suelto = creaSuelto(g, op, guerrilla), atrezo = creaAtrezo(g, op, { suelto, prog }), despojo = creaDespojo(g, op, { suelto, prog, arsenal }), cantera = junta([CADALSO, ...comarca.on ? [PANTANO] : []].map((q) => creaCantera(g, op, { obrador, guerrilla, suelto, arsenal, municipal, prog }, q)), [CADALSO, PANTANO]), choques = creaChoques(g, op, { hoy, prog, cuerpos });
  golpeo.postura = postura; robo.postura = postura;
  const rumores = creaRumores(g, op, { prog, guion, guia, finca, guerrilla, cantera, lugares });
  const caserio = creaCaserio(g, op, { guerrilla, salas, prog, ley }), armeria = creaArmeria(g, op, { arsenal, prog, obrador, guion, guia, suelto, oscuro, ley, comarca }), botin = creaBotin(g, op, { arsenal, armeria, guerrilla, suelto, prog, caserio, batalla, comarca }), gredos = creaGredos(g, op, { obrador, botin, prog, cuentos: (k) => guisando.cuentos(k) }), delantera = (c) => taller.nx(c)?.arie || 0, flacos = creaFlacos(g, op, { guerrilla, prog, botin, delantera }), filones = creaFilones(g, op, { guerrilla, suelto, prog, botin, comarca }), maquinas = creaMaquinas(g, op, { guerrilla, cantera, filones, municipal, prog, flacos }), bici = creaBici(g, op, { postura }), bancal = creaBancal(g, op, { obrador, comarca, prog, guion, guia, guerrilla, taller, extra, bici, claro }), pueblos = creaPueblos(g, op, { obrador, prog, guion, botin, claro }), cabreras = creaCabreras(g, op, { comarca, obrador, prog, guion, botin, altura }), acampada = creaAcampada(g, op, { obrador, prog, guerrilla, armeria, taller, maquinas, filones, botin, suelto, escalada, claro, comarca }), estrellas = creaEstrellas(g, op, { obrador, prog, acampada }), ovni = creaOvni(g, op, { comarca, obrador, prog, guion, estrellas, aereo, botin }), reten = creaReten(g, op, { comarca, obrador, prog, guion, incendio, aereo, caza }), maniobras = creaManiobras(g, op, { comarca, obrador, prog, guion, tanque, estrellas }), guisando = creaGuisando(g, op, { obrador, botin, prog, guia, arsenal, gredos }), estreno = creaEstreno(g, op, { obrador, suelto, prog, taller, armeria, rumores }), cine = creaCine(g, { tapa: batalla.tapa }), animales = creaAnimales(g, op, { prog, obrador, claro, extra, conquista }), plaza = creaPlaza(g, op, { prog, guerrilla, obrador, claro, conquista, extra }), campestre = creaCampestre(g, op, { prog, obrador, comarca, caza, botin, arsenal, extra }), contable = creaContable(g, op, { guion, prog, extra, plaza, campestre, guardas, control, guerrilla, comarca });
  const camino = creaCamino(g, op, { prog, comarca, guerrilla, sendas, tren, nado, cantera: CANTERA });
  const facil = creaFacil(g, op, { guia, prog, camino });
  estrellas.fauna = () => cabreras.fauna?.() ?? [];
  window.__next = { pad, facil, consejos, camino, nado, vagon, sendas, faro, mensajes, atrezo, ladea(c, off, dx, dz) { const w = trompo(c.yaw, off, dx, dz, pesa(c)); if (Math.abs(w) < .15) return; c.gir = (c.gir ?? 0) + w; c.tro = Math.min(.55, Math.abs(w) * .3); c.ag = Math.min(c.ag ?? 1, .35); }, get caliente() { return caliente; }, despojo, volante, jinete, iman, sigue, contable, campestre, plaza, animales, guardas, control, tropa, frente, cabreras, reten, maniobras, estrellas, ovni, pueblos, historico, acampada, bancal, bici, filones, maquinas, flacos, delantera, caserio, botin, gredos, guisando, coraza: (c) => coraza(taller.nx(c)), ariete: (c) => ariete(taller.nx(c)), armeria, estreno, cine, partida, arboleda, cortafuegos, actua, patrulla, rumores, cuadrilla, suelto, cantera, ruedas: creaRuedas(g), postura, fijador, rincones, hoy, municipal, banco, choques, cargador, coche, logros, oscuro, ley, vecindad, golpeo, sabotaje, comercio, punta, dano, tanque, ruinas, ultimo, cubierta, sube, /** Hasta dónde se ve con buen tiempo, en metros. En el móvil, lo del juego. */ get lejos() { if (tactil) return undefined; const c = g.player.car, k = c?.aire && g.player.y > g.hgt(g.player.x, g.player.z) + 25 ? 1.6 : 1; return { rtx: 3200, ultra: 2600, alto: 2000 }[op.nivel] * k * (.5 + .5 * op.vista) || undefined; }, /** ¿Está ya todo compilado y en la gráfica? */ get lista() { return lista(); }, vista, porte, solidos, golpe: (v, x, z) => { if (Math.hypot(x - g.player.x, z - g.player.z) < 6) pad.golpe(v / 22, 220); return sonido.choque(v, x, z); }, altura, airsoft, batalla, gatillo, gestos, noche, retos, caza, grupo, pase, voz, promotor, mapa: mapa2, cohete, ladera, salto, cumbres, neones, skate, ajenos, retratos, personaje, tiro, bandas, conquista, vecinos, sucesos, guerrilla, chatarra, clanes, ratas, tiempo, destino, costa, clandestino, escuadron, op, gpu, equipo, aplica, /** ¿Se salta este fotograma? (30 fijos en los equipos justos) */ salta: (t) => sigue.parado || (op.directo || pauta.a30) && !puerta(t), get conduce() { return op.peso && !roto ? lleva : null; }, img, luces, coches, flota, robo, taller, pelea, charla, carreras, escenas, cuerpos, gente, pueblo, comarca, arsenal, lanchas, aereo, extra, obrador, sitios, escalada, tren, incendio, guion, alemania, cronica, valle, muertos, buceo, reactor, deriva, mecanico, fuegos, trucos, campo, lugares, cielo, hierba, calle, tijera, tejados, detalle, poda, visibles, bosque, sonido, vida, ritmo, panel, prog, finca, editor, salas, movil, accion, radio, ropa, casa, guia, get roto() { return roto; }, modal: () => estrellas.on || destino.on || personaje.on || pase.on || promotor.abierto || taller.on || pelea.on || editor.on || guia.abierto || casa.abierto || ropa.on };
}
