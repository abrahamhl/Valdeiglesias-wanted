// Subir cosas a la gráfica sin tirones. three sube cada foto y cada malla de golpe la primera vez que se ve: al girar una
// esquina caían 40 MB en un solo fotograma. Aquí esperan en cola y pasan unas pocas por fotograma; hasta que le toca, una foto
// recién llegada se comporta como si aún se estuviera descargando.
const T = globalThis.window?.THREE;

/** Cuánto se puede subir en un fotograma: la portada no tiene prisa; jugando manda la fluidez. */
export const PRESUPUESTO = { portada: { ms: 10, mb: 24 }, juego: { ms: 2.5, mb: 5.5 }, movil: { ms: 2, mb: 2 } };
/** Megas que ocupa en la gráfica una foto de w × h con sus versiones pequeñas. */
export const pesa = (w, h) => w * h * 4 * 4 / 3 / 1048576;

/** Reparte: saca de la cola mientras quede presupuesto. Siempre pasa al menos uno, o lo que pese más que el tope no pasaría nunca. */
export function vacia(cola, tope, sube, reloj = () => performance.now()) {
  const t0 = reloj(); let mb = 0, n = 0;
  while (cola.length && (!n || (reloj() - t0 < tope.ms && mb + cola[0].mb <= tope.mb))) { const q = cola.shift(); mb += q.mb; n++; sube(q); }
  return n;
}

/** Mete en la cola lo recién llegado de la red por delante de lo que solo se adelanta: sin su foto, un coche o un vecino salen negros. */
export function encola(cola, q) { let i = cola.length; if (q.nueva) while (i > 0 && !cola[i - 1].nueva) i--; cola.splice(i, 0, q); }

/** Pasa al principio de la cola las fotos de `S`, sin cambiar el orden del resto. */
export function adelanta(cola, S) { let k = 0; for (let i = 0; i < cola.length; i++) if (S.has(cola[i].t)) { const [q] = cola.splice(i, 1); cola.splice(k++, 0, q); } return k; }

/** Lado máximo de una foto según la calidad: en una pantalla de móvil, 512 píxeles por foto ya sobran. */
export const ladoMax = (nivel, tactil) => !tactil ? Infinity : nivel === 'minimo' ? 512 : nivel === 'bajo' ? 1024 : Infinity;
/** Las fotos de los modelos (.glb) llegan ya abiertas. En calidad media y para abajo, 512 bastan: hay casi sesenta y ocupaban 300 MB. */
export const ladoModelo = (nivel, tactil) => /^(minimo|bajo|medio)$/.test(nivel) ? 512 : tactil ? 1024 : Infinity;
/** Radio (m) de lo que se deja subido en la portada del móvil. Lo de más allá, y los interiores, suben al verlos. */
const CERCA = 260;

export function creaSubidas(g, pinta, op = {}) {
  const r = g.renderer, tactil = document.body.classList.contains('touch'), crudas = [], fotos = [], mallas = [], vistas = new WeakSet(), esperan = new WeakSet();
  const de = Object.getOwnPropertyDescriptor(T.Texture.prototype, 'needsUpdate'), ya = (t) => de.set.call(t, true);
  // Solo se retrasan las fotos que llegan de la red (nadie las espera en el acto); los carteles pintados aquí suben como siempre
  const deRed = (t) => { const i = t.image; return !!i && (i instanceof HTMLImageElement || (globalThis.ImageBitmap && i instanceof ImageBitmap) || t.userData.enCola) && i.width * i.height >= 65536; };
  if (de?.set) Object.defineProperty(T.Texture.prototype, 'needsUpdate', { ...de, set(v) {
    if (v !== true || this.version > 0 || this.isRenderTargetTexture || !deRed(this)) { de.set.call(this, v); return; }
    if (esperan.has(this)) return; esperan.add(this); encola(crudas, { t: this, mb: pesa(this.image.width, this.image.height), nueva: true });
  } });

  // descomprimir cada foto fuera del hilo del juego: si no, lo hace la subida y son 10 o 20 ms parados. De 24 en 24, que ocupan
  let abriendo = 0; const abre = () => { while (crudas.length && fotos.length + abriendo < 24) { const q = crudas.shift(), i = q.t.image; if (!i?.decode) { const max = q.nueva && globalThis.ImageBitmap && i instanceof ImageBitmap && !q.t.isCanvasTexture ? ladoModelo(op.nivel, tactil) / (q.t.colorSpace ? 1 : 2) : Infinity; if (!(Math.min(i.width, i.height) > max)) { encola(fotos, q); continue; } abriendo++; const ya = () => { abriendo--; encola(fotos, q); }, k = max / Math.min(i.width, i.height); createImageBitmap(i, { resizeWidth: Math.round(i.width * k), resizeHeight: Math.round(i.height * k), resizeQuality: 'medium', premultiplyAlpha: 'none' }).then((b) => { if (q.t.image !== i) return b.close(); q.t.image = b; q.mb = pesa(b.width, b.height); }).then(ya, ya); continue; } abriendo++; const ya = () => { abriendo--; encola(fotos, q); }; i.decode().then(() => encoge(q)).then(ya, ya); } };
  /** Cambia la foto por una reducida (el mapa de colores de lejos no lo nota y ocupa la cuarta parte). */
  async function encoge(q) {
    const t = q.t, i = t.image, max = ladoMax(op.nivel, tactil), w = i.naturalWidth, h = i.naturalHeight, lado = Math.min(w, h); if (!q.nueva || !globalThis.createImageBitmap) return;
    if (!(lado > max)) { if (w * h >= 262144) q.b = await createImageBitmap(i, { imageOrientation: t.flipY ? 'flipY' : 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); return; } // abierta aparte: subir una de 1024 pasa de 19 ms parados a 2
    const k = max / lado, b = await createImageBitmap(i, { resizeWidth: Math.round(w * k), resizeHeight: Math.round(h * k), resizeQuality: 'medium', imageOrientation: t.flipY ? 'flipY' : 'none', premultiplyAlpha: 'none' });
    if (t.image !== i) return b.close(); t.image = b; t.flipY = false; q.mb = pesa(b.width, b.height);
  }
  let total = 0, turno = 0; const mias = new Set(), CAPAS = ['map', 'alphaMap', 'normalMap'];
  /** Tu cara y tu ropa, antes que la fachada del fondo: si no, sales negro hasta que pasa toda la cola. */
  function primeroTu() { if (++turno % 10 || !(fotos.length + crudas.length)) return; mias.clear(); g.player?.g?.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material || [])) for (const c of CAPAS) if (m[c] && esperan.has(m[c])) mias.add(m[c]); }); if (mias.size) { adelanta(crudas, mias); adelanta(fotos, mias); } }
  const esc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), punto = new T.WebGLRenderTarget(1, 1), una = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); una.frustumCulled = false; una.matrixAutoUpdate = false; esc.add(una);
  function subeMalla(G) { // «dibujarla» con cero triángulos basta para que three la suba entera
    if (!G.attributes.position?.array && !G.attributes.position?.data) return; const { start, count } = G.drawRange, antes = r.getRenderTarget(); G.setDrawRange(0, 0); una.geometry = G; r.setRenderTarget(punto);
    try { pinta(esc, cam); } finally { G.setDrawRange(start, count); r.setRenderTarget(antes); }
  }
  function sube(q) {
    const i = q.b && q.t.image; if (q.b) q.t.image = q.b; // solo para subirla: luego vuelve la foto comprimida, que no ocupa y vale si hay que repetir
    try { if (q.G) return subeMalla(q.G); if (q.nueva) { esperan.delete(q.t); ya(q.t); } if (q.t.version > 0 && q.t.image?.width) r.initTexture(q.t); } catch (e) { console.warn('Next, subida: ' + e.message); } finally { if (q.b) { q.t.image = i; q.b.close(); } }
  }
  return {
    get n() { return { fotos: crudas.length + abriendo + fotos.length, mallas: mallas.length }; }, /** Lo que queda, de 0 a 1. */ get falta() { const n = crudas.length + abriendo + fotos.length + mallas.length / 8; total = Math.max(total, n); return total ? n / total : 0; },
    /** Apunta todo lo que hay en la escena, lo de cerca primero. */
    apunta(obj, x, z) {
      const L = [], v = new T.Vector3(); obj.traverse((o) => {
        if (tactil) { const G = o.geometry; if (!G || o.isSkinnedMesh) { if (!G) return; o.getWorldPosition(v); if (Math.hypot(v.x - x, v.z - z) > CERCA) return; } else { if (!G.boundingSphere) { if (!G.attributes.position?.array) return; G.computeBoundingSphere(); } v.copy(G.boundingSphere.center).applyMatrix4(o.matrixWorld); if (Math.hypot(v.x - x, v.z - z) - G.boundingSphere.radius > CERCA) return; } }
        for (const m of [].concat(o.material || [])) for (const k in m) { const t = m[k]; if (t?.isTexture && t.version > 0 && t.image?.width && !vistas.has(t)) { vistas.add(t); crudas.push({ t, mb: pesa(t.image.width, t.image.height) }); } }
        const G = o.geometry; if (!o.isMesh || !G || vistas.has(G) || !G.attributes.position || o.layers.mask === 0) return; vistas.add(G); const n = G.attributes.position.count; if (n < 300) return;
        G.boundingSphere || G.computeBoundingSphere(); const c = G.boundingSphere.center, p = o.matrixWorld.elements; L.push([Math.hypot(c.x + p[12] - x, c.z + p[14] - z), { G, mb: n * 32 / 1048576 }]);
      });
      L.sort((a, b) => a[0] - b[0]); for (const q of L) mallas.push(q[1]);
    },
    foto(t) { if (t?.isTexture && !vistas.has(t) && t.version > 0) { vistas.add(t); crudas.push({ t, mb: pesa(t.image?.width || 1, t.image?.height || 1) }); } },
    /** ¿Han llegado ya todas las fotos de este objeto? Pasan delante de las fachadas. Espera como mucho `max` ms: si se rinde pronto, sale negro. */
    listas(obj, max = 60000) {
      const L = new Set(); obj.traverse((o) => { for (const m of [].concat(o.material || [])) for (const k in m) if (m[k]?.isTexture) L.add(m[k]); }); const fin = performance.now() + max;
      return new Promise((ok) => { const mira = () => { for (const t of L) if (t.version > 0) L.delete(t); if (!L.size || performance.now() > fin) return ok(); adelanta(crudas, L); adelanta(fotos, L); setTimeout(mira, 60); }; mira(); });
    },
    /** Una vez por fotograma. Las fotos van antes: se echan de menos más que una casa lejana. */
    antes(jugando) { const tope = !jugando ? PRESUPUESTO.portada : tactil ? PRESUPUESTO.movil : PRESUPUESTO.juego; primeroTu(); abre(); if (!vacia(fotos, tope, sube) && mallas.length) vacia(mallas, tope, sube); },
  };
}
