// Reglas del online (nube/database.rules.json). Necesita el emulador: npm run test:rules
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, it } from 'vitest';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { get, ref, remove, serverTimestamp, set, update } from 'firebase/database';

const mail = (u: string) => u + '@jugadores.valdeiglesias-wanted.firebaseapp.com';
const ficha = (n: string) => ({ n, l: '#fff|#000|#111', p: '1,2,0', v: '', t: serverTimestamp() });
const espera = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

describe.skipIf(!process.env.FIREBASE_DATABASE_EMULATOR_HOST)('reglas del online', () => {
  let env: RulesTestEnvironment;
  beforeAll(async () => {
    env = await initializeTestEnvironment({ projectId: 'demo-valdeiglesias-wanted', database: { rules: readFileSync('nube/database.rules.json', 'utf8') } });
    await env.clearDatabase(); // si el emulador sigue encendido de otra vez, quedan datos
    await env.withSecurityRulesDisabled(async (c) => { await set(ref(c.database(), 'online/pueblo/j/viejo'), { n: 'viejo', l: '', p: '0,0,0', v: '', t: 1 }); });
  });
  afterAll(async () => { await env?.cleanup(); });
  const db = (uid: string, u = uid) => env.authenticatedContext(uid, { email: mail(u) }).database();

  it('cada uno escribe su ficha con el nombre de su cuenta', async () => {
    await assertSucceeds(set(ref(db('ana'), 'online/pueblo/j/ana'), ficha('ana')));
    await assertFails(set(ref(db('ana'), 'online/pueblo/j/ana'), ficha('pepe'))); // no puede hacerse pasar por otro
    await assertFails(set(ref(db('ana'), 'online/pueblo/j/luis'), ficha('ana'))); // ni escribir la de otro
  });
  it('solo con el formato y tamaño de siempre', async () => {
    await espera(200);
    await assertFails(set(ref(db('ana'), 'online/pueblo/j/ana'), { ...ficha('ana'), x: 1 }));
    await assertFails(set(ref(db('ana'), 'online/pueblo/j/ana'), { ...ficha('ana'), p: 'x'.repeat(61) }));
    await assertFails(set(ref(db('ana'), 'online/pueblo/j/ana'), { ...ficha('ana'), t: 5 }));
    await assertFails(set(ref(db('ana'), 'otra/cosa'), 1));
  });
  it('no deja escribir más de unas 6 veces por segundo', async () => {
    await espera(200);
    await assertSucceeds(update(ref(db('ana'), 'online/pueblo/j/ana'), { p: '2,2,0', t: serverTimestamp() }));
    await assertFails(update(ref(db('ana'), 'online/pueblo/j/ana'), { p: '3,2,0', t: serverTimestamp() }));
  });
  it('leer solo con cuenta, y borrar fichas viejas de otros', async () => {
    await assertFails(get(ref(env.unauthenticatedContext().database(), 'online/pueblo/j')));
    await assertSucceeds(get(ref(db('luis'), 'online/pueblo/j')));
    await assertFails(remove(ref(db('luis'), 'online/pueblo/j/ana')));
    await assertSucceeds(remove(ref(db('luis'), 'online/pueblo/j/viejo')));
  });

  const mia = (n: string, x = {}) => ({ n, c: 'pleya|#13409f', e: '', m: '', t: serverTimestamp(), ...x }), S = 'online/salas/ABC234';
  it('una sala solo la ve quien está dentro', async () => {
    await assertFails(get(ref(db('ana'), S)));
    await assertSucceeds(set(ref(db('ana'), S + '/j/ana'), mia('ana')));
    await assertSucceeds(get(ref(db('ana'), S)));
    await assertFails(get(ref(db('luis'), S))); await assertFails(get(ref(db('luis'), 'online/salas')));
    await assertFails(set(ref(db('luis'), 'online/salas/abc/j/luis'), mia('luis'))); // código mal formado
  });
  it('cada uno escribe su ficha, con su nombre y sin pasarse de tamaño', async () => {
    await assertFails(set(ref(db('luis'), S + '/j/luis'), mia('ana')));
    await assertFails(set(ref(db('luis'), S + '/j/ana'), mia('luis')));
    await assertFails(set(ref(db('luis'), S + '/j/luis'), mia('luis', { m: 'x'.repeat(101) })));
    await assertFails(set(ref(db('luis'), S + '/j/luis'), mia('luis', { otro: 1 })));
    await assertSucceeds(set(ref(db('luis'), S + '/j/luis'), mia('luis')));
    await assertFails(remove(ref(db('luis'), S + '/j/ana'))); // no se puede echar a nadie
  });
  it('el plan lo propone quien está en la sala, a su nombre y con una hora razonable', async () => {
    const plan = (de: string, x = {}) => ({ de, k: 'carrera', q: 'casco', h: Date.now() + 20000, t: serverTimestamp(), ...x });
    await assertFails(set(ref(db('eva'), S + '/plan'), plan('eva')));
    await assertFails(set(ref(db('ana'), S + '/plan'), plan('luis')));
    await assertFails(set(ref(db('ana'), S + '/plan'), plan('ana', { h: Date.now() + 9e6 })));
    await assertFails(set(ref(db('ana'), S + '/plan'), plan('ana', { k: 'otra' })));
    await assertSucceeds(set(ref(db('ana'), S + '/plan'), plan('ana')));
    await assertFails(set(ref(db('luis'), S + '/plan'), plan('luis'))); // ni dos planes a la vez
  });

  it('en la sala: juegos de grupo permitidos, inventados no', async () => {
    const sala = 'online/salas/ABCDEF', yo = (n: string) => ({ n, c: '', e: '', m: '', t: serverTimestamp() });
    await assertSucceeds(set(ref(db('ana'), `${sala}/j/ana`), yo('ana')));
    await assertSucceeds(set(ref(db('luis'), `${sala}/j/luis`), yo('luis')));
    await assertSucceeds(set(ref(db('ana'), `${sala}/plan`), { de: 'ana', k: 'airsoft', q: 'airsoft', h: Date.now() + 12000, t: serverTimestamp() }));
    await espera(1700);
    await assertFails(set(ref(db('ana'), `${sala}/plan`), { de: 'ana', k: 'atraco', q: 'x', h: Date.now(), t: serverTimestamp() }));
    await espera(200);
    await assertSucceeds(update(ref(db('luis'), `${sala}/j/luis`), { e: `p|${Date.now()}|1200|101`, t: serverTimestamp() }));
    await espera(200); // batalla: bots, gesto y sucesos, con tope de tamaño
    await assertSucceeds(update(ref(db('luis'), `${sala}/j/luis`), { e: 'p|' + 'x'.repeat(150), b: 'x'.repeat(300), g: 'b.12.-300.44', t: serverTimestamp() }));
    await espera(200); await assertFails(update(ref(db('luis'), `${sala}/j/luis`), { b: 'x'.repeat(301), t: serverTimestamp() }));
    await assertFails(update(ref(db('luis'), `${sala}/j/luis`), { e: 'x'.repeat(161), t: serverTimestamp() }));
    await assertFails(update(ref(db('luis'), `${sala}/j/luis`), { g: 'x'.repeat(25), t: serverTimestamp() }));
    await assertSucceeds(update(ref(db('luis'), `${sala}/j/luis`), { b: null, t: serverTimestamp() }));
    await assertSucceeds(set(ref(db('ana'), `${sala}/plan`), { de: 'ana', k: 'batalla', q: 'noche.5.4.zik0zj', h: Date.now() + 12000, t: serverTimestamp() }));
  });
  it('voz: cada uno deja sus señales, nadie las de otro, y solo la sala las lee', async () => {
    const v = 'online/salas/ABCDEF/voz', s = (x: string) => ({ s: x, t: serverTimestamp() });
    await assertSucceeds(set(ref(db('ana'), `${v}/ana/ana`), s('aa11')));
    await assertSucceeds(set(ref(db('ana'), `${v}/luis/ana`), s('oferta')));
    await assertFails(set(ref(db('luis'), `${v}/luis/ana`), s('falsa')));
    await assertFails(set(ref(db('eva'), `${v}/luis/eva`), s('colada'))); // no está en la sala
    await assertFails(get(ref(db('eva'), `${v}/luis`)));
    await assertFails(set(ref(db('ana'), `${v}/luis/ana`), s('x'.repeat(9001))));
    await assertSucceeds(remove(ref(db('luis'), `${v}/luis/ana`))); // quien la recibe la puede borrar
    await assertSucceeds(remove(ref(db('ana'), `${v}/ana/ana`)));
  });
  it('la misma cuenta en el móvil y el ordenador: una ficha por aparato, y solo suyas', async () => {
    await assertSucceeds(set(ref(db('ana'), 'online/pueblo/j/ana_m'), ficha('ana')));
    await assertSucceeds(set(ref(db('ana'), 'online/pueblo/j/ana_o'), ficha('ana')));
    await assertFails(set(ref(db('luis'), 'online/pueblo/j/ana_m'), ficha('luis')));
    await assertFails(set(ref(db('ana'), 'online/pueblo/j/ana_x'), ficha('ana')));
    const S2 = 'online/salas/HJKLMN', yo = { n: 'ana', c: '', e: '', m: '', t: serverTimestamp() };
    await assertSucceeds(set(ref(db('ana'), S2 + '/j/ana_m'), yo));
    await assertSucceeds(set(ref(db('ana'), S2 + '/j/ana_o'), yo));
    await assertSucceeds(get(ref(db('ana'), S2)));
    await assertFails(get(ref(db('luis'), S2)));
    await assertSucceeds(set(ref(db('ana'), S2 + '/plan'), { de: 'ana_o', k: 'airsoft', q: 'x', h: Date.now() + 12000, t: serverTimestamp() }));
    await assertSucceeds(set(ref(db('ana'), S2 + '/voz/luis/ana_m'), { s: 'x', t: serverTimestamp() }));
    await assertFails(set(ref(db('luis'), S2 + '/voz/ana_m/luis'), { s: 'x', t: serverTimestamp() }));
  });
  it('barrios: solo la sala, solo pueblos y obras que existen', async () => {
    const z = (de: string, x = {}) => ({ p: 'pelayos', o: '2st', de, t: serverTimestamp(), ...x }), R = S + '/z/corredera';
    await assertSucceeds(set(ref(db('ana'), S + '/j/ana'), mia('ana'))); await assertSucceeds(set(ref(db('ana'), R), z('ana')));
    await assertFails(set(ref(db('eva'), R), z('eva'))); // no está en la sala
    await espera(450); await assertFails(set(ref(db('ana'), R), z('luis'))); await assertFails(set(ref(db('ana'), R), z('ana', { p: 'toledo' }))); await assertFails(set(ref(db('ana'), R), z('ana', { o: '9' }))); await assertFails(set(ref(db('ana'), S + '/z/otro'), z('ana'))); await assertFails(remove(ref(db('ana'), R)));
    await assertSucceeds(set(ref(db('ana'), R), z('ana', { p: 'cadalso' })));
  });
  it('rincones: los de la sala los cuidan entre todos; nadie de fuera, ni valores raros', async () => {
    const l = (de: string, v = '2212220') => ({ v, de, t: serverTimestamp() }), R = S + '/l/r1';
    await espera(200); await assertSucceeds(set(ref(db('ana'), S + '/j/ana'), mia('ana'))); await assertSucceeds(set(ref(db('ana'), R), l('ana')));
    await assertFails(set(ref(db('eva'), R), l('eva'))); await espera(450); await assertFails(set(ref(db('ana'), R), l('luis'))); await assertFails(set(ref(db('ana'), R), l('ana', '9212220'))); await assertFails(set(ref(db('ana'), R), l('ana', '2212223'))); await assertFails(set(ref(db('ana'), S + '/l/r8'), l('ana'))); await assertFails(remove(ref(db('ana'), R)));
    await assertSucceeds(set(ref(db('ana'), R), l('ana', '3333332')));
  });
  it('fincas: cada uno enseña la suya, el sabotaje solo deja un aviso y va firmado', async () => {
    const f = { i: 'marques', d: '1.0|3,10,20,0', s: 2, t: serverTimestamp() }, r = { k: 'e', n: 0, t: serverTimestamp() };
    await espera(200); await assertSucceeds(set(ref(db('luis'), S + '/j/luis'), mia('luis')));
    await assertSucceeds(set(ref(db('ana'), S + '/f/ana'), f)); await assertFails(set(ref(db('luis'), S + '/f/ana'), f)); await assertFails(set(ref(db('eva'), S + '/f/eva'), f)); await assertFails(set(ref(db('luis'), S + '/f/luis'), { ...f, d: 'x'.repeat(6001) }));
    await assertSucceeds(set(ref(db('luis'), S + '/r/ana/luis'), r)); await assertFails(set(ref(db('luis'), S + '/r/luis/ana'), r)); await assertFails(set(ref(db('eva'), S + '/r/ana/eva'), r)); await assertFails(set(ref(db('luis'), S + '/r/ana/luis'), r)); // demasiado seguido
    await assertSucceeds(set(ref(db('ana'), S + '/d/ana/luis'), { t: serverTimestamp() })); await assertFails(set(ref(db('luis'), S + '/d/ana/luis'), { t: serverTimestamp() }));
  });
  it('bases: cada uno publica las suyas; los golpes de otro van aparte, firmados y con pausa', async () => {
    const b = (x = {}) => ({ n: 'ana', d: '10,20,0|m0,0,0,0,0,9', s: '40,0,0,0,0', c: 'SMV', v: 3, x: 0, t: serverTimestamp(), ...x }), h = (x = {}) => ({ v: 3, d: '0:4', s: '10,0,0,0,0', i: '', o: 0, t: serverTimestamp(), ...x });
    await espera(200); await assertSucceeds(set(ref(db('ana'), S + '/b/ana'), b())); await assertFails(set(ref(db('ana'), S + '/b/ana'), b())); // demasiado seguido
    await assertFails(set(ref(db('luis'), S + '/b/ana'), b())); await assertFails(set(ref(db('luis'), S + '/b/luis'), b())); await assertFails(set(ref(db('eva'), S + '/b/eva'), b({ n: 'eva' }))); await assertFails(set(ref(db('luis'), S + '/b/luis'), b({ n: 'luis', d: 'x'.repeat(7001) }))); await assertSucceeds(set(ref(db('luis'), S + '/b/luis'), b({ n: 'luis' })));
    await assertSucceeds(set(ref(db('luis'), S + '/g/ana/luis'), h())); await assertFails(set(ref(db('luis'), S + '/g/ana/luis'), h())); await assertFails(set(ref(db('luis'), S + '/g/luis/ana'), h())); await assertFails(set(ref(db('eva'), S + '/g/ana/eva'), h())); await assertFails(set(ref(db('ana'), S + '/g/luis/ana'), h({ o: 5 })));
    await assertSucceeds(set(ref(db('ana'), S + '/g/luis/ana_m'), h({ i: 'SMV' })));
  });
});
