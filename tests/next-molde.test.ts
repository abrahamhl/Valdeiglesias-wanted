import { beforeAll, describe, expect, it } from 'vitest';
// @ts-expect-error la librería va sin tipos
import * as THREE from 'three';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let Molde: any;
beforeAll(async () => { (globalThis as unknown as { window: unknown }).window = { THREE }; // @ts-expect-error módulo de JavaScript sin tipos
  ({ Molde } = await import('../next/molde.js')); });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const igual = (a: any, b: any) => { for (const k of ['position', 'normal', 'color']) { const p = a.attributes[k]!.array, q = b.attributes[k]!.array; expect(p.length).toBe(q.length); let peor = 0; for (let i = 0; i < p.length; i++) peor = Math.max(peor, Math.abs(p[i]! - q[i]!)); expect(peor).toBeLessThan(1e-4); } };
describe('las plantillas dan la misma malla que las formas de three', () => {
  for (const giro of [false, true]) it(giro ? 'con base girada' : 'sin base', () => {
    const a = new Molde(), b = new Molde(); if (giro) { a.base(3, 1, -2, .7); b.base(3, 1, -2, .7); }
    a.caja(1, 2, 3, .5, 2, 4, '#a08060', .4, .2, -.3).tubo(1, 0, 2, .5, .2, 3, '#336699', .1, .6, .2, 9).bola(4, 1, 0, .7, 'red', 1.6, 8).barra([0, 1, 2], [3, 4, -1], .1, '#fff');
    b.pon(new THREE.BoxGeometry(.5, 2, 4).translate(0, 1, 0), '#a08060', 1, 2, 3, .4, .2, -.3).pon(new THREE.CylinderGeometry(.2, .5, 3, 9).translate(0, 1.5, 0), '#336699', 1, 0, 2, .1, .6, .2).pon(new THREE.SphereGeometry(.7, 8, 5).scale(1, 1.6, 1), 'red', 4, 1, 0);
    const d = new THREE.Vector3(3, 3, -3), l = d.length(); b.pon(new THREE.CylinderGeometry(.1, .1, l, 6).translate(0, l / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())), '#fff', 0, 1, 2);
    igual(a.hecho(), b.hecho());
  });
});
