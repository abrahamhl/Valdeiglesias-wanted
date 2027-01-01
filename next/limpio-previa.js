// Modo limpio: el juego sale SIN referencias a drogas, y el «lado oscuro» es algo que cada cual activa si quiere (next/oscuro.js).
// Va antes que game.js porque los rótulos y los vecinos se crean al arrancar. Se guarda en el aparato, no en la partida: en un móvil nuevo
// siempre se empieza en limpio, aunque la cuenta lo tuviera activado en el ordenador.
// El azar (casino, apuestas, tragaperras, rascas, lotería) está fuera SIEMPRE, también en el lado oscuro: decisión del proyecto, por ahora.
// Que la policía persiga a unos camellos sí se puede decir; venderlo, comprarlo, tomarlo o recomendarlo, no.
(function (w) {
  let on = true; try { on = w.localStorage?.getItem('vw_oscuro') !== '1'; } catch { /* sin almacenamiento: limpio */ }
  /** Frases de las misiones principales y motes: se cambian enteras para que la historia se siga entendiendo. */
  const CAMBIOS = [
    [/Porroncho/g, 'Poncho'], [/PORRONCHO/g, 'PONCHO'], [/Salir a fumar al patio/g, 'Salir al patio'], [/Salir a fumar a la puerta/g, 'Salir a la puerta'], [/^FUMAR$/, 'SALIR'],
    [/Fuera está medio bar fumando/g, 'Fuera está medio bar tomando el aire'], [/a por los porros de tus colegas/g, 'a por las cosas de tus colegas'], [/quítale sus porros y sus birras/g, 'quítale la mochila'], [/sin porros y sin birras/g, 'sin mochila'],
    [/los porros que le quitaron/g, 'lo que le quitaron'], [/El Camello/g, 'El Oficinista'],
  ];
  const D = 'a-záéíóúüñA-ZÁÉÍÓÚÜÑ', pal = (s) => `(?<![${D}])(?:${s})(?![${D}])`;
  const SUCIO = new RegExp(pal([
    'porr(?:o|os|ete|etes|azo|illo)', 'drog(?!uer)[a-zñ]*', 'narco[a-zñ]*', 'coca(?! ?-?cola)', 'coca[ií]na', 'perico', 'farlopa', 'marihuana', 'hach[ií]s', 'haxix', 'polen', 'dry(?:\\+\\+)?', 'keta(?:mina)?', 'tussi', 'popper(?:s|cito)?', 'pastis?', 'opio', 'speed', 'lsd', 'mdma',
    'pastillas?(?! de freno)', 'cogoll[a-z]*', 'canutos?', 'chusta', 'calad(?:a|as|ita)', '(?:macro)?plantaci[oó]n', 'esnif[a-záéíóú]*', 'sni+f+', 'trapich[a-záéíóú]*', 'fum(?:a|as|o|an|ar|ando|ado|ados|ao|aos|aba|aban|amos|arme|arte|arse|aros|arlo|[aá]rtelo|[aá]telas?|[aá]telos?|[aá]rselo|ándose|ándote|ándome|eta|etas|e|en)', 'cigarr(?:o|os|ito|illo|illos)', 'pitillos?', 'tabaco',
    '(?:bien|gente|vas|voy|va|muy|está|estás) (?:col[oó]cad[oa]s?|colocao)', 'no coloca nada', 'pillar(?:le|les|te)? (?:algo|polen|dry|mandanga)', 'mandanga', 'el gramo', 'lo saques', 'aguantar la noche', 'que nadie mira. corta', 'met(?:erse|iéndose|iéndote) (?:de todo|algo|una raya|en plena calle)', 'metiéndose en plena calle', 'rayas? sobre', '(?:una|unas|dos) rayas? (?:de|en el baño)', 'coloc[oó]n', 'costo',
    'bolsitas', 'bombona de globos', 'llenas el globo', 'set(?:as|a) (?:me|alucin[a-z]*)', 'setas\\b.{0,12}€', 'cristal de lo bueno', 'el cristal pega[a-z ]*', 'de cristal y \\d copas', 'mojas el dedo[a-z ]*', 'pasarle m', 'tienes m', 'vapers?', 'adict[oa]s?', 'yonqui', 'yonki', 'opi[aá]ce[oa]s?', 'un verde', 'chocolate del bueno', 'material del bueno', 'maría de tfue',
  ].join('|')), 'i');
  // «maría» en minúscula es la planta; «María» es la vecina. Las líneas de catálogo («María · 12 €», «Setas», «Cristal») se miran aparte.
  const MARIA = new RegExp(pal('maría|MARÍA')), LISTA = /^(María|Setas|Cristal|Speed|Dry|Drogas|Globos)( ·.*| \(.*| x ?\d.*|: ?\d.*)?$/, CAMELLO = /camell[oa]s?(?![a-záéíóú])/i, POLI = /polic|guardia|patrulla|persec|persig|detenid|redada|operaci[oó]n/i;
  /** Azar: el local de BET SMV pasa a ser La Caja (next/banco.js) y los retos entre amigos se quedan, pero como retos. */
  const JUEGO = [
    [/Entrar en BET SMV \(casino y apuestas\)/g, 'Entrar en La Caja'], [/BET SMV · Casino/g, 'La Caja'], [/^BET SMV$/, 'LA CAJA'], [/ · apostar\b/g, ''], [/Te apuesto (\d+) € a que no cruzas/gi, 'Te doy $1 € si cruzas'], [/Te apuesto (\d+) €/gi, 'Te doy $1 €'],
    [/pierdes la apuesta/g, 'pierdes el reto'], [/Apuesta perdida/g, 'Reto perdido'], [/ de la apuesta(?=\.)/g, ', como quedamos'],
  ];
  const AZAR = new RegExp(pal(['casinos?', 'apuest(?:a|as|o|e|en|an)', 'ap(?:o|ue)st(?:ar|é|ado|amos|ando|emos|ador|adores|arme|arte)', 'ruletas?', 'p[oó]ker', 'tragaperras?', 'rascas?(?! (?:la|el|los|las|con)\\b)', 'loter[ií]as?', 'd[eé]cimos? de (?:lotería|navidad)', 'bet ?smv', 'blackjack', 'cr[ou]pier', 'quinielas?', 'bingo', 'la combinada', 'la banca gana', 'la casa siempre gana', 'hagan juego', 'no va más', 'supercuotas?', 'cara o cruz', 'doble o nada', 'carreras de caballos', 'a un caballo'].join('|')), 'i');
  const nom = (t) => w.__nombres ? w.__nombres.pon(t) : t;
  const cambia = (t) => { if (on) for (const [a, b] of CAMBIOS) t = t.replace(a, b); for (const [a, b] of JUEGO) t = t.replace(a, b); return nom(t); };
  const mancha = (t) => AZAR.test(t) || on && (SUCIO.test(t) || MARIA.test(t) || LISTA.test(t.trim()) || CAMELLO.test(t) && !POLI.test(t));
  /** ¿Este texto habla de lo que no toca? (después de los cambios de arriba) */
  const sucio = (t) => typeof t === 'string' && mancha(cambia(t));
  const FRASES = /[^.!?…\n]+(?:[.!?…]+[»”")]*|\n|$)\s*/g;
  /** El texto sin las frases que hablan de eso. Si no queda nada, devuelve lo que se le diga. */
  function limpia(t, vacio = '') {
    if (typeof t !== 'string' || !t) return t; const c = cambia(t); if (!mancha(c)) return c;
    const L = (c.match(FRASES) ?? []).filter((f, i, A) => !mancha(f) && !(i && mancha(A[i - 1]) && /^[a-záéíóú]/.test(f))).join('').trim(); return L.length > 24 && L.length > c.length * .42 && !mancha(L) ? L : vacio; // un resto suelto no se entiende: mejor otra frase (y fuera también la coletilla de una frase quitada)
  }
  const CHARLA = ['Aquí, echando la tarde.', '¿Qué tal, vecino?', 'Hoy no hay mucho que contar.', 'Pues nada, a ver si refresca.', 'Luego nos vemos por la plaza.', 'Dale recuerdos a los tuyos.']; let n = 0;
  const charla = () => CHARLA[n++ % CHARLA.length];
  /** Las opciones de un cuadro, sin las que no tocan. Siempre queda alguna para salir. */
  function opciones(L, cierra) { const r = []; for (const o of L) if (!sucio(o[0]) && !w.__limpio.fuera?.has(o[0])) r.push([limpia(o[0]), o[1]]); return r.length ? r : [['Vale', cierra]]; }
  if (w.document && w.MutationObserver) {
    // Red de seguridad: cualquier texto que llegue a la página (móvil, tiendas, mochila, mapa, álbum, chat) pasa por aquí antes de pintarse.
    const tapados = new WeakSet(), LETRA = /[a-záéíóú]{2}/i, FUERA = /^(SCRIPT|STYLE|TEXTAREA)$/;
    const texto = (q) => {
      const v = q.nodeValue, e = q.parentElement; if (!v || !e || FUERA.test(e.tagName) || !LETRA.test(v)) return; const s = sucio(v), caja = s ? e.closest('button,li,.li,.app,option,tr') : null;
      if (caja) { caja.style.setProperty('display', 'none', 'important'); tapados.add(caja); return; }
      const n = limpia(v); if (n !== v) q.nodeValue = n; else if (tapados.has(e)) { e.style.removeProperty('display'); tapados.delete(e); }
    };
    const mira = (q) => { if (q.nodeType === 3) texto(q); else if (q.nodeType === 1 && !FUERA.test(q.tagName)) for (let h = q.firstChild; h; h = h.nextSibling) mira(h); };
    new w.MutationObserver((L) => { for (const m of L) if (m.type === 'characterData') texto(m.target); else for (const q of m.addedNodes) mira(q); }).observe(w.document, { subtree: true, childList: true, characterData: true });
    // y lo que se pinta en un lienzo: carteles y nombres del mapa
    const P = w.CanvasRenderingContext2D?.prototype, visto = new Map(); if (P) for (const f of ['fillText', 'strokeText']) { const antes = P[f]; P[f] = function (t, ...r) { let q = visto.get(t); if (q === undefined) { q = limpia(String(t)); if (visto.size > 3000) visto.clear(); visto.set(t, q); } return antes.call(this, q, ...r); }; }
  }
  w.__limpio = { on, sucio, azar: (t) => typeof t === 'string' && AZAR.test(t), limpia, opciones, charla };
})(typeof window === 'undefined' ? globalThis : window);
