// El bosque de lejos. Los árboles sueltos se pintan hasta donde llega cada equipo (420 m en un móvil normal) y a partir de ahí la
// ladera se quedaba pelada y los pinos iban saliendo de la nada. Aquí, donde la foto aérea dice que hay copas, se pone un biombo de
// pinos que siempre mira a la cámara: seis árboles por dos triángulos y todo el monte en una sola orden de dibujo.
const T = globalThis.window?.THREE;
export const ALCANCE = { bajo: [385, 1500, 48], medio: [830, 2300, 52], alto: [1250, 3300, 60], ultra: [1500, 3800, 60], rtx: [1700, 4200, 60] }; // desde, hasta, un biombo cada
const az = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Celdas con arbolado en el anillo de r0 a r1 alrededor de (x, z). `copa(x, z)` va de 0 a 1. */
export function anillo(x, z, r0, r1, paso, copa, corte = .3) {
  const L = [], n = Math.ceil(r1 / paso), i0 = Math.floor(x / paso), j0 = Math.floor(z / paso);
  for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) { const cx = (i + .25 + az(i, j) * .5) * paso, cz = (j + .25 + az(j, i + 7) * .5) * paso, d = Math.hypot(cx - x, cz - z); if (d < r0 || d > r1) continue; const c = copa(cx, cz); if (c > corte) L.push([cx, cz, c, i, j]); }
  return L;
}

export function creaArboleda(g, op, copas, comarca) {
  let m = null, ux = 1e9, uz = 0, clave = '', cola = null; const alt = new Map(), MAX = 9000, M = globalThis.window && new T.Matrix4(), co = globalThis.window && new T.Color();
  function monta() {
    const pino = copas.hechas.pino; if (!pino) return false;
    const G = new T.PlaneGeometry(1, 1).translate(0, .5, 0), mat = new T.MeshLambertMaterial({ map: pino.m.map, side: 2, color: '#b9b98a' }); mat.name = 'arboleda';
    mat.onBeforeCompile = (s) => {
      s.vertexShader = 'varying vec2 vB; varying float vS;\n' + s.vertexShader.replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz + vec3(0., 0., .35));')
        .replace('#include <project_vertex>', 'vec3 bC = (instanceMatrix * vec4(0., 0., 0., 1.)).xyz; vec2 bD = normalize(cameraPosition.xz - bC.xz + vec2(.001)); vec4 mvPosition = viewMatrix * vec4(bC.x + bD.y * position.x * instanceMatrix[0][0], bC.y + position.y * instanceMatrix[1][1], bC.z - bD.x * position.x * instanceMatrix[0][0], 1.); gl_Position = projectionMatrix * mvPosition; vB = uv; vS = fract(sin(dot(bC.xz, vec2(12.9, 78.2))) * 43758.5);');
      s.fragmentShader = 'varying vec2 vB; varying float vS;\n' + s.fragmentShader.replace('#include <map_fragment>', `
        vec4 nxA = vec4(0.); for (int k = 0; k < 2; k++) { float X = vB.x * 6. + float(k) * .5, i = floor(X), f = fract(X), r = fract(sin((i + 1.3) * (17.13 + vS * 9.) + float(k) * 5.1) * 437.58), h = .56 + r * .4;
          float an = .62 + .3 * r, x = (f - .5) / an + .5, y = (vB.y - h * .5) / (h * .5); if (nxA.a < .5 && x > 0. && x < 1. && y > 0. && y < 1.) { nxA = texture2D(map, vec2(x * .5, y)); nxA.rgb *= .72 + .42 * y + .16 * r; }
          if (nxA.a < .5 && abs(f - .5) < .022 && vB.y < h * .62) nxA = vec4(.2, .1, .055, 1.); }
        if (nxA.a < .4) discard; diffuseColor.rgb *= nxA.rgb;`);
    }; mat.customProgramCacheKey = () => 'nx-arboleda';
    m = new T.InstancedMesh(G, mat, MAX); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.setColorAt(0, co.set(0xffffff)); m.instanceColor.setUsage(T.DynamicDrawUsage); m.count = 0; m.frustumCulled = false; m.name = 'arboleda'; m.raycast = () => {}; g.scene.add(m); return true;
  }
  return {
    get n() { return m?.count ?? 0; }, monta,
    antes(cam) {
      const A = ALCANCE[op.nivel]; if (!A || !comarca.on || !copas?.hechas) { if (m) m.visible = false; return; } if (!m && !monta()) return; m.visible = !g.S.inside; if (!m.visible) return;
      const x = cam.position.x, z = cam.position.z, k = op.nivel + op.vista;
      if (!cola) { if (k === clave && Math.hypot(x - ux, z - uz) < 55) return; if (k !== clave) alt.clear(); clave = k; ux = x; uz = z; const v = .5 + .5 * op.vista; cola = { L: anillo(x, z, A[0] * v, A[1] * v, A[2], comarca.monte.copa).slice(0, MAX), i: 0 }; }
      // las alturas se miran de pocas en pocas: la lista nueva entra entera cuando está lista
      const t0 = performance.now(), C = comarca.C; for (; cola.i < cola.L.length; cola.i++) { const q = cola.L[cola.i], c = q[3] * 8192 + q[4]; let y = alt.get(c); if (y === undefined) { y = C.llano(q[0], q[1]); if (y < comarca.nivel + 1 || g.roadHitEx(q[0], q[1], 8) || C.pista(q[0], q[1]) < 5) y = -999; alt.set(c, y); if (performance.now() - t0 > 1.2) { cola.i++; return; } } q[5] = y; }
      let n = 0; for (const [cx, cz, c, i, j, y] of cola.L) { if (!(y > -900)) continue; const r = az(i + 3, j), h = 9 + r * 7; m.setMatrixAt(n, M.makeScale(A[2] * (.85 + c * .45), h, 1).setPosition(cx, y - .8, cz)); m.setColorAt(n++, co.setScalar(.8 + az(j, i) * .35)); }
      m.count = n; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(0, n * 3); m.instanceColor.needsUpdate = true; cola = null;
    },
  };
}
