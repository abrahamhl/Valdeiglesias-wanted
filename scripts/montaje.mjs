// Monta el tráiler con los fotogramas de scripts/captura.mjs --video.   node scripts/montaje.mjs --de=captura --a=trailer.mp4
// Opciones: --fps=30  --ancho=1920 --alto=1080 (los mismos que en la captura). Hace falta ffmpeg.
// La música va a 120 pulsos por minuto: con escenas de medio en medio segundo, todos los cortes caen a compás.
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { REPO, servir } from './servidor.mjs';

const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d, W = +arg('ancho', 1920), H = +arg('alto', 1080), fps = +arg('fps', 30), de = resolve(REPO, arg('de', 'captura')), a = resolve(REPO, arg('a', 'captura/trailer.mp4')), FIN = 5;
const ORDEN = [['castillo', 'San Martín de Valdeiglesias'], ['corre_hud'], ['plaza', 'Un pueblo de verdad'], ['coche_tarde'], ['coche_hud'], ['pantano', 'Y todo lo que lo rodea'], ['avioneta'], ['caza', 'Por tierra y por aire'], ['mansion', 'Tu casa'], ['coche_noche'], ['mansion_noche', 'Tu noche']].filter(([id]) => existsSync(join(de, id)));
const HASTA = { coche_tarde: 2 }; // segundos que se aprovechan: después la cámara cruza una terraza
const tmp = mkdtempSync(join(tmpdir(), 'montaje-')), { base, server } = await servir(REPO), b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined }), p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: W / 1920 }); p.setDefaultTimeout(60_000);
const letras = `@font-face{font-family:A;src:url(${base}fuentes/anton.woff2)}@font-face{font-family:B;src:url(${base}fuentes/barlow-700.woff2)}@font-face{font-family:D;src:url(${base}fuentes/dmserif-italic.woff2)}*{margin:0;box-sizing:border-box}body{width:1920px;height:1080px;overflow:hidden;color:#fff6e4;position:relative}`;
let hoja = ''; await p.route(base + 'rotulo', (r) => r.fulfill({ contentType: 'text/html', body: hoja }));
const pinta = async (html, f, vacio) => { hoja = `<!doctype html><meta charset=utf-8><style>${letras}</style>${html}`; await p.goto(base + 'rotulo'); await p.evaluate(() => Promise.all([...document.fonts].map((x) => x.load()))); await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode()))); await p.screenshot({ path: f, omitBackground: vacio }); };
const rot = []; for (const [id, t] of ORDEN) if (t) { rot.push(id); await pinta(`<p style="position:absolute;left:110px;bottom:100px;font:italic 84px D;text-shadow:0 3px 22px #000b,0 1px 3px #000">${t}</p>`, join(tmp, id + '.png'), true); }
await pinta(`<img src="${base}assets/title-san-martin.png" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><div style="position:absolute;left:110px;top:350px;text-shadow:0 4px 30px #000c"><p style="font:150px/1.02 A;text-transform:uppercase">Valdeiglesias<br><span style="color:#ffd23f">Wanted</span></p></div><p style="position:absolute;left:110px;bottom:70px;font:26px B;opacity:.85">Escenas capturadas con el juego · Música: «Crossroads», Tanner Helland (CC BY)</p>`, join(tmp, 'fin.png'));
await b.close(); server.close();
const ent = [], fil = [], seg = ORDEN.map(([id]) => Math.min(HASTA[id] ?? 99, readdirSync(join(de, id)).filter((f) => f.endsWith('.jpg')).length / fps)); let n = 0; const total = seg.reduce((x, y) => x + y, 0) + FIN;
ORDEN.forEach(([id], i) => { const v = n++; ent.push('-framerate', fps, '-t', seg[i], '-i', join(de, id, '%04d.jpg')); let f = `[${v}:v]scale=${W}:${H},setsar=1,format=yuv444p`;
  if (rot.includes(id)) { const t = n++, d = seg[i]; ent.push('-loop', 1, '-framerate', fps, '-t', d, '-i', join(tmp, id + '.png')); f += `[f${i}];[${t}:v]format=rgba,fade=in:st=0.3:d=0.4:alpha=1,fade=out:st=${d - .5}:d=0.4:alpha=1[r${i}];[f${i}][r${i}]overlay=shortest=1:format=yuv444`; }
  fil.push(f + `${i ? '' : ',fade=in:st=0:d=0.8'},setpts=PTS-STARTPTS[s${i}]`); });
const c = n++, m = n++; ent.push('-loop', 1, '-framerate', fps, '-t', FIN, '-i', join(tmp, 'fin.png'), '-t', total, '-i', resolve(REPO, 'music/crossroads.mp3'));
fil.push(`[${c}:v]scale=${W}:${H},setsar=1,format=yuv444p,fade=in:st=0:d=0.35:color=white,fade=out:st=${FIN - 1}:d=1[fin]`, ORDEN.map((_, i) => `[s${i}]`).join('') + `[fin]concat=n=${ORDEN.length + 1}:v=1:a=0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]`, `[${m}:a]afade=in:d=0.15,afade=out:st=${total - 2.5}:d=2.5,loudnorm=I=-15:TP=-1.5,aresample=48000[a]`);
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...ent.map(String), '-filter_complex', fil.join(';'), '-map', '[v]', '-map', '[a]', '-r', String(fps), '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-t', String(total), a], { stdio: 'inherit' });
rmSync(tmp, { recursive: true }); console.log(`${a} · ${total.toFixed(1)} s · ${ORDEN.length} escenas`);
