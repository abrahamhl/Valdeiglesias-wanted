// Valdeiglesias Wanted para Windows: el juego entero en una ventana propia, sin navegador. Los archivos salen de la carpeta «juego»;
// solo hace falta internet para la cuenta, los amigos y las radios.
const { app, BrowserWindow, Menu, ipcMain, powerSaveBlocker, protocol, session, shell } = require('electron');
const { createReadStream, readFileSync, statSync, writeFileSync } = require('node:fs');
const { extname, join, resolve, sep } = require('node:path');
const { Readable } = require('node:stream');
const CASA = 'juego://valdeiglesias/', RAIZ = join(__dirname, 'juego'), AJUSTES = () => join(app.getPath('userData'), 'ventana.json');

// en un portátil con dos gráficas, siempre la buena; y sitio de sobra para guardar los sombreadores ya compilados, que es lo que más tarda la primera vez
for (const [k, v] of [['force_high_performance_gpu'], ['ignore-gpu-blocklist'], ['gpu-program-cache-size-kb', '262144'], ['gpu-disk-cache-size-kb', '524288'], ['autoplay-policy', 'no-user-gesture-required']]) app.commandLine.appendSwitch(k, v);
if (process.platform === 'win32') app.commandLine.appendSwitch('use-angle', 'd3d11');
protocol.registerSchemesAsPrivileged([{ scheme: 'juego', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true, codeCache: true } }]);
app.setName('Valdeiglesias Wanted'); app.setAppUserModelId('es.valdeiglesias.wanted');

/** Archivo del juego que corresponde a una dirección, o null si se sale de su carpeta. */
function archivo(url) { let r; try { r = decodeURIComponent(new URL(url).pathname); } catch { return null; } const f = resolve(RAIZ, '.' + (r === '/' ? '/index.html' : r)); return f.startsWith(RAIZ + sep) && !r.includes('\0') ? f : null; }
const TIPO = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', mp3: 'audio/mpeg', m4a: 'audio/mp4', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', glb: 'model/gltf-binary', wasm: 'application/wasm', txt: 'text/plain; charset=utf-8', md: 'text/plain; charset=utf-8' };
/** Sirve un archivo, entero o a trozos: sin los trozos, la música no se puede adelantar ni repetir. */
function sirve(q) {
  const f = archivo(q.url); let n; try { const s = f && statSync(f); if (!s?.isFile()) throw 0; n = s.size; } catch { return new Response('', { status: 404 }); }
  const h = { 'Content-Type': TIPO[extname(f).slice(1).toLowerCase()] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' }, m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.get('range') ?? '');
  if (!m || (!m[1] && !m[2])) return new Response(n ? Readable.toWeb(createReadStream(f)) : '', { headers: { ...h, 'Content-Length': String(n) } });
  const a = m[1] ? +m[1] : Math.max(0, n - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1; if (a > b) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(Readable.toWeb(createReadStream(f, { start: a, end: b })), { status: 206, headers: { ...h, 'Content-Range': `bytes ${a}-${b}/${n}`, 'Content-Length': String(b - a + 1) } });
}
const lee = () => { try { return JSON.parse(readFileSync(AJUSTES(), 'utf8')); } catch { return {}; } };
let win = null;
function crea() {
  const a = lee();
  win = new BrowserWindow({ width: 1600, height: 900, minWidth: 960, minHeight: 540, fullscreen: a.completa !== false, backgroundColor: '#07080b', show: false, title: 'Valdeiglesias Wanted', autoHideMenuBar: true, icon: join(__dirname, 'icono.png'),
    webPreferences: { preload: join(__dirname, 'puente.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: true } });
  win.once('ready-to-show', () => win.show()); win.on('page-title-updated', (e) => e.preventDefault());
  const apunta = (completa) => () => { try { writeFileSync(AJUSTES(), JSON.stringify({ completa })); } catch { /* sin permiso: la próxima vez saldrá como de fábrica */ } };
  win.on('enter-full-screen', apunta(true)); win.on('leave-full-screen', apunta(false));
  const w = win.webContents;
  w.on('before-input-event', (e, t) => { if (t.type === 'keyDown' && (t.key === 'F11' || (t.key === 'Enter' && t.alt))) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); } });
  const fuera = (u) => { if (/^https:\/\//.test(u)) shell.openExternal(u); }; // los enlaces, en el navegador de siempre
  w.setWindowOpenHandler(({ url }) => { fuera(url); return { action: 'deny' }; }); w.on('will-navigate', (e, u) => { if (!u.startsWith(CASA)) { e.preventDefault(); fuera(u); } });
  w.on('will-prevent-unload', (e) => e.preventDefault()); // cerrar la ventana cierra
  let caidas = 0; w.on('render-process-gone', (_e, d) => { if (d.reason !== 'clean-exit' && ++caidas < 4) w.reload(); });
  win.loadURL(CASA + 'index.html' + (process.env.VW_BUSCA || ''));
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null); powerSaveBlocker.start('prevent-display-sleep');
    protocol.handle('juego', sirve);
    // micrófono solo para el juego y solo para hablar con los amigos; cámara, avisos y lo demás, nunca
    const vale = (p, url, d) => String(url).startsWith(CASA) && (['pointerLock', 'fullscreen', 'clipboard-sanitized-write'].includes(p) || (p === 'media' && !(d?.mediaTypes ?? [d?.mediaType]).includes('video')));
    session.defaultSession.setPermissionRequestHandler((w, p, si, d) => si(vale(p, d.requestingUrl ?? w.getURL(), d))); session.defaultSession.setPermissionCheckHandler((_w, p, origen, d) => vale(p, d.requestingUrl ?? origen + '/', d));
    const mia = (e) => e.senderFrame?.url.startsWith(CASA); ipcMain.on('sal', (e) => mia(e) && app.quit()); ipcMain.on('pantalla', (e) => mia(e) && win.setFullScreen(!win.isFullScreen()));
    crea();
  });
  app.on('window-all-closed', () => app.quit());
}
