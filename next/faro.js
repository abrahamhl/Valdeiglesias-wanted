// La misión principal se reconoce de lejos y siempre igual: naranja, con una columna de luz en la calle y la cara de quien te la da.
// Te pones dentro del círculo un segundo y empieza. Nada arranca solo ni sale tarjeta encima.
const T = globalThis.window?.THREE;
export const NARANJA = '#ff7b00', DENTRO = 2.1, EN_COCHE = 5, TARDA = 1.1; // en coche el círculo es mayor: con 2,1 m había que aparcarlo al milímetro
/** Quién da un capítulo: el primer personaje conocido que se nombra en su escena de entrada. */
export const quienDa = (ch, ids) => { if (ch?.id === 'h1' && ids.has('fonsi')) return 'fonsi'; for (const m of String(ch?.intro ?? '').matchAll(/\(\s*['"`](\w+)['"`]\s*\)/g)) if (ids.has(m[1])) return m[1]; return null; };
/** Lo que llevas dentro del círculo: sube si te quedas quieto en él y se vacía al salir. */
export const espera = (t, d, v, dt, coche = false) => d < (coche ? EN_COCHE : DENTRO) && v < (coche ? 4.5 : 2.5) ? Math.min(TARDA, t + dt) : Math.max(0, t - dt * 2);

export function creaFaro(g, op, { retratos }) {
  const S = g.S, p = g.player, D = document, V = new T.Vector3(); let luz = null, pin = null, disco = null, de = null, t = 0, ya = false, avisa = 0, cara = null, tc = 0; const st = D.createElement('style'); st.textContent = `#nxQue.cara{padding-left:46px!important}#nxQue .ca{position:absolute;left:0;top:2px;width:38px;height:38px;border-radius:50%;border:2.5px solid ${NARANJA};background:#17120a;object-fit:cover;box-shadow:0 2px 6px #0008}#nxQue:not(.cara) .ca{display:none}`; D.head.append(st);
  function monta() {
    const G = new T.CylinderGeometry(1.25, 1.7, 15, 24, 1, true).translate(0, 7.5, 0), c = new Float32Array(G.attributes.position.count * 4); for (let i = 0; i < c.length / 4; i++) c.set([1, 1, 1, G.attributes.position.getY(i) > 7 ? 0 : .5], i * 4); G.setAttribute('color', new T.BufferAttribute(c, 4));
    luz = new T.Mesh(G, new T.MeshBasicMaterial({ color: NARANJA, vertexColors: true, transparent: true, depthWrite: false, side: 2, toneMapped: false, fog: false })); disco = new T.Mesh(new T.CircleGeometry(1.5, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .55, depthWrite: false, toneMapped: false }));
    pin = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false })); pin.center.set(.5, 0); pin.visible = false; pin.renderOrder = 7; for (const o of [luz, disco, pin]) { o.userData.nxP = true; o.renderOrder ||= 4; g.scene.add(o); } luz.name = 'misión principal';
  }
  /** La cara en una chapa con punta, con los colores apretados para que parezca dibujada. */
  function chapa(u, n) {
    const i = new Image(); i.onload = () => { const c = D.createElement('canvas'); c.width = 192; c.height = 232; const x = c.getContext('2d'); x.fillStyle = '#17120a'; x.beginPath(); x.arc(96, 96, 94, 0, 7); x.fill(); x.beginPath(); x.moveTo(60, 176); x.lineTo(96, 230); x.lineTo(132, 176); x.fill(); x.fillStyle = NARANJA; x.beginPath(); x.arc(96, 96, 87, 0, 7); x.fill(); x.beginPath(); x.moveTo(70, 172); x.lineTo(96, 216); x.lineTo(122, 172); x.fill();
      x.save(); x.beginPath(); x.arc(96, 96, 73, 0, 7); x.clip(); x.filter = 'contrast(1.35) saturate(1.5)'; x.drawImage(i, 23, 23, 146, 146); x.restore(); x.lineWidth = 6; x.strokeStyle = '#17120a'; x.beginPath(); x.arc(96, 96, 75, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(158, 34, 31, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#17120a'; x.font = '800 42px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 158, 37);
      pin.material.map?.dispose(); const q = new T.CanvasTexture(c); q.colorSpace = T.SRGBColorSpace; pin.material.map = q; pin.material.needsUpdate = true; }; i.src = u; const q = D.querySelector('#nxQue'); if (q) { let k = q.querySelector('.ca'); if (!k) { k = D.createElement('img'); k.className = 'ca'; k.alt = ''; q.append(k); } k.src = u; }
  }
  const api = {
    get lleva() { return t / TARDA; }, get quien() { return cara; },
    antes(dt) {
      const h = g.storyMk, ch = g.STORY[S.chap || 0], Q = D.getElementById('nxQue'); if (!(dt > 0) || !h) return; for (const o of h.g.children) o.visible = false; Q?.classList.toggle('cara', !!ch && !S.mission && !!de);
      if (!ch || h.escena) { t = 0; if (luz) luz.visible = disco.visible = pin.visible = false; return; }
      if (de !== ch.id && (tc -= dt) <= 0) { tc = .5; const id = quienDa(ch, new Set(g.CHARS.map((c) => c.id))) ?? 'papi'; cara = g.CHARS.find((c) => c.id === id)?.name ?? null; const u = cara && retratos.de(cara, true); if (u) { if (!luz) monta(); de = ch.id; chapa(u, (S.chap || 0) + 1); } }
      const d = Math.hypot(p.x - h.x, p.z - h.z), ve = !S.mission && !S.inside && !g.cine; if (!ya) { ya = true; if (d < 7) h.armed = false; } else if (d > 7) h.armed = true;
      if (!luz) monta(); luz.visible = ve && d < 700; disco.visible = ve && t > 0; pin.visible = ve && d < 700 && !!pin.material.map; if (!ve) { t = 0; return; }
      const y = g.hgt(h.x, h.z) + (g.firme?.(h.x, h.z) || 0), m = performance.now() / 1000; luz.position.set(h.x, y, h.z); luz.material.opacity = (.75 + Math.sin(m * 3) * .18) * Math.max(.22, Math.min(1, (d - 1) / 14)); const k = (p.car ? 2.1 : 1) + Math.min(2.2, d / 130); luz.scale.set(k, 1 + d / 260, k);
      if (pin.visible) { V.copy(g.camera.position); const l = V.distanceTo(luz.position), s = Math.max(1.8, Math.min(16, l * .07)); pin.scale.set(s * 192 / 232, s, 1); pin.position.set(h.x, y + 2.5 + Math.min(14, l * .03) + Math.sin(m * 2) * .1, h.z); }
      const libre = h.armed && S.over <= 0 && !g.uiOpen() && !window.__next?.facil?.abierta && p.y < y + 3, v = p.car ? Math.hypot(p.car.vx, p.car.vz) : 0; t = libre ? espera(t, d, v, dt, !!p.car) : 0; disco.position.set(h.x, y + .08, h.z); const r = (.05 + t / TARDA) * (p.car ? 2.4 : 1); disco.scale.set(r, 1, r);
      avisa -= dt; if (libre && d < (p.car ? 14 : 9) && d > (p.car ? EN_COCHE : DENTRO) && avisa <= 0) { avisa = 25; g.hint(p.car ? 'Para el coche en el círculo naranja' : 'Entra en el círculo naranja', 3); } if (t >= TARDA) { t = 0; h.armed = false; g.uiSnd('success'); g.startChapter(); }
    },
  };
  return api;
}
