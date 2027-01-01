// Monta la aplicación de Windows: el juego dentro de Electron, lista para descomprimir y jugar.
//   node scripts/app-pc.mjs [--sin-zip] [--tienda]     sale en escritorio/salida/ (no se sube al repositorio)
// Electron se baja de su página oficial la primera vez y se comprueba contra su suma publicada. VW_ELECTRON=ruta.zip usa uno ya bajado.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { FuseV1Options, FuseVersion, flipFuses } from '@electron/fuses';
import { Data, NtExecutable, NtExecutableResource, Resource } from 'resedit';
import sharp from 'sharp';

const TIENDA = process.argv.includes('--tienda'), ELECTRON = '45.8.2', VERSION = '0.22.0', NOMBRE = 'Valdeiglesias Wanted';
const raiz = resolve(import.meta.dirname, '..'), esc = resolve(raiz, 'escritorio'), sal = resolve(esc, 'salida'), dir = resolve(sal, NOMBRE), web = 'https://github.com/electron/electron/releases/download/v' + ELECTRON + '/', nom = `electron-v${ELECTRON}-win32-x64.zip`;
mkdirSync(sal, { recursive: true }); const zip = process.env.VW_ELECTRON || resolve(sal, nom), baja = (u, f) => execFileSync('curl', ['-fsSL', '--retry', '4', '-o', f, u], { stdio: 'inherit' });
if (!existsSync(zip)) baja(web + nom, zip);
baja(web + 'SHASUMS256.txt', resolve(sal, 'sumas.txt')); const suma = createHash('sha256').update(readFileSync(zip)).digest('hex'), buena = readFileSync(resolve(sal, 'sumas.txt'), 'utf8').split('\n').find((l) => l.endsWith('*' + nom))?.slice(0, 64);
if (suma !== buena) throw new Error('El Electron bajado no coincide con su suma oficial');
execFileSync(process.execPath, [resolve(raiz, 'scripts/next-navegador.mjs'), '--paquete', ...(TIENDA ? ['--tienda'] : [])], { stdio: 'inherit' });
execFileSync(process.execPath, [resolve(raiz, 'scripts/paquete-arranca.mjs'), resolve(raiz, 'web-next')], { stdio: 'inherit' }); // si no arranca, no hay paquete
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir); execFileSync('unzip', ['-q', zip, '-d', dir]);
const app = resolve(dir, 'resources/app'), exe = resolve(dir, NOMBRE + '.exe'); mkdirSync(app); rmSync(resolve(dir, 'resources/default_app.asar'), { force: true }); renameSync(resolve(dir, 'electron.exe'), exe);
for (const f of ['principal.cjs', 'puente.cjs']) cpSync(resolve(esc, f), resolve(app, f)); cpSync(resolve(esc, 'LEEME.txt'), resolve(dir, 'LEEME.txt')); cpSync(resolve(raiz, 'icons/icon-512.png'), resolve(app, 'icono.png')); cpSync(resolve(raiz, 'web-next'), resolve(app, 'juego'), { recursive: true });
rmSync(resolve(app, 'juego/sw.js'), { force: true }); // no hace falta: todo está ya en el disco
writeFileSync(resolve(app, 'package.json'), JSON.stringify({ name: 'valdeiglesias-wanted', productName: NOMBRE, version: VERSION, main: 'principal.cjs' }));

// icono y ficha del .exe
const tam = [16, 24, 32, 48, 64, 128, 256], png = await Promise.all(tam.map((t) => sharp(resolve(raiz, 'icons/icon-512.png')).resize(t, t).png().toBuffer()));
const pe = NtExecutable.from(readFileSync(exe), { ignoreCert: true }), res = NtExecutableResource.from(pe), grupo = Resource.IconGroupEntry.fromEntries(res.entries)[0];
Resource.IconGroupEntry.replaceIconsForResource(res.entries, grupo.id, grupo.lang, png.map((b, i) => Data.RawIconItem.from(b, tam[i], tam[i], 32)));
const v = Resource.VersionInfo.fromEntries(res.entries)[0], n = VERSION.split('.').map(Number); v.setFileVersion(...n, 0); v.setProductVersion(...n, 0);
v.setStringValues(v.getAllLanguagesForStringValues()[0], { ProductName: NOMBRE, FileDescription: NOMBRE, CompanyName: NOMBRE, OriginalFilename: NOMBRE + '.exe', InternalName: NOMBRE, LegalCopyright: 'Créditos en juego/CREDITOS.md' }); v.outputToResourceEntries(res.entries); res.outputResource(pe); writeFileSync(exe, Buffer.from(pe.generate()));
// el .exe solo sirve para abrir el juego: ni como Node ni con opciones de depuración
await flipFuses(exe, { version: FuseVersion.V1, [FuseV1Options.RunAsNode]: false, [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false, [FuseV1Options.EnableNodeCliInspectArguments]: false });
if (!process.argv.includes('--sin-zip')) { const z = resolve(sal, `Valdeiglesias-Wanted-PC-${VERSION}${TIENDA ? '-tienda' : ''}.zip`); rmSync(z, { force: true }); execFileSync('zip', ['-q', '-r', '-6', z, NOMBRE], { cwd: sal }); console.log(`${z} · ${(statSync(z).size / 1e6).toFixed(0)} MB`); } else console.log(dir);
