// Busca un claro llano cerca de un sitio: sin casas, calzada, puertas, árboles ni otra cosa montada. w y d, medio ancho y medio fondo.
export function claro(g, q, { obrador, conquista, w = 5, d = 4, desde = 10, hasta = 150, paso = 5, desnivel = 1.1 }) {
  const o = {}, r0 = Math.hypot(w, d), B = Object.values(conquista?.E ?? {}); for (let r = desde; r < hasta; r += paso) for (let i = 0; i < 18; i++) {
    const a = i / 18 * 6.283 + r, x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r; if (g.PLAZA?.x && Math.hypot(x - g.PLAZA.x, z - g.PLAZA.z) < 30 + r0) continue; o.x = x; o.z = z; g.collideCircle(o, r0, 0); if (Math.hypot(o.x - x, o.z - z) > .02) continue; const s = g.nearSeg(x, z, r0 + 10, (e) => e.drive || !!e.name); if (s && s.d < s.s.w / 2 + r0 - .6) continue;
    let a0 = 1e9, a1 = -1e9; for (const [u, v] of [[-w, -d], [w, -d], [-w, d], [w, d], [0, 0]]) { const h = g.hgt(x + u, z + v); a0 = Math.min(a0, h); a1 = Math.max(a1, h); } if (a1 - a0 > desnivel) continue;
    if (B.some((e) => e.c && Math.hypot(e.c.x - x, e.c.z - z) < r0 + 11) || g.DOORS.some((p) => !p.room && Math.hypot(p.x - x, p.z - z) < r0 + 1) || obrador.lista.some((s2) => Math.hypot(s2.x - x, s2.z - z) < s2.r + r0 + 1.5) || g.TSP.some((b) => Math.abs(b.x - x) < r0 && Math.abs(b.z - z) < r0)) continue;
    const c = g.nearSeg(x, z, 60, (e) => !!e.name); return { x, z, y: a1 + .05, hondo: a1 - a0 + .5, yaw: c ? Math.atan2(c.s.ax + c.s.dx * c.t - x, c.s.az + c.s.dz * c.t - z) : 0 };
  } return null;
}
