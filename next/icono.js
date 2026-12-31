// Los dibujos del botín, a cuadritos: los mismos al coger algo, en la mochila y en la pestaña Botín del teléfono. Pintados aquí, sin archivos.
const C = { k: '#17130f', m: '#8a5a30', M: '#c08a52', l: '#e8c48c', g: '#8d8a84', G: '#c9c5bb', w: '#f4efe4', r: '#c2452d', R: '#7a2417', o: '#d8792e', O: '#f0b25a', s: '#6d7780', S: '#aab4bb', y: '#e8b52a', Y: '#ffe28a', p: '#e58ab4', P: '#ffd0e4', v: '#4f8a3c', V: '#8cc46a', b: '#3d5a73', c: '#7a4a2a', h: '#a96a3e' };
const D = {
  madera: '............|.......kkk..|.....kkmMlk.|...kkmmMlMk.|..kmmmmMMlk.|.kMMkmmmmkk.|kMllMkmmkMMk|kMlMlkkkMllk|kMllMkmkMlMk|.kMMkmmkMllk|..kkkkkkkMMk|.........kk.',
  piedra: '............|............|....kkkk....|...kGGGgk...|..kGwGGggk..|.kGwGGGgggk.|.kGGGGggggk.|kGGgGgkkkkkk|kGgggkGGwGgk|kgggkGGGGggk|.kkkkkgggkk.|.....kkkkk..',
  hierro: '............|............|.....kkkk...|....kooSsk..|...koOoosk..|..kSoooossk.|..kssOossok.|.kSssosoook.|.kosssooOsk.|.kooosssssk.|..kkkkkkkk..|............',
  cuero: '............|...kkkkkk...|..kchhhhck..|..khhhhhhk..|.kkkkkkkkkk.|kchhkhhkhhck|khhhkhhkhhhk|khhhkyykhhhk|khhhkhhkhhhk|kchhkhhkhhck|.kkkkkkkkkk.|............',
  gasolina: '............|...kkkk.....|..k....k.kk.|..k.kkkkkrk.|.kkkrrrrrrk.|.krrrrrrrRk.|.krRrrrrRRk.|.krrRrrRrRk.|.krrrRRrrRk.|.krrRrrRrRk.|.kRRRRRRRRk.|..kkkkkkkk..',
  cuarzo: '............|......k.....|.....kPk....|.....kPk.k..|..k.kPpkkPk.|.kPkkPpkkPk.|.kPkkPpkPpk.|.kPpkPpkPpk.|.kPpkPpkPpk.|..kpkPpkpk..|..kkkkkkkk..|............',
  canon: '............|............|.........kk.|........kSSk|.......kSsk.|......kSsk..|.....kSsk...|....kSsk....|.kkkSsk.....|kyySsk......|kyyyk.......|.kkk........',
  mecanismo: '............|....kkkk....|.kk.kSSk.kk.|kSskSSSSksSk|.ksSSkkSSsk.|.kSSk..kSSk.|.kSSk..kSSk.|.ksSSkkSSsk.|kSskSSSSksSk|.kk.kSSk.kk.|....kkkk....|............',
  culata: '............|............|kk..........|kmkkkkk.....|kMmmmmmkkkk.|kMMMMMmmmSk.|kMMMMMMmkkk.|kMMMkkkmk...|kMMk...kk...|kMk.........|kk..........|............',
  euros: '............|...kkkkkk...|..kyYYYYyk..|.kyYyyyyYyk.|.kYykkkkyYk.|.kYkkyyyyYk.|.kYykkkyyYk.|.kYkkyyyyYk.|.kYykkkkyYk.|.kyyyyyyyyk.|..kkyyyykk..|....kkkk....',
  zurron: '............|....kkkk....|...k....k...|..kkkkkkkk..|.kMMMMMMMMk.|.kMkkkkkkMk.|.kMMMyyMMMk.|.kmMMyyMMmk.|.kmMMMMMMmk.|.kmmMMMMmmk.|..kmmmmmmk..|...kkkkkk...',
  herradura: '............|..kkk..kkk..|..kSk..kSk..|.kSsk..ksSk.|.kSk....kSk.|.kSk....kSk.|.kSk....kSk.|.kSsk..ksSk.|..kSskksSk..|..kkSSSSkk..|....kkkk....|............',
  medalla: '............|..krrkkwwk..|...krrwwk...|...krrwwk...|....krwk....|....kkkk....|...kYYYyk...|..kYyYyyyk..|..kYYYYYyk..|..kYyYyyyk..|...kyyyyk...|....kkkk....',
  peto: '............|..kkk..kkk..|..khhkkhhk..|..khhhhhhk..|..khcyycck..|..khhhhhck..|..khcyycck..|..khhhhhck..|..khcyycck..|..khhhhcck..|...kkkkkk...|............',
  cinto: '............|............|............|kkkkkkkkkkkk|khhhkyyykhhk|khchkykykchk|khhhkyyykhhk|kkkkkkkkkkkk|..kmmk.kSk..|..kMmk.kSk..|..kkkk.kkk..|............',
  polvora: '............|.....kkk.oO.|....koook.Y.|...kkkkkkk..|..kmMMMMMmk.|..kSSSSSSSk.|..kmMMMMMmk.|..kmMMMMMmk.|..kSSSSSSSk.|..kmMMMMMmk.|...kkkkkkk..|............',
  chapa: '............|.kkkkkkkkkk.|kSSSSSSSSSsk|kSkSSSSSSksk|kSSSSSSSSssk|kSSSwwSSsssk|kSSwwSSssssk|kSSSSSSssssk|kSkSSSsssksk|kssssssssssk|.kkkkkkkkkk.|............',
  rueda: '............|....kkkk....|..kkrrrrkk..|..krrwwrrk..|.krwwwwwwrk.|.krwwrrwwrk.|.krwwrrwwrk.|.krwwwwwwrk.|..krrwwrrk..|..kkrrrrkk..|....kkkk....|............',
  pistola: '............|............|.kkkkkkkkkk.|kSSSSSSSSSSk|kssssssssssk|kkkkkkkkkkk.|.kmmkk.k....|.kmmkkkk....|.kmmk.......|kmmmk.......|kkkkk.......|............',
  largo: '............|............|...........k|.........kSk|.......kkSk.|.....kkSsk..|...kkSSkk...|.kkmMSskk...|kmMMmkkk....|kMMmk.......|kmkk........|kk..........',
  carta: '............|.kkkkkkkkkk.|.kwwwwwwwwk.|.kwrrwwbwwk.|.kwwwrwbbwk.|.kwvwwrwwwk.|.kwvvwwrwwk.|.kwwwwwrkwk.|.kwwwkkrwkk.|.kwwwwwwwwk.|.kkkkkkkkkk.|............',
  balas: '............|............|..kk.kk.kk..|.kOokOokOok.|.kOokOokOok.|.kyykyykyyk.|.kYykYykYyk.|.kYykYykYyk.|.kYykYykYyk.|.kyykyykyyk.|..kk.kk.kk..|............',
  porra: '............|.........kk.|........kbbk|.......kbbk.|......kbbk..|.....kbbk...|....kbbkkk..|...kbbkbbk..|..kbbk.kk...|.ksbk.......|.kkk........|............',
  taser: '............|............|.kkkkkkkkk..|kyyyyyyyybk.|kYYyyyyyybbk|kkkkkkyyykk.|.kbbk.kyk...|.kbbkkkk....|.kbbk.......|.kbbk.......|..kkk.......|............',
  radio: '............|............|kkkkkkkkkkkk|kssssssssssk|kskkkkkkkksk|kskVVvVvvksk|kskkkkkkkksk|ksSksSSskSsk|ksSksSSskSsk|kssssssssssk|kkkkkkkkkkkk|............',
  carburador: '............|....kkkk....|....kSSk....|...kkSSkk...|..kSSSSSSk..|kkkSwSSsSkkk|kGkSSSSsSkGk|kkkSSssSSkkk|..kssssssk..|...kkoOkk...|....kook....|.....kk.....',
  herramienta: '............|............|....kkkk....|...kk..kk...|.kkkkkkkkkk.|krrrrrrrrrrk|krrrkYYkrrrk|kkkkkyykkkkk|kRrrrkkrrrRk|kRRRRRRRRRRk|kkkkkkkkkkkk|............',
  reductora: '............|...k.kk.k...|..kSkSSkSk..|.kSSSSSSSSk.|..kSskkssk..|.kSSk..kSsk.|.kSSk..kSsk.|..kSskkssk..|.kSSssssssk.|..kskssksk..|...k.kk.k...|............',
  emisora: '........k...|........k...|........k...|...kkkkkkk..|...kbbbbbk..|...kbVVvbk..|...kbvvvbk..|...kbbbbbk..|...kbkbkbk..|...kbbbbbk..|...kbkbkbk..|...kkkkkkk..',
  turbo: '............|.......kkkk.|....kkkkSSsk|..kkSSSkSssk|.kSSssskkkkk|.kSskkssSk..|kSskOokssk..|kSskookssk..|kSsskkssSk..|.kSssssSk...|..kkSSkk....|....kk......',
  llanta: '....kkkk....|..kkYYYYkk..|.kYyykkyyYk.|.kykykkykyk.|kYykkyykkyYk|kYkkyYYykkYk|kYkkyYYykkYk|kYykkyykkyYk|.kykykkykyk.|.kYyykkyyYk.|..kkYYYYkk..|....kkkk....',
};
const ARMA = { pistola: 'pistola', revolver: 'pistola', escopeta: 'largo', subfusil: 'pistola', fusil: 'largo', precision: 'largo' }, hechos = new Map();
export const NOMBRE = { madera: 'Madera', piedra: 'Piedra', hierro: 'Hierro', cuero: 'Cuero', gasolina: 'Gasolina', cuarzo: 'Cuarzo rosa', canon: 'Cañón', mecanismo: 'Mecanismo', culata: 'Culata', euros: 'Euros', balas: 'Balas', porra: 'Porra', taser: 'Táser', radio: 'Autorradio', carburador: 'Carburador', herramienta: 'Caja de herramientas', reductora: 'Reductora', emisora: 'Emisora', turbo: 'Turbo', llanta: 'Llanta forjada' };
/** Qué dibujo le toca a algo del botín. */
export const cual = (k) => D[k] ? k : ARMA[k] ?? (/^([a-z]+)[0-4]$/.exec(k)?.[1] && D[/^([a-z]+)[0-4]$/.exec(k)[1]] ? /^([a-z]+)[0-4]$/.exec(k)[1] : 'carta');
export const DIBUJOS = D, COLORES = C;
/** La imagen, como dirección para un <img> o un fondo. */
export function url(k) {
  k = cual(k); let u = hechos.get(k); if (u) return u; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 12; D[k].split('|').forEach((f, j) => { for (let i = 0; i < 12; i++) if (f[i] !== '.') { x.fillStyle = C[f[i]]; x.fillRect(i, j, 1, 1); } }); u = c.toDataURL(); hechos.set(k, u); return u;
}
/** Todos los dibujos en una sola imagen de 8×8 casillas de 16 píxeles, con el borde claro para que se vean en el suelo. La última es el aro. */
export function atlas() {
  const c = document.createElement('canvas'), x = c.getContext('2d'), casilla = {}; c.width = c.height = 128;
  Object.keys(D).forEach((k, i) => { casilla[k] = i; const X = i % 8 * 16 + 2, Y = (i >> 3) * 16 + 2, F = D[k].split('|'); for (const borde of [true, false]) F.forEach((f, j) => { for (let q = 0; q < 12; q++) if (f[q] !== '.') { x.fillStyle = borde ? '#fff6dc' : C[f[q]]; if (borde) { x.fillRect(X + q - 1, Y + j, 3, 1); x.fillRect(X + q, Y + j - 1, 1, 3); } else x.fillRect(X + q, Y + j, 1, 1); } }); });
  x.fillStyle = '#fff'; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const r = Math.hypot(i - 7.5, j - 7.5); if (r < 7.9 && r > 6.1) x.fillRect(112 + i, 112 + j, 1, 1); } return { lienzo: c, casilla };
}
export function img(k, lado = 28) { const i = document.createElement('img'); i.src = url(k); i.alt = NOMBRE[k] ?? ''; i.width = i.height = lado; i.style.cssText = `width:${lado}px;height:${lado}px;image-rendering:pixelated;flex:none`; return i; }

/** Lo que vas cogiendo, a la derecha: su dibujo salta, la cuenta sube si es lo mismo y se va solo. */
function creaRecogido() {
  const B = document.createElement('div'), st = document.createElement('style'), F = new Map(); B.id = 'nxCoge'; B.setAttribute('role', 'status');
  st.textContent = '#nxCoge{position:fixed;right:max(16px,env(safe-area-inset-right));top:max(92px,24%);z-index:5;pointer-events:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px;font:700 19px/1 "Barlow Condensed","Arial Narrow",sans-serif;color:#fff;text-shadow:0 1px 2px #000,0 0 4px #000}#nxCoge div{display:flex;align-items:center;gap:8px;transition:opacity .3s,transform .3s}#nxCoge div.va{opacity:0;transform:translateX(16px)}#nxCoge img{filter:drop-shadow(0 2px 1px #0009)}#nxCoge img.s{animation:nxSalta .28s ease-out}@keyframes nxSalta{0%{transform:scale(.6)}55%{transform:scale(1.25)}100%{transform:none}}body.touch #nxCoge{right:calc(max(14px,env(safe-area-inset-right)) + 128px);top:max(12px,env(safe-area-inset-top))}@media (prefers-reduced-motion:reduce){#nxCoge img.s{animation:none}#nxCoge div{transition:none}}'; document.head.append(st); document.body.append(B);
  const quita = (k) => { const q = F.get(k); if (!q) return; F.delete(k); q.f.classList.add('va'); setTimeout(() => q.f.remove(), 320); };
  /** k: qué es; n: cuántos (se suman); texto: si no lleva número; color: el de su rareza. */
  return function muestra(k, n = 1, texto = '', color = '') {
    const id = k + texto; let q = F.get(id); if (!q) { if (F.size > 3) quita(F.keys().next().value); const f = document.createElement('div'), t = document.createElement('span'), i = img(k, 32); if (color) t.style.color = color; f.append(t, i); B.append(f); q = { f, t, i, n: 0 }; F.set(id, q); }
    q.n += n; q.t.textContent = texto || (k === 'euros' ? `+${q.n} €` : `+${q.n}`); q.i.classList.remove('s'); void q.i.offsetWidth; q.i.classList.add('s'); clearTimeout(q.x); q.x = setTimeout(() => quita(id), 2600);
  };
}
let caja = null;
/** Enseña lo que acabas de coger (ver `muestra`). */
export const recogido = (...a) => { (caja ??= creaRecogido())(...a); };
