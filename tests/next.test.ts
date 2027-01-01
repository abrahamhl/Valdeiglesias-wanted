import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de JavaScript sin tipos: lo usa el navegador tal cual
import { multi, puntosDe } from '../next/deriva.js';
// @ts-expect-error módulo de JavaScript sin tipos
import { presupuesto } from '../next/mecanico.js';
// @ts-expect-error módulo de JavaScript sin tipos
import { enOrden, esHalloween, oleada, SELLOS } from '../next/muertos.js';
// @ts-expect-error módulo de JavaScript sin tipos
import { P, conduce, creaCuerpo, cojea, dano, trompo, inercia, muelle, mueveCuerpo, punta } from '../next/fisica.js';

// @ts-expect-error módulo de JavaScript sin tipos
import { creaRitmo, ESCALAS, VISTAS } from '../next/ritmo.js';

const DE_PIE = [[0, 0.95, 0], [0, 1.35, 0], [0, 1.65, 0], [0.25, 1.15, 0], [0.27, 0.9, 0], [-0.25, 1.15, 0], [-0.27, 0.9, 0], [0.1, 0.5, 0], [0.1, 0.08, 0], [-0.1, 0.5, 0], [-0.1, 0.08, 0], [0.19, 1.42, 0], [-0.19, 1.42, 0], [0.1, 0.92, 0], [-0.1, 0.92, 0]];
const largo = (p: number[][], a: number, b: number) => Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1], p[a][2] - p[b][2]);

describe('física de Next', () => {
  it.each([1 / 144, 1 / 60, 1 / 20])('la suspensión se queda en su sitio con fotogramas de %f s', (dt) => {
    const s = { x: 0, v: 0 }; let pico = 0;
    for (let t = 0; t < 4; t += dt) pico = Math.max(pico, muelle(s, 0.1, 9, 0.34, dt));
    expect(s.x).toBeCloseTo(0.1, 3); expect(pico).toBeGreaterThan(0.11); expect(pico).toBeLessThan(0.16);
  });

  it('en una curva el coche arrastra algo de lado y no gana velocidad', () => {
    const v = inercia({ x: 0, z: 20 }, { x: 20 * Math.sin(0.1), z: 20 * Math.cos(0.1) }, 0.1, 7.5, 1 / 60);
    expect(v).not.toBeNull(); expect(Math.hypot(v.x, v.z)).toBeLessThanOrEqual(20.01); expect(Math.atan2(v.x, v.z)).toBeLessThan(0.1);
  });
  it('no toca nada al chocar, parado o al teletransportarse', () => {
    expect(inercia({ x: 0, z: 20 }, { x: 0, z: 6 }, 0, 7.5, 1 / 60)).toBeNull();
    expect(inercia({ x: 0, z: 1 }, { x: 0, z: 1 }, 0, 7.5, 1 / 60)).toBeNull();
    expect(inercia({ x: 0, z: 5 }, { x: 0, z: 30 }, 0, 7.5, 1 / 60)).toBeNull();
  });

  it.each([1 / 144, 1 / 60, 1 / 20])('un cuerpo atropellado cae al suelo entero y se para (fotogramas de %f s)', (dt) => {
    const c = creaCuerpo(DE_PIE, (i: number) => [0, 2, 7 * (1.7 - DE_PIE[i][1] * 0.8)]), brazo = largo(DE_PIE, P.homI, P.codoI);
    for (let t = 0; t < 5; t += dt) mueveCuerpo(c, dt, () => 0, null);
    for (const p of c.p) { expect(p.every(Number.isFinite)).toBe(true); expect(p[1]).toBeGreaterThan(0); expect(p[1]).toBeLessThan(0.75); }
    expect(largo(c.p, P.homI, P.codoI)).toBeCloseTo(brazo, 1);
    expect(Math.hypot(...(c.v[0] as [number, number, number]))).toBeLessThan(0.6);
  });
});

describe('conducción de Next', () => {
  const coche = (v = 0) => ({ x: 0, z: 0, vx: 0, vz: v, yaw: 0, steer: 0, slope: 0, fw: v }), base = { gas: 0, giro: 0, mano: false, acc: 9, max: 42, agarre: 1, peso: 1 };
  const corre = (c: ReturnType<typeof coche>, m: Partial<typeof base>, t: number, dt = 1 / 60) => { for (let i = 0; i < t / dt - 1e-6; i++) conduce(c, { ...base, ...m }, dt); return c; };
  const lado = (c: ReturnType<typeof coche>) => Math.abs(-c.vx * Math.cos(c.yaw) + c.vz * Math.sin(c.yaw));
  it('un turismo llega a 100 km/h en un tiempo creíble y uno preparado antes', () => {
    const t = (acc: number, max: number) => { const c = coche(); let s = 0; while (c.fw < 27.8 && s < 30) { conduce(c, { ...base, gas: 1, acc, max }, 1 / 60); s += 1 / 60; } return s; };
    expect(t(9, 42)).toBeGreaterThan(8); expect(t(9, 42)).toBeLessThan(13); expect(t(24, 80)).toBeLessThan(5.5);
  });
  it.each([[1 / 144], [1 / 60], [1 / 20]])('la curva sale igual con fotogramas de %f s', (dt) => { const c = corre(coche(14), { giro: 1, gas: .3 }, 1.5, dt); expect(c.yaw).toBeGreaterThan(1.35); expect(c.yaw).toBeLessThan(1.8); });
  it('las ruedas agarran como las de un coche: entre el giro de feria (2,3 g) y el que no doblaba una esquina (1,3 g)', () => {
    for (const v of [5, 8, 14, 22, 30]) { const c = corre(coche(v), { giro: 1, gas: .3 }, 1.2) as ReturnType<typeof coche> & { gir: number }, s = Math.hypot(c.vx, c.vz); expect(s * c.gir / 9.8, `${v} m/s`).toBeLessThan(1.8); if (v >= 14) expect(s * c.gir / 9.8, `${v} m/s`).toBeGreaterThan(1.45); expect(s / c.gir, `${v} m/s`).toBeGreaterThan(3.4); }
  });
  it('la punta se comprime sin dar la vuelta al orden de los coches', () => { expect(punta(13)).toBe(13); for (let m = 14; m < 95; m++) expect(punta(m)).toBeGreaterThan(punta(m - 1)); expect(punta(33) * 3.6).toBeLessThan(110); expect(punta(88) * 3.6).toBeLessThan(260); });
  it('el daño crece con la energía del golpe: rozar no hace nada y ningún choque mata de una', () => { expect(dano(4)).toBe(0); expect(dano(14)).toBeLessThan(5); expect(dano(28)).toBeGreaterThan(dano(14) * 4); expect(dano(33)).toBeLessThan(40); expect(dano(28, 2.5)).toBeLessThan(dano(28) / 2); });
  it('a más velocidad la curva se abre, sin trompo ni hielo', () => {
    const lento = corre(coche(8), { giro: 1, gas: .3 }, 1), rapido = corre(coche(30), { giro: 1, gas: .3 }, 1); expect(rapido.yaw).toBeLessThan(lento.yaw * .55); expect(lado(rapido)).toBeLessThan(2.5);
    corre(rapido, { gas: .3 }, .6); expect(lado(rapido)).toBeLessThan(.25); expect(Math.abs((rapido as { gir?: number }).gir ?? 0)).toBeLessThan(.05); // al soltar el volante sale recto
  });
  it('el freno de mano hace derrapar y luego se recupera', () => { const c = corre(coche(18), { giro: 1, mano: true }, .7); expect(lado(c)).toBeGreaterThan(3); corre(c, { gas: .5 }, 1.6); expect(lado(c)).toBeLessThan(.6); });
  it('frena de 100 km/h en menos de 40 m, como un coche de verdad, y no se va hacia atrás solo', () => { const c = corre(coche(27.8), { gas: -1 }, 2.7); expect(c.z).toBeGreaterThan(30); expect(c.z).toBeLessThan(40); const p = corre(coche(3), {}, 20); expect(p.fw).toBe(0); });
  it('girar nunca da velocidad', () => { const c = corre(coche(25), { giro: 1 }, 2); expect(Math.hypot(c.vx, c.vz)).toBeLessThan(25); });
});

describe('recursos de Next', () => {
  const lista = JSON.parse(readFileSync('next/gente/lista.json', 'utf8')) as Record<string, string>, colores = JSON.parse(readFileSync('next/gente/colores.json', 'utf8')) as Record<string, string[]>;
  it('cada vecino tiene modelo, texturas y colores', () => {
    for (const n of Object.keys(lista)) {
      for (const f of ['.glb', '-body-c.webp', '-body-n.webp', '-head-c.webp', '-head-n.webp']) expect(existsSync(`next/gente/${n}${f}`), n + f).toBe(true);
      expect(colores[n]).toHaveLength(4); for (const c of colores[n]) expect(c).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
  it('hay hombres, mujeres y policías, y está la foto del pueblo en los dos tamaños', () => {
    expect(new Set(Object.values(lista))).toEqual(new Set(['h', 'm', 'p']));
    for (const f of ['cerca', 'cerca-m', 'lejos', 'lejos-m']) expect(existsSync(`next/pueblo/${f}.webp`), f).toBe(true);
  });
  it('cada material que pide el pueblo tiene color y relieve, y está el horizonte', () => {
    const codigo = readFileSync('next/pueblo.js', 'utf8'), pide = [...codigo.match(/const MAT = \{.*\};/)![0].matchAll(/'(\w+)'/g), ...codigo.matchAll(/\{ m: '(\w+)'/g)].map((m) => m[1]);
    expect(new Set(pide).size).toBeGreaterThan(6);
    for (const n of pide) for (const s of ['c', 'n']) expect(existsSync(`next/materiales/${n}-${s}.webp`), n + s).toBe(true);
    expect(existsSync('next/pueblo/horizonte.webp')).toBe(true);
  });
});

describe('Next en el móvil', () => {
  const corre = (r: { mide: (ms: number) => boolean }, ms: () => number, seg: number) => { for (let t = 0; t < seg * 1000; t += ms()) r.mide(ms()); };
  it('sube la resolución si va sobrado', () => { const r = creaRitmo(4, 6); corre(r, () => 16.6, 60); expect(r.i).toBe(6); });
  it('baja la resolución si no llega y se queda donde va bien', () => {
    const r = creaRitmo(4, 6); corre(r, () => 9 + ESCALAS[r.i] ** 2 * 14, 60); expect(r.i).toBeLessThan(4); expect(r.vista).toBe(0); expect(r.fijo).toBe(false);
  });
  it('si el límite es cuánto se dibuja, devuelve la nitidez y acorta la vista', () => { const r = creaRitmo(4, 6); corre(r, () => 8 + VISTAS[r.vista] * 18, 60); expect(r.vista).toBeGreaterThan(0); expect(r.i).toBeGreaterThanOrEqual(3); });
  it('si nada lo arregla, se queda nítido y no toca más', () => { const r = creaRitmo(4, 6); corre(r, () => 33.3, 60); expect(r.i).toBe(4); expect(r.fijo).toBe(true); });
  it('si va a tirones y nada lo arregla, pide bajar de calidad en vez de quedarse así', () => {
    const r = creaRitmo(4, 6); corre(r, () => 90, 30); expect(r.agotado).toBe(true);
    const a30 = creaRitmo(4, 6); corre(a30, () => 33.3, 60); expect(a30.agotado).toBe(false); // a 30 fijos no se toca
  });
  it('ignora los parones sueltos', () => { const r = creaRitmo(4, 6); for (let i = 0; i < 50; i++) r.mide(900); expect(r.i).toBe(4); });

  it('repartir una malla en cuadros no pierde ni repite triángulos', async () => {
    (globalThis as { window?: unknown }).window ??= globalThis;
    // @ts-expect-error módulo de JavaScript sin tipos
    const { reparte } = await import('../next/tijera.js');
    const pos: number[] = []; for (let i = 0; i < 200; i++) { const x = (i * 37) % 170 - 85, z = (i * 53) % 130 - 65; pos.push(x, 0, z, x + 1, 0, z, x, 1, z + 1); }
    const { indice, cuadros } = reparte(pos, null, 40) as { indice: Uint32Array; cuadros: { inicio: number; n: number }[] };
    expect([...indice].sort((a, b) => a - b)).toEqual(Array.from({ length: 600 }, (_, i) => i));
    expect(cuadros.length).toBeGreaterThan(4); expect(cuadros.reduce((s, c) => s + c.n, 0)).toBe(600);
    for (const c of cuadros) { const xs = [...indice.slice(c.inicio, c.inicio + c.n)].map((k) => pos[k * 3]); expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(42); }
  });

  it('el tejado parte la planta sin perder superficie y el alero sale hacia fuera', async () => {
    (globalThis as { window?: unknown }).window ??= globalThis;
    // @ts-expect-error módulo de JavaScript sin tipos
    const { mitad, agranda, ejes } = await import('../next/tejados.js');
    const area = (P: number[][]) => Math.abs(P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    const planta = [[-6, -3], [6, -3], [6, 4], [1, 4], [1, 2], [-6, 2]];
    expect(area(mitad(planta, 1)) + area(mitad(planta, -1))).toBeCloseTo(area(planta), 6);
    for (const P of [planta, [...planta].reverse()]) expect(area(agranda(P, 0.4))).toBeGreaterThan(area(P) + 10);
    const e = ejes(planta.map(([x, z]) => [x * 0.8 - z * 0.6, x * 0.6 + z * 0.8])); expect(e.x1 - e.x0).toBeCloseTo(12, 5); expect(e.z1 - e.z0).toBeCloseTo(7, 5);
  });

  it('cada material tiene su versión ligera y la portada, sus archivos', () => {
    for (const m of ['adoquin', 'arena', 'asfalto', 'hierba', 'ladrillo', 'piedra', 'revoco', 'teja']) for (const k of ['c', 'n']) expect(existsSync(`next/materiales/${m}-${k}-m.webp`), m + k).toBe(true);
    expect(existsSync('next/portada.webp')).toBe(true); expect(readFileSync('next/interfaz.css', 'utf8')).toContain('portada.webp'); expect(readFileSync('next.html', 'utf8')).toContain('next/interfaz.css');
  });
});

describe('coches, taller, peleas y carreras de Next', async () => {
  (globalThis as unknown as { window: unknown }).window ??= {};
  // @ts-expect-error módulo de JavaScript sin tipos
  const { REPARTO, elige } = await import('../next/flota.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const { ILEGAL, PIEZAS, DE_SERIE, precio, mejora } = await import('../next/taller.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const { GOLPES, dano } = await import('../next/pelea.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const { CIRCUITOS, traza } = await import('../next/carreras.js');

  it('cada coche del reparto tiene su modelo para ordenador y para móvil, y está en los créditos', () => {
    const n = new Set(Object.values(REPARTO as Record<string, Record<string, number>>).flatMap((x) => Object.keys(x))), cred = readFileSync('CREDITOS.md', 'utf8');
    expect(n.size).toBe(36); for (const k of n) for (const f of ['', '-m']) expect(existsSync(`next/coches/${k}${f}.glb`), k + f).toBe(true);
    expect(cred.match(/sketchfab\.com\/3d-models\/[0-9a-f]{32}/g)).toHaveLength(33); // las dos Baviera S salen del mismo modelo
  });
  it('el reparto da siempre un modelo del tipo pedido', () => {
    for (const t of Object.keys(REPARTO)) for (const a of [0, .3, .77, 1, 5]) expect(Object.keys(REPARTO[t])).toContain(elige(t, a));
    expect(Object.keys(REPARTO.civil)).toContain(elige('desconocido', .5));
  });
  it('en el taller solo se paga lo que cambia y quitar no cuesta', () => {
    expect(precio(DE_SERIE, DE_SERIE)).toBe(0); expect(precio({}, { nitro: 1 })).toBe(900); expect(precio({ nitro: 1 }, { nitro: 1, motor: 1 })).toBe(600);
    expect(precio({ neon: '#fff', aler: 3 }, {})).toBe(0);
    const claves = ([...Object.values(PIEZAS), ...Object.values(ILEGAL)] as [string][][]).flat().map((x) => x[0]); expect(new Set(claves)).toEqual(new Set(Object.keys(DE_SERIE)));
  });
  it('cada pieza de motor mejora el coche', () => {
    const a = mejora({}), b = mejora({ motor: 3, turbo: 3, gomas: 2, frenos: 2 }); expect(a).toEqual({ acc: 1, max: 1, agarre: 1, freno: 0 });
    for (const k of ['acc', 'max', 'agarre', 'freno']) expect(b[k]).toBeGreaterThan(a[k]); expect(b.max).toBeLessThan(1.5);
  });
  it('la guardia para casi todo, el cansancio resta y el contraataque suma', () => {
    for (const k of Object.keys(GOLPES)) { const d = dano(k); expect(d).toBeGreaterThan(0); expect(dano(k, { guardia: true })).toBeLessThan(d * .25); expect(dano(k, { cansado: true })).toBeLessThan(d); expect(dano(k, { contra: true })).toBeGreaterThan(d); expect(dano(k, { combo: 99 })).toBe(dano(k, { combo: 5 })); }
  });
  it('la trazada va de principio a fin sin saltos y frena antes de la curva', () => {
    const r = traza([{ x: 0, z: 0 }, { x: 0, z: 200 }, { x: 200, z: 200 }], 40), v = r.map((p: { v: number }) => p.v), curva = v.indexOf(Math.min(...v));
    for (let i = 1; i < r.length; i++) expect(Math.hypot(r[i].x - r[i - 1].x, r[i].z - r[i - 1].z)).toBeLessThan(4.01);
    expect(Math.hypot(r.at(-1).x - 200, r.at(-1).z - 200)).toBeLessThan(5); expect(v[2]).toBeGreaterThan(30); expect(v[curva]).toBeLessThan(15);
    for (let i = 1; i <= curva; i++) expect(v[i - 1] ** 2 - v[i] ** 2).toBeLessThan(2 * 7.1 * 4); expect(CIRCUITOS).toHaveLength(6);
  });
});

// @ts-expect-error módulo de JavaScript sin tipos
import { seVe } from '../next/poda.js';
// @ts-expect-error módulo de JavaScript sin tipos
import { MARCHAS, caja } from '../next/sonido.js';
// @ts-expect-error módulo de JavaScript sin tipos
import { creaSuelo } from '../next/suelo.js';
// @ts-expect-error módulo de JavaScript sin tipos
import { dibujo } from '../next/hud.js';

describe('rendimiento, sonido y calle', () => {
  it('lo pequeño se deja de dibujar a lo lejos y no parpadea en el límite', () => {
    expect(seVe(10, 1, 85, true)).toBe(true); expect(seVe(400, 1, 85, true)).toBe(false); expect(seVe(400, 30, 85, true)).toBe(true);
    let d = 1; while (seVe(d, 1, 85, true)) d += .5; expect(seVe(d - 1, 1, 85, false)).toBe(false); // una vez oculto hay que acercarse más para que vuelva
  });
  it('la caja sube todas las marchas acelerando, las baja al frenar y nunca se pasa de vueltas', () => {
    const e: { m?: number } = {}, max = 50; let cambios = 0, antes = 0, r = 0;
    for (let v = 0; v < max; v += .05) { r = caja(e, v, max, 1, 1 / 60); expect(r).toBeLessThan(6700); expect(r).toBeGreaterThan(800); if (e.m !== antes) { cambios++; antes = e.m!; } }
    expect(e.m).toBe(MARCHAS.length - 1); expect(cambios).toBe(MARCHAS.length - 1);
    for (let i = 0; i < 300; i++) r = caja(e, 0, max, 0, 1 / 60); expect(e.m).toBe(0); expect(r).toBeLessThan(1000);
  });
  it('a velocidad constante la caja no duda entre dos marchas', () => {
    for (let v = 1; v < 50; v += 1.7) { const e: { m?: number } = {}; for (let i = 0; i < 400; i++) caja(e, v, 50, .6, 1 / 60); const m = e.m; for (let i = 0; i < 200; i++) { caja(e, v, 50, .6, 1 / 60); expect(e.m).toBe(m); } }
  });
  it('el suelo dibujado se lee de los triángulos, y fuera de la calle no levanta nada', () => {
    const G = { attributes: { position: { array: new Float32Array([0, 1.3, 0, 20, 1.3, 0, 0, 1.3, 20]) } } }, f = creaSuelo([{ geometry: G }, null], () => 1, 0, 0);
    expect(f(4, 4)).toBeCloseTo(.3, 4); expect(f(15, 15)).toBe(0); expect(f(-300, 8)).toBe(0); expect(f.triangulos).toBe(1);
  });
  it('cada botón tiene su dibujo y lo desconocido no se queda vacío', () => {
    expect(dibujo('SALTAR')).toBe('salta'); expect(dibujo(' frenomano ')).toBe('mano'); expect(dibujo('COLUMPIO')).toBe('usa'); expect(dibujo('')).toBe('usa');
  });
  it('los sonidos que se piden existen y pesan poco', () => {
    const src = readFileSync('next/sonido.js', 'utf8'), n = [...src.matchAll(/(?:CORTOS|AMBIENTE) = \[([^\]]+)\]/g)].flatMap((m) => [...m[1].matchAll(/'(\w+)'/g)].map((q) => q[1]));
    expect(n.length).toBeGreaterThan(15); let kb = 0; for (const k of n) { const f = `next/sonido/${k}.mp3`; expect(existsSync(f), f).toBe(true); kb += readFileSync(f).length / 1024; } expect(kb).toBeLessThan(2000);
    for (const k of ['paseo1', 'paseo2']) expect(existsSync(`next/sonido/${k}.mp3`)).toBe(true);
  });
  it('derrapar recto no puntúa, y cuanto más cruzado y rápido, más', () => {
    expect(puntosDe(.05, 20, 'asfalto')).toBe(0); expect(puntosDe(.6, 3, 'asfalto')).toBe(0); expect(puntosDe(.8, 20, 'asfalto')).toBeGreaterThan(puntosDe(.4, 20, 'asfalto')); expect(puntosDe(.5, 20, 'pista')).toBeGreaterThan(puntosDe(.5, 20, 'monte'));
    expect(multi(0)).toBe(1); expect(multi(99)).toBe(5);
  });
  it('la tumba solo se abre con los sellos en su orden y las oleadas crecen sin desmadrarse', () => {
    expect(SELLOS).toHaveLength(4); expect(enOrden([0, 1, 2, 3])).toBe(true); expect(enOrden([1, 0, 2, 3])).toBe(false); expect(enOrden([0, 1])).toBe(false);
    for (let n = 1; n < 40; n++) { expect(oleada(n + 1).n).toBeGreaterThanOrEqual(oleada(n).n); expect(oleada(n).n).toBeLessThanOrEqual(24); expect(oleada(n).hp).toBeLessThanOrEqual(260); }
    expect(esHalloween(new Date(2026, 9, 31))).toBe(true); expect(esHalloween(new Date(2026, 11, 25))).toBe(false);
  });
  it('el mecánico cobra por lo roto que esté y la grúa va aparte', () => { expect(presupuesto(100)).toBe(0); expect(presupuesto(40)).toBe(300); expect(presupuesto(40, true)).toBe(450); expect(presupuesto(-20)).toBe(500); });
});

describe('guía, policía y vida baja', () => {
  const T = window as unknown as { THREE: unknown }; T.THREE ??= {};
  it('la pantalla se cierra poco a poco y la policía va a más', async () => {
    // @ts-expect-error módulo del navegador, sin tipos
    const { cierre, tiraPoli } = await import('../next/accion.js'); expect(cierre(100)).toBe(0); let a = 0; for (let h = 100; h >= 0; h -= 5) { const c = cierre(h); expect(c).toBeGreaterThanOrEqual(a); a = c; } expect(a).toBeGreaterThan(.5); expect(a).toBeLessThanOrEqual(.55); expect(cierre(45)).toBe(0);
    expect(tiraPoli(1, false)).toBeFalsy(); expect(tiraPoli(2, false)).toBeTruthy(); expect(tiraPoli(4, false)).toBeTruthy();
  });
  it('los trabajillos pagan más cuanto más lejos y más nivel', async () => {
    // @ts-expect-error módulo del navegador, sin tipos
    const { alPie, cobra, lejos } = await import('../next/guia.js'); expect(cobra(100, 800)).toBeGreaterThan(cobra(100, 200)); expect(cobra(100, 200, 8)).toBeGreaterThan(cobra(100, 200, 1)); expect(lejos(154)).toBe('150 m'); expect(lejos(2340)).toBe('2,3 km');
    expect(alPie(2, false)).toBe(true); expect(alPie(5, false)).toBe(false); expect(alPie(4, true, 1)).toBe(true); expect(alPie(4, true, 6)).toBe(false); /* en coche hay que parar: pasar por encima ya no abre nada */ expect(alPie(5, true, 20)).toBe(false);
  });
});

describe('escalar, fijar blancos y voz de cada motor', async () => {
  // @ts-expect-error módulo de JavaScript sin tipos
  const { busca } = await import('../next/postura.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const { ritmo, trepable } = await import('../next/escalada.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const { nota, persigue, ARMAS } = await import('../next/fijador.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const { vozDe } = await import('../next/timbre.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const { LLEGA, tarda } = await import('../next/golpeo.js');
  it('la mano se queda agarrada hasta que el cuerpo se aleja y luego busca otra presa', () => {
    const m: { p?: number[] } = {}; busca(m, [0, 0, 0], [0, 1, 0], .3, .03, true); expect(m.p).toEqual([0, 0, 0]);
    busca(m, [0, .2, 0], [0, 1, 0], .3, .03, true); expect(m.p![1]).toBe(0);
    expect(busca(m, [0, .35, 0], [0, 1, 0], .3, .03, true)).toBe(true); for (let i = 0; i < 20; i++) busca(m, [0, .35, 0], [0, 0, 0], .3, .03, true); expect(m.p![1]).toBeGreaterThan(.35);
  });
  it('subir cansa, correr cansa más y parar descansa; un bordillo no se escala', () => { expect(ritmo(true, true, false).ag).toBeLessThan(ritmo(true, false, false).ag); expect(ritmo(false, false, false).ag).toBeGreaterThan(0); expect(trepable(1)).toBe(false); expect(trepable(12)).toBe(true); });
  it('el rombo prefiere a quien te persigue y no mira fuera del cono', () => { const A = ARMAS.caza; expect(nota(1, 200, A, true)).toBeNull(); expect(nota(.1, 2000, A, true)).toBeNull(); expect(nota(.2, 300, A, true)!).toBeLessThan(nota(.1, 300, A, false)!); });
  it('el misil gira hacia su blanco sin cambiar de velocidad ni pasarse', () => { let v = [0, 0, 100]; v = persigue(v, [100, 0, 0], 1, .1); expect(Math.hypot(...v)).toBeCloseTo(100); expect(Math.atan2(v[0], v[2])).toBeCloseTo(.1); v = persigue(v, [100, 0, 0], 50, 1); expect(v[0]).toBeCloseTo(100); });
  it('el golpe llega cuando llega el puño, y de más lejos tarda un poco más', () => { expect(tarda('jab', .9, 1.8)).toBeCloseTo(LLEGA.jab.t / 1.8); expect(tarda('jab', 2.3, 1.8)).toBeGreaterThan(tarda('jab', .9, 1.8)); expect(tarda('directo', 2.3, 1.7)).toBeLessThan(.25); });
  it('cada coche suena a lo suyo: el todoterreno gordo, más grave que el japonés', () => { const a = vozDe('v8', 'titan', 1, 1), b = vozDe('seis', 'kiri86', 1, 1); expect(a.t).toBeLessThan(b.t); expect(a.g).toBeGreaterThan(b.g); });
});

describe('farmear, primer día y enemigos con sitio', async () => {
  // @ts-expect-error módulo de JavaScript sin tipos
  const { cae, caeFino } = await import('../next/ruedas.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const { trozos } = await import('../next/suelto.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const { frente, asienta, guarda } = await import('../next/cantera.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const { aLaVista, porDonde } = await import('../next/cuadrilla.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const { paso, calor, DIA } = await import('../next/rumores.js');
  it('el coche cae con su peso, avisa del golpe y no se hunde en el suelo', () => { let y = 3, vy = 0, golpe = 0; for (let i = 0; i < 90; i++) { const q = cae(y, vy, 0, .033); y = q.y; vy = q.vy; golpe = Math.max(golpe, q.golpe); expect(y).toBeGreaterThanOrEqual(0); } expect(y).toBeCloseTo(0, 1); expect(golpe).toBeGreaterThan(4); });
  it('los baches los traga la suspensión, a 60 y a 15 fotogramas', () => { for (const dt of [.016, .066]) { let y = 0, vy = 0, x = 0, v = 0, dano = 0; const s = (q: number) => Math.sin(q / 4) * .12, sl = (q: number) => Math.cos(q / 4) * .03; for (let t = 0; t < 10; t += dt) { x += 28 * dt; const q = cae(y, vy, s(x), dt, 28 * sl(x)); y = q.y; vy = q.vy; if (q.aire) v += dt; dano += Math.max(0, q.golpe - 10); } expect(v).toBeLessThan(.3); expect(dano).toBe(0); } });
  it('bajar una cuesta fuerte no es caerse', () => { let y = 0, vy = 0, x = 0, golpe = 0; for (let t = 0; t < 6; t += .033) { x += 35 * .033; const s = x < 100 ? -x * .3 : -30, q = cae(y, vy, s, .033, x < 100 ? -10.5 : 0); y = q.y; vy = q.vy; golpe = Math.max(golpe, q.golpe); } expect(golpe).toBeLessThan(11); });
  it('bajando a 20 imágenes por segundo el coche no vuela más que a 60', () => { const alto = (dt: number) => { let y = 0, vy = 0, x = 0, s0 = 0, m = 0; const s = (q: number) => -q * .15 + Math.sin(q / 9) * .7, sl = (q: number) => -.15 + Math.cos(q / 9) * .7 / 9; while (x < 400) { x += 30 * dt; const q = caeFino(y, vy, s0, s(x), dt, 30 * sl(x), 19, false); s0 = s(x); y = q.y; vy = q.vy; m = Math.max(m, y - s0); } return m; }; expect(alto(1 / 60)).toBeLessThan(.4); expect(alto(1 / 20)).toBeLessThan(.6); expect(alto(1 / 12)).toBeLessThan(.8); });
  it('un golpe en la esquina hace girar; de frente y centrado, no; y el pesado gira menos', () => { expect(trompo(0, 1.25, 8, 0)).toBeGreaterThan(1); expect(trompo(0, -1.25, 8, 0)).toBeLessThan(-1); expect(Math.abs(trompo(0, 1.25, 0, -12))).toBeLessThan(.01); expect(trompo(0, 1.25, 8, 0, 2.6)).toBeLessThan(trompo(0, 1.25, 8, 0) / 2); });
  it('el coche tocado pierde punta poco a poco, pero nunca te deja tirado', () => { expect(cojea(100)).toBe(1); expect(cojea(55)).toBe(1); expect(cojea(25)).toBeLessThan(1); expect(cojea(0)).toBeGreaterThan(.5); });
  it('lo que suelta un bloque se reparte en trozos sin perder nada', () => { for (const n of [1, 4, 7, 23]) expect(trozos(n).reduce((a: number, b: number) => a + b, 0)).toBe(n); expect(trozos(0)).toEqual([]); expect(trozos(100).length).toBeLessThanOrEqual(5); });
  it('al volar un bloque, los de encima bajan', () => { const B = [0, 1, 2].map((h) => ({ c: 1, h, vivo: true })); B[0].vivo = false; expect(asienta(B)).toHaveLength(2); expect(B.slice(1).map((b) => b.h)).toEqual([0, 1]); expect(asienta(B)).toHaveLength(0); });
  it('en la cantera hay sobre todo piedra, y el mismo día sale lo mismo', () => { const L = frente().map((_: unknown, i: number) => guarda(i, 3)); expect(L.filter((k: string) => k === 'piedra').length).toBeGreaterThan(L.length / 2); expect(guarda(9, 4)).toBe(guarda(9, 4)); });
  it('los enemigos llegan andando desde fuera de cámara, nunca aparecen delante', () => { const q = porDonde(0, 0, 0, 5, 20, 34)!; expect(Math.hypot(q.x, q.z)).toBeCloseTo(34); expect(aLaVista(q.x, q.z, 0)).toBe(false); expect(aLaVista(0, 10, 0)).toBe(true); });
  it('el primer día sigue su orden, se salta lo que ya tienes y termina', () => { const v: Record<string, boolean> = {}; expect(paso({}, v)).toBe('solar'); expect(paso({ solar: 1 }, { piedra: true })).toBe('madera'); for (const [k] of DIA) v[k as string] = true; expect(paso({}, v)).toBeNull(); expect(calor(2)).toBeGreaterThan(calor(50)); });
});
