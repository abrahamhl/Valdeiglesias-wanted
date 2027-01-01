// Luces de la noche: farolas, faros del tráfico, luz de freno y sirenas alumbran de verdad la calle.
// No son luces de Three.js (cada una obligaría a rehacer todos los materiales): se suman en la imagen final.
const T = window.THREE;
// El entorno de reflejos del juego es una foto del cielo a .9: medido, es lo que teñía de azul todas las sombras y la noche.
// Aquí se queda en un toque y su luz la da el hemisferio, casi neutro de día y de farola lejana por la noche.
const DIA = new T.Color('#e6e2dc'), TIERRA = new T.Color('#8a7458'), LUNA = new T.Color('#a89c8c'), AIRE = new T.Color('#8d8272'), SODIO = new T.Color('#5c4a38');
export const MAX_L = 32, MAX_F = 10;

export function creaLuces(g) {
  let puesta = -1;
  function cielo(noche, dentro) {
    const e = g.scene; e.environmentIntensity = dentro ? .9 + (g.ROOMS[dentro]?.w > 25 ? .9 : 0) : .3 - .18 * noche; if (dentro || g.hemi.intensity === puesta) return; // en pausa el juego no recalcula la luz: no se acumula
    const h = g.hemi; h.color.lerp(DIA, .62).lerp(AIRE, noche * .95); h.groundColor.lerp(TIERRA, .6).lerp(SODIO, noche * .95); g.sun.color.lerp(LUNA, noche * .8); puesta = h.intensity *= 3 + .5 * noche;
  }
  const pos = Array.from({ length: MAX_L }, () => new T.Vector4()), col = Array.from({ length: MAX_L }, () => new T.Vector4());
  const fPos = Array.from({ length: MAX_F }, () => new T.Vector4()), fDir = Array.from({ length: MAX_F }, () => new T.Vector3());
  let farolas = null, foco = null, cerca = [], t = 0, frenoV = 0;
  const vec = []; const L = { extra: null, pos, col, fPos, fDir, n: 0, nf: 0, noche: 0,
    busca() { // las farolas son una nube de puntos del juego; el foco, los faros de tu coche
      for (const o of g.scene.children) { if (o.isPoints && o.material.size === 7 && o.material.sizeAttenuation) farolas = o; if (o.isSpotLight) foco = o; }
      if (foco && !foco.castShadow) { foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = .6; foco.shadow.bias = -.002; foco.shadow.normalBias = .05; foco.shadow.autoUpdate = false; foco.shadow.needsUpdate = true; }
      return !!(farolas && foco);
    },
    apaga(x, z) {
      if (!farolas) return null;
      const p = farolas.geometry.attributes.position; let best = -1, bd = 2.2;
      for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i) - x, p.getZ(i) - z); if (d < bd && p.getY(i) > -500) { bd = d; best = i; } }
      if (best < 0) return null;
      const y = p.getY(best); p.setY(best, -900); p.needsUpdate = true; t = 0; return [best, y];
    },
    prende(e) {
      if (!farolas || !e) return;
      const p = farolas.geometry.attributes.position; p.setY(e[0], e[1]); p.needsUpdate = true; t = 0;
    },
    actualiza(dt, cam, op = null) {
      if (!farolas && !L.busca()) return;
      const rtx = !!op?.rtx, limL = rtx ? MAX_L : 20, limF = rtx ? MAX_F : 6, rCar = rtx ? 115 : 80, rFar = rtx ? 118 : 78, rNeo = rtx ? 145 : 95;
      const noche = L.noche = farolas.material.opacity, S = g.S; cielo(noche, S.inside); // noche de pueblo: gris azulado y resplandor de farola, no un filtro azul
      const pc = g.player.car, ahora = performance.now() / 1000; L.n = L.nf = 0;
      foco.shadow.needsUpdate = noche > .2 && !!pc && !S.inside; // de día no se gasta en esa sombra
      if (S.inside) return;
      const pon = (x, y, z, r, cr, cg, cb, baja) => { if (L.n < limL) { pos[L.n].set(x, y, z, r); col[L.n++].set(cr, cg, cb, baja); } };
      for (const c of g.cars) { // sirenas y frenos primero: son las que más se notan
        if (!c.mesh) continue;
        const d = Math.hypot(c.x - cam.position.x, c.z - cam.position.z); if (d > rCar) continue;
        const y = c.mesh.position.y, f0 = Math.sin(c.yaw), f1 = Math.cos(c.yaw), k = .25 + .75 * noche;
        if (c.police && c.mode === 'chase') { const azul = Math.sin(ahora * 17 + c.x) > 0; pon(c.x, y + 1.7, c.z, rtx ? 26 : 20, azul ? .3 * k : 5.6 * k, .3 * k, azul ? 7.6 * k : .3 * k, 0); }
        if (noche < .25) continue;
        if (c === pc) {
          const v = Math.hypot(c.vx, c.vz), frena = v < frenoV - 6 * dt; frenoV = v;
          pon(c.x - f0 * 2.7, y + .5, c.z - f1 * 2.7, rtx ? 8.5 : 6, (frena ? 3.8 : .45) * noche, .06, .03, 0);
          if (rtx && L.nf < limF) { fPos[L.nf].set(c.x + f0 * 2.1, y + .55, c.z + f1 * 2.1, noche * 1.15); fDir[L.nf++].set(f0, -.06, f1); }
        } else if (c.mode !== 'parked' && c.hp > 0 && L.nf < limF) { fPos[L.nf].set(c.x + f0 * 2, y + .5, c.z + f1 * 2, noche * (1 - d / rCar)); fDir[L.nf++].set(f0, -.07, f1); }
      }
      if (noche < .05) return;
      if ((t -= dt) <= 0) {
        t = .2; cerca.length = 0; const p = farolas.geometry.attributes.position, c = cam.position;
        for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < -500) continue; const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x - c.x, z - c.z); if (d < rFar) cerca.push([d, x, y, z]); }
        cerca.sort((u, v) => u[0] - v[0]); vec.length = 0; for (const q of L.extra ?? []) if (q.s.g?.visible) { const d = Math.hypot(q.x - c.x, q.z - c.z); if (d < rNeo) vec.push([d, q]); } vec.sort((u, v) => u[0] - v[0]); if (vec.length > (rtx ? 14 : 9)) vec.length = rtx ? 14 : 9;
      }
      for (const [, q] of vec) { const d = Math.hypot(q.x - cam.position.x, q.z - cam.position.z), k = noche * Math.min(1, Math.max(0, (rNeo - d) / 28)) * Math.min(1, .25 + d / 9); /* pegado a la cámara teñía media pantalla */ pon(q.x, q.y, q.z, q.r * (rtx ? 1.15 : 1), q.c[0] * k, q.c[1] * k, q.c[2] * k, 0); } // neones
      for (const [, x, y, z] of cerca) { const d = Math.hypot(x - cam.position.x, z - cam.position.z), k = noche * Math.min(1, Math.max(0, (rFar - d) / 24)); pon(x, y, z, rtx ? 23 : 19, 5.4 * k, 3.2 * k, 1.4 * k, 1); }
    } };
  return L;
}
