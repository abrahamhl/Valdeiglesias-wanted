// Conjunto visible: la escena del juego tiene más de 3.000 objetos sueltos y Three.js los repasa todos dos veces por fotograma
// (colocarlos y ver si entran en cámara), aunque estén apagados o apartados. Mientras se pinta se le da solo una lista corta
// con lo que puede verse; al terminar, la escena vuelve a estar entera, así que el juego no se entera.
// Y lo recién llegado no se pinta hasta que su sombreado está compilado: compilarlo al dibujarlo paraba el móvil a mitad de la carrera.
export function creaVisibles(g, op, compila) {
  const R = g.renderer, sabe = new WeakSet(), listos = new WeakSet(), espera = new Map(), TOPE = 2500, tanda = { L: [], traverse(f) { for (const o of this.L) o.traverse(f); }, traverseVisible() {} }; let arranca = true, medio = null;
  const suyos = (o) => { let L = null; o.traverse((q) => { if (!q.material || !(q.isMesh || q.isPoints || q.isLine || q.isSprite)) return; for (const m of Array.isArray(q.material) ? q.material : [q.material]) if (!listos.has(m)) (L ??= []).push(m); }); return L; };
  const hecho = (E) => E.L.every((m) => { const p = R.properties.get(m).currentProgram; return !p || p.isReady(); });
  /** Compila de una vez lo nuevo de la lista y aparta lo que aún no esté. */
  function mira(cam) {
    let n = 0; for (const o of corta) { if (sabe.has(o)) continue; sabe.add(o); const L = suyos(o); if (!L) continue; if (arranca) { for (const m of L) listos.add(m); continue; } espera.set(o, { L, t: performance.now(), fin: null }); tanda.L[n++] = o; }
    arranca = false; if (n) { tanda.L.length = n; compila(tanda, cam); tanda.L.length = 0; }
  }
  function revisa() { const t = performance.now(); for (const [o, E] of espera) if (t - E.t > TOPE || hecho(E)) { for (const m of E.L) listos.add(m); espera.delete(o); E.fin?.(); } }
  let corta = [], entera = null, n = -1, i = 0, sig = [], coches = new Set();
  function entra(o, x, z) {
    if (!o.visible) return o.isGroup && !o.userData.sk ? false : !!(o.userData.sk || coches.has(o)) && Math.hypot(o.position.x - x, o.position.z - z) < 60; // lo que se mueve y está cerca puede encenderse en cualquier momento
    if (o.userData.sk) return o === g.player.g || !!g.cine || Math.hypot(o.position.x - x, o.position.z - z) < (op.directo ? 46 : op.nivel === 'bajo' ? 65 : 240) * (op.vista ?? 1);
    return o.layers.mask !== 0 || o.children.length > 0;
  }
  return {
    get n() { return { corta: corta.length, entera: g.scene.children.length }; },
    /** Algo que se añade a un sitio ya montado: fin() cuando se pueda enseñar sin tirón. */
    prepara(o, cam, fin) { const L = suyos(o); if (!L) return fin(); espera.set(o, { L, t: performance.now(), fin }); tanda.L[0] = o; tanda.L.length = 1; compila(tanda, cam); tanda.L.length = 0; }, get faltan() { return espera.size; },
    antes(cam) {
      const L = g.scene.children, x = cam.position.x, z = cam.position.z;
      if (L.length !== n || !corta.length) { n = L.length; coches = new Set(g.cars.map((c) => c.mesh)); corta = L.filter((o) => entra(o, x, z)); sig = []; i = 0; } // ha entrado o salido algo: lista nueva
      else { const h = Math.min(L.length, i + Math.ceil(L.length / 6)); for (; i < h; i++) if (entra(L[i], x, z)) sig.push(L[i]); if (i >= L.length) { corta = sig; sig = []; i = 0; coches = new Set(g.cars.map((c) => c.mesh)); } }
      if (corta !== medio) { medio = corta; mira(cam); } entera = L; if (espera.size) revisa(); g.scene.children = espera.size ? corta.filter((o) => !espera.has(o)) : corta;
    },
    despues() { if (entera) { g.scene.children = entera; entera = null; } },
  };
}
