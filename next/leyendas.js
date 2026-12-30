// Las historias de la comarca que salen en el juego, cada una con lo que es: documentada, leyenda (se cuenta, no consta) o inventada para jugar.
// Las fuentes están en CREDITOS.md. Y las cuentas de sus tres juegos: tomar un toro en peso, las cabras con antorchas y la tormenta.
export const TIPO = { doc: 'Documentado', ley: 'Leyenda', jue: 'Del juego' };
/** clave → [punto del mapa, título, [[tipo, texto], …]] */
export const HISTORIAS = {
  toros: ['guisando', 'Los Toros de Guisando', [['doc', 'Cuatro verracos de granito que tallaron los vetones hace más de dos mil años. Miden entre 264 y 277 centímetros de largo y miran todos al cerro.'], ['doc', 'Aquí al lado, el 19 de septiembre de 1468, Enrique IV reconoció a su hermana Isabel como heredera de Castilla.'], ['doc', 'Un libro de 1548, de Pedro de Medina, dice que eran cinco. Hoy hay cuatro.'], ['jue', 'Al final de la fila hay un hueco del tamaño de un toro. Alguien tiene que saber dónde está el que falta.']]],
  jeronimos: ['jeronimos', 'San Jerónimo de Guisando', [['doc', 'Unos ermitaños llegados de Italia vivieron en las cuevas del cerro. En 1375 levantaron el monasterio, uno de los primeros de la orden en España.'], ['doc', 'Se quemó en el siglo XVI y otra vez en 1979. Pedro de Tolosa, el de la iglesia de San Martín, trabajó en rehacerlo.'], ['ley', 'Dicen los viejos que una de las cuevas no se acaba: que andando, andando, se sale a la Laguna de Gredos.']]],
  laguna: ['laguna', 'La Laguna Grande', [['doc', 'Un lago de origen glaciar a casi dos mil metros, en el circo de Gredos.'], ['ley', 'Se contaba que las tormentas nacen aquí: que el agua se enfada, sube y baja al llano hecha granizo.'], ['ley', 'Y que quien se mira en ella olvida a quien quiere. Mejor no te asomes mucho.']]],
  cabras: ['cabras', 'El ejército de cabras', [['ley', 'En Cadalso cuentan que una noche ataron antorchas a los cuernos de las cabras y las soltaron monte arriba. Los de la Peña Muñana vieron venir un ejército de luces y salieron corriendo.'], ['jue', 'El pastor de Vernabeleba quiere repetirlo. Tú pones las piernas.']]],
  coracera: ['castillo', 'El castillo que cambió de nombre', [['doc', 'Se construyó en el siglo XV, en tiempos de don Álvaro de Luna.'], ['doc', 'Lo de «Coracera» no es medieval: sale de una errata de un folleto turístico de los años setenta, y se quedó.']]],
  revuelta: ['ayto', 'La villa que no quería señor', [['doc', 'En 1430 los vecinos de San Martín se levantaron contra el dominio del abad. Unos años después la villa pasó a manos de don Álvaro de Luna.']]],
  nueva: ['romeria', 'La Virgen de la Nueva', [['ley', 'Unos pastores vieron un resplandor en el cerro Almoclón y encontraron allí la imagen.'], ['doc', 'En 1499, con la peste en el pueblo, los vecinos hicieron un voto. De ahí viene la romería.']]],
};
export const CLAVES = Object.keys(HISTORIAS);
/** Tomar en peso: la aguja va y viene; acertar en lo verde sube el toro. Cada acierto la acelera y estrecha lo verde. */
export const aguja = (t, n) => { const v = (t * (.55 + n * .13)) % 2; return v < 1 ? v : 2 - v; };
export const verde = (n) => .5 - (.13 - n * .013);
export const acierta = (t, n) => Math.abs(aguja(t, n) - .5) < .5 - verde(n);
export const PESO = 6;
/** Un paso de una cabra {x, z, vx, vz}: huye de quien se acerca y tira hacia las suyas. Rebaño: todas. */
export function cabra(o, L, p, dt, corre = 1) {
  let ax = 0, az = 0, cx = 0, cz = 0, ux = 0, uz = 0, n = 0; const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz) || 1;
  for (const q of L) { if (q === o) continue; const ex = o.x - q.x, ez = o.z - q.z, e = Math.hypot(ex, ez) || 1; if (e < 1.7) { ax += ex / e * 7; az += ez / e * 7; } if (e < 26) { cx += q.x; cz += q.z; ux += q.vx; uz += q.vz; n++; } }
  if (n) { cx = cx / n - o.x; cz = cz / n - o.z; }
  if (d < 12) { const f = (12 - d) * 1.5 * corre; let hx = dx / d, hz = dz / d; if (n) { const mx = cx + dx, mz = cz + dz, m = Math.hypot(mx, mz) || 1; hx = hx * .35 + mx / m * .65; hz = hz * .35 + mz / m * .65; } ax += hx * f; az += hz * f; } // huyen hacia donde huye el rebaño, no cada una por su lado
  if (n && d < 24) { const c = Math.hypot(cx, cz), k = c > 3 ? 1.1 : .2; ax += cx * k + (ux / n - o.vx) * .9; az += cz * k + (uz / n - o.vz) * .9; }
  const k = Math.exp(-(d < 14 ? 1 : 2.4) * dt), M = 5.6; o.vx = (o.vx + ax * dt) * k; o.vz = (o.vz + az * dt) * k; const v = Math.hypot(o.vx, o.vz); if (v > M) { o.vx *= M / v; o.vz *= M / v; } o.x += o.vx * dt; o.z += o.vz * dt; return Math.min(v, M);
}
/** Peor rareza del cofre de la tormenta según las piedras recogidas (de 6). */
export const premioRayo = (n) => (n > 5 ? 4 : n > 4 ? 3 : n > 2 ? 2 : 1);
/** El relieve del circo (gredos.bin): { nx, nz, h } en metros sobre la laguna. */
export function leeCirco(b) { const [nx, nz] = new Int16Array(b, 0, 2), q = new Int16Array(b, 4, nx * nz), h = new Float32Array(q.length); for (let i = 0; i < h.length; i++) h[i] = q[i] / 10; return { nx, nz, h }; }
/** La laguna en la rejilla (casillas de 25 m): el agua a 5,4 m, con su fondo y una morrena al norte que la cierra. */
export const AGUA = 5.4, LAGO = { i0: 152, i1: 171, j0: 87, j1: 113 };
export function prepara(C) { const { nx, h } = C; for (let j = 78; j <= LAGO.j1; j++) for (let i = LAGO.i0; i <= LAGO.i1; i++) { const k = j * nx + i; if (j < LAGO.j0) { if (h[k] < 8.6) h[k] = 8.6; } else if (h[k] < 6.4) h[k] = Math.min(h[k], AGUA) - 1.2 - Math.max(0, 6.4 - h[k]) * .8; } return C; }
/** Altura con los mismos triángulos que se dibujan: nadie flota ni se hunde. */
export function altura(C, x, z) { const fx = Math.max(0, Math.min(C.nx - 1.001, x / 25)), fz = Math.max(0, Math.min(C.nz - 1.001, z / 25)), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * C.nx + i, a = C.h[k], b = C.h[k + 1], c = C.h[k + C.nx], d = C.h[k + C.nx + 1]; return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); }
