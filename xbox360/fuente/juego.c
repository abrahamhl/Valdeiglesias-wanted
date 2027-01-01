// Valdeiglesias Wanted para Xbox 360. Todo el juego está aquí y no sabe en qué máquina corre: consola.c lo lleva a la Xbox y pc.c a un ordenador para probarlo.
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include "juego.h"
#include "fisica.h"

// ---------- leer el archivo ----------
static uint8_t *dp; static const uint8_t *dfin;
static uint32_t rd(void) { uint32_t v = (uint32_t)dp[0] << 24 | dp[1] << 16 | dp[2] << 8 | dp[3]; dp += 4; return v; }
static int grande(void) { const uint16_t u = 1; return *(const uint8_t *)&u == 0; }
static uint32_t *a32(uint32_t n) { uint32_t *p = (uint32_t *)dp; if (!grande()) for (uint32_t i = 0; i < n; i++) { uint8_t *q = dp + i * 4; p[i] = (uint32_t)q[0] << 24 | q[1] << 16 | q[2] << 8 | q[3]; } dp += n * 4; return p; }
static uint16_t *a16(uint32_t n) { uint16_t *p = (uint16_t *)dp; if (!grande()) for (uint32_t i = 0; i < n; i++) { uint8_t *q = dp + i * 2; p[i] = (uint16_t)(q[0] << 8 | q[1]); } dp += n * 2; return p; }
#define AF(n) ((float *)a32(n))
static uint8_t *base; static void linea(void) { uint32_t r = (uint32_t)(dp - base) & 15; if (r) dp += 16 - r; }

typedef struct { int malla, tex, alfa, lejos, tri; float c[4]; } Lote;
typedef struct { int ru, tx, malla, tri; } Pieza;
typedef struct { char n[16]; int motor, np; float acc, max, ancho, alto, largo, eje[4][4]; Pieza p[20]; } Modelo;
typedef struct { float hz; int n; int16_t *d; } Bucle;
typedef struct { int n; float f0, f1; Bucle b[4]; } Son;
typedef struct { float ax, az, bx, bz, w; int na, nb; } Calle;
typedef struct { Coche c; Motor e; int mod, conductor, calle, sent; float y, vy, cab, ala, giroR, hp, t, px, pz, gas; int vuela; } Auto;
typedef struct { float x, y, z, yaw, ph, t, v; int tipo, calle, sent, lado, estado; } Gente;
#define MAXT 400
#define NA 16
#define NG 26
static int ntex, nlot, nmod, ngen, ncal, nson, lado, lmur, tex[MAXT], tMapa, tLetra[4], tCol, tCielo, mCielo, mGente[8][9], triG; static Lote *L; static Modelo mod[8]; static Son son[8]; static Calle *cal;
static float CX, CZ, R, *alt; static uint8_t *mur; static uint8_t anc[224];
static Auto A[NA]; static Gente G[NG];
int j_dibujos, j_triangulos; float j_vibra;
#define VERSION 1

static uint32_t sem = 77777; static float azar(void) { sem = sem * 1664525u + 1013904223u; return (sem >> 8) / 16777216.f; }
static float fl(double v) { return (float)v; }
static float ajusta(float a) { while (a > M_PI) a -= 2 * (float)M_PI; while (a < -M_PI) a += 2 * (float)M_PI; return a; }

static float suelo(float x, float z) { float u = (x - CX + R) / 2, v = (z - CZ + R) / 2; u = fl(lim(u, 0, lado - 1.001)); v = fl(lim(v, 0, lado - 1.001)); int i = (int)u, j = (int)v; u -= i; v -= j; const float *p = alt + j * lado + i; return (p[0] * (1 - u) + p[1] * u) * (1 - v) + (p[lado] * (1 - u) + p[lado + 1] * u) * v; }
static int pared(float x, float z) { int i = (int)(x - CX + R), j = (int)(z - CZ + R); if (i < 6 || j < 6 || i >= lmur - 6 || j >= lmur - 6) return 1; return mur[j * lmur + i]; }

int juego_carga(uint8_t *dat, uint32_t largo) {
  base = dp = dat; dfin = dat + largo; if (largo < 64 || rd() != 0x56573336 || rd() != VERSION) { di("valde.dat no es de esta version"); return 0; }
  ntex = rd(); nlot = rd(); nmod = rd(); ngen = rd(); ncal = rd(); nson = rd(); lado = rd(); lmur = rd(); linea(); if (ntex > MAXT || nmod > 8 || ngen > 8 || nson > 8) { di("demasiadas cosas en valde.dat"); return 0; }
  { float *f = AF(4); CX = f[0]; CZ = f[1]; R = f[2]; }
  for (int i = 0; i < ntex; i++) { int w = rd(), h = rd(); rd(); linea(); uint32_t *p = a32(w * h); linea(); tex[i] = gpu_textura(w, h, p); }
  tMapa = gpu_textura(512, 512, a32(512 * 512));
  { uint32_t *p = a32(512 * 512), *q = malloc(512 * 512 * 4); static const uint32_t C[4] = { 0xffffff, 0xffc93c, 0xff5a4a, 0x62d6ff }; for (int k = 0; k < 4; k++) { for (int i = 0; i < 512 * 512; i++) q[i] = (p[i] & 0xff000000) | C[k]; tLetra[k] = gpu_textura(512, 512, q); } free(q); }
  memcpy(anc, dp, 224); dp += 224; linea();
  L = calloc(nlot, sizeof *L); for (int i = 0; i < nlot; i++) { Lote *q = L + i; q->tex = tex[rd()]; q->alfa = rd(); q->lejos = rd(); int nv = rd(), ni = rd(); linea(); memcpy(q->c, AF(4), 16); float *v = AF(nv * 8); uint16_t *ix = a16(ni); linea(); q->malla = gpu_malla(v, nv, ix, ni); q->tri = ni / 3; if (dp > dfin) { di("valde.dat esta cortado"); return 0; } }
  for (int i = 0; i < nmod; i++) { Modelo *m = mod + i; memcpy(m->n, dp, 16); dp += 16; m->motor = rd(); m->np = rd(); linea(); float *f = AF(21); linea(); m->acc = f[0]; m->max = f[1]; m->ancho = f[2]; m->alto = f[3]; m->largo = f[4]; memcpy(m->eje, f + 5, 64); for (int k = 0; k < m->np; k++) { Pieza *p = m->p + k; p->ru = rd(); p->tx = tex[rd()]; int nv = rd(), ni = rd(); linea(); float *v = AF(nv * 8); linea(); uint16_t *ix = a16(ni); linea(); p->malla = gpu_malla(v, nv, ix, ni); p->tri = ni / 3; } }
  for (int i = 0; i < ngen; i++) { int nv = rd(); linea(); triG = nv / 3; uint16_t *ix = malloc(nv * 2); for (int k = 0; k < nv; k++) ix[k] = k; for (int k = 0; k < 9; k++) { float *v = AF(nv * 8); linea(); mGente[i][k] = gpu_malla(v, nv, ix, nv); } free(ix); }
  alt = AF(lado * lado); linea(); mur = dp; dp += lmur * lmur; linea(); { float *f = AF(ncal * 7); linea(); cal = malloc(ncal * sizeof *cal); for (int i = 0; i < ncal; i++, f += 7) { Calle c = { f[0], f[1], f[2], f[3], f[4], (int)f[5], (int)f[6] }; cal[i] = c; } }
  for (int i = 0; i < nson; i++) { son[i].n = rd(); linea(); float *f = AF(2); linea(); son[i].f0 = f[0]; son[i].f1 = f[1]; for (int k = 0; k < son[i].n; k++) { Bucle *b = son[i].b + k; b->n = rd(); linea(); b->hz = *AF(1); linea(); b->d = (int16_t *)a16(b->n); linea(); } }
  if (dp > dfin) { di("valde.dat esta cortado"); return 0; }
  { uint32_t c[32 * 32]; static const uint32_t K[8] = { 0xffffffff, 0xb0101418, 0xffffc93c, 0xffe2483d, 0xff3ecf6e, 0xff4aa8ff, 0xff000000, 0x48ffc93c }; for (int i = 0; i < 1024; i++) c[i] = K[(i % 32) / 4]; tCol = gpu_textura(32, 32, c); }
  { uint32_t c[32 * 128]; for (int j = 0; j < 128; j++) for (int i = 0; i < 32; i++) { float t = fl(lim(j / 110.f, 0, 1)), a = powf(t, .55f); int r = (int)(206 + (74 - 206) * a), g = (int)(222 + (134 - 222) * a), b = (int)(232 + (206 - 232) * a); c[j * 32 + i] = 0xff000000u | r << 16 | g << 8 | b; } tCielo = gpu_textura(32, 128, c);
    float v[9 * 25 * 8]; uint16_t ix[8 * 24 * 6]; int n = 0, m = 0; for (int j = 0; j < 9; j++) for (int i = 0; i < 25; i++) { float e = -.25f + j / 8.f * 1.8f, a = i / 24.f * 2 * (float)M_PI, q[8] = { cosf(e) * sinf(a) * 100, sinf(e) * 100, cosf(e) * cosf(a) * 100, 1, 0, 0, .5f, fl(lim(.02 + mayor(0, e) / 1.6, .02, .97)) }; memcpy(v + n * 8, q, 32); n++; if (j && i) { uint16_t A0 = n - 1, B0 = n - 2, C0 = n - 26, D0 = n - 27; uint16_t k[6] = { A0, B0, C0, B0, D0, C0 }; memcpy(ix + m, k, 12); m += 6; } } mCielo = gpu_malla(v, n, ix, m); }
  return 1;
}

// ---------- partida ----------
static struct { float x, y, z, vy, yaw, ph, v, cy, cp, dist, tCam, aire; int en; } P; static int dinero, mejor[6], t_ini; static float reloj, ayuda = 14, tMsg, hora; static char msg[96]; static Mando ant; static int mapaGrande, pausa;
static float camx, camy, camz, cex, cey, cez, mVP[16], pl[6][4];
/* Encargos: recogida, puntos y tiempo. Los sitios son los del pueblo de verdad. */
typedef struct { const char *n, *que; int coche, pago, seg, np; float p[6][2]; } Encargo;
static const Encargo ENC[] = {
  { "El recado", "Lleva el sobre de la Plaza Real al castillo", -1, 300, 75, 2, { { 92, 62 }, { -222, 2 } } },
  { "Pan caliente", "Reparte el pan: iglesia, castillo y plaza de toros", -1, 600, 130, 3, { { 128, 92 }, { -222, 2 }, { -268, 214 } } },
  { "La vuelta al pueblo", "Cinco puntos contra el reloj, a fondo", -1, 1200, 230, 5, { { 92, 62 }, { -222, 2 }, { -268, 214 }, { 60, 330 }, { 130, 100 } } },
};
#define NE ((int)(sizeof ENC / sizeof *ENC))
static int enc, paso_, activo; static float tEnc; static float pt[NE][6][2]; static float salida[2];
static void dice(const char *t, float s) { snprintf(msg, sizeof msg, "%s", t); tMsg = s; }
static int cerca(float x, float z, float *u) { int q = -1; float m = 1e9f; for (int i = 0; i < ncal; i++) { Calle *c = cal + i; float dx = c->bx - c->ax, dz = c->bz - c->az, l = dx * dx + dz * dz, t = fl(lim(((x - c->ax) * dx + (z - c->az) * dz) / mayor(l, .01), 0, 1)), a = c->ax + dx * t - x, b = c->az + dz * t - z, d = a * a + b * b; if (d < m && !pared(c->ax + dx * t, c->az + dz * t)) { m = d; q = i; if (u) *u = t; } } return q; }
static void alacalle(float x, float z, float *o) { float t; int i = cerca(x, z, &t); Calle *c = cal + i; o[0] = c->ax + (c->bx - c->ax) * t; o[1] = c->az + (c->bz - c->az) * t; }
static void pone(Auto *a, int m, float x, float z, float yaw) { memset(a, 0, sizeof *a); a->mod = m; a->c.x = x; a->c.z = z; a->c.yaw = yaw; a->c.ag = 1; a->hp = 100; a->e.r = 900; a->y = suelo(x, z); a->calle = -1; }
static int siguiente(int i, int *sent) { Calle *c = cal + i; int n = *sent > 0 ? c->nb : c->na, op[16], k = 0; for (int j = 0; j < ncal && k < 16; j++) if (j != i && (cal[j].na == n || cal[j].nb == n)) op[k++] = j; if (!k) { *sent = -*sent; return i; } int j = op[(int)(azar() * k) % k]; *sent = cal[j].na == n ? 1 : -1; return j; }
static void empieza(void) {
  for (int e = 0; e < NE; e++) for (int k = 0; k < ENC[e].np; k++) alacalle(ENC[e].p[k][0], ENC[e].p[k][1], pt[e][k]);
  alacalle(150, 62, salida); float s[2]; alacalle(92, 100, s); int i = cerca(s[0], s[1], 0); Calle *c = cal + i; float yaw = atan2f(c->bx - c->ax, c->bz - c->az), nx = cosf(yaw), nz = -sinf(yaw);
  P.x = s[0] + nx * 2.2f; P.z = s[1] + nz * 2.2f; P.y = suelo(P.x, P.z); P.yaw = P.cy = yaw; P.cp = .28f; P.dist = 1; P.en = -1;
  pone(A, 0, s[0] + sinf(yaw) * 5, s[1] + cosf(yaw) * 5, yaw);
  for (int k = 1, t = 0; k < NA && t < 4000; t++) { int j = (int)(azar() * ncal) % ncal; Calle *q = cal + j; float d = hypotf(q->bx - q->ax, q->bz - q->az); if (d < 14) continue; float u = .2f + azar() * .6f, x = q->ax + (q->bx - q->ax) * u, z = q->az + (q->bz - q->az) * u, y = atan2f(q->bx - q->ax, q->bz - q->az); if (pared(x, z)) continue; int mal = 0; for (int o = 0; o < k; o++) if (hypotf(fl(A[o].c.x) - x, fl(A[o].c.z) - z) < 25) mal = 1; if (mal) continue;
    if (k < 6) { int m = k; float a = q->w / 2 - 1.1f; pone(A + k, m, x - cosf(y) * a, z + sinf(y) * a, y); } else { int s2 = azar() < .5f ? 1 : -1; pone(A + k, (k * 5 + 4) % nmod, x, z, s2 > 0 ? y : ajusta(y + (float)M_PI)); A[k].conductor = 1; A[k].calle = j; A[k].sent = s2; } k++; }
  for (int k = 0; k < NG; k++) { int j; do j = (int)(azar() * ncal) % ncal; while (pared(cal[j].ax, cal[j].az)); Gente *g = G + k; Calle *q = cal + j; memset(g, 0, sizeof *g); g->tipo = 1 + k % (ngen - 1); g->calle = j; g->sent = azar() < .5f ? 1 : -1; g->lado = azar() < .5f ? 1 : -1; g->t = azar(); g->v = 1.1f + azar() * .5f; g->x = q->ax; g->z = q->az; g->ph = azar() * 8; }
  dice("Bienvenido a San Martin", 5); t_ini = 1;
}

/** Empuja un círculo fuera de las paredes. Devuelve 1 si tocaba; n es hacia dónde se sale. */
static int fuera(float *x, float *z, float r, float *n) { float ex = 0, ez = 0; int k = 0; for (int i = 0; i < 12; i++) { float a = i * (float)M_PI / 6, c = cosf(a), s = sinf(a); if (pared(*x + c * r, *z + s * r)) { ex -= c; ez -= s; k++; } } if (!k) return 0; float l = hypotf(ex, ez); if (l < .01f) { ex = 1; l = 1; } n[0] = ex / l; n[1] = ez / l; for (int i = 0; i < 8; i++) { int t = 0; for (int q = 0; q < 12; q++) { float a = q * (float)M_PI / 6; if (pared(*x + cosf(a) * r, *z + sinf(a) * r)) { t = 1; break; } } if (!t) break; *x += n[0] * .12f; *z += n[1] * .12f; } return 1; }

static void mueve(Auto *a, float gas, float giro, int mano, float dt, int mio) {
  Modelo *m = mod + a->mod; Coche *c = &a->c; double v = fabs(c->fw), pt_ = mayor(16, punta(m->max)); int fuerte = m->acc >= 11, rueda = mio && fuerte && mano && gas > .5f && v < 5 && !a->vuela; if (rueda) a->e.m = 0;
  caja(&a->e, rueda ? 0 : v + c->pat * 7 * (v > 4), pt_, gas, dt, .4, rueda || (mano && c->der > 0)); double r = lim((a->e.r - 900) / 5400, 0, 1); a->e.p = sopla(a->e.p, m->motor, a->e.corte > 0 ? gas * .6 : gas, rueda ? 1 : r, dt);
  Orden o = { gas, giro, m->acc, pt_, 1, 1, gas > 0 ? fuerza(m->motor, r, a->e.p) * (a->e.corte > 0 ? .35 : 1) : 1, mano, mio && fuerte, rueda, a->vuela }; a->gas = gas;
  float s = sinf(fl(c->yaw)), co = cosf(fl(c->yaw)), h1 = suelo(fl(c->x) + s * 1.4f, fl(c->z) + co * 1.4f), h0 = suelo(fl(c->x) - s * 1.4f, fl(c->z) - co * 1.4f); c->slope = (h1 - h0) / 2.8; double ax = c->x, az = c->z; conduce(c, &o, dt);
  // paredes: tres círculos a lo largo del coche
  float l = m->largo / 2 - .75f, n[2]; for (int k = -1; k <= 1; k++) { float q = k * l, x = fl(c->x) + sinf(fl(c->yaw)) * q, z = fl(c->z) + cosf(fl(c->yaw)) * q, x0 = x, z0 = z; if (fuera(&x, &z, .85f, n)) { c->x += x - x0; c->z += z - z0; double vn = c->vx * n[0] + c->vz * n[1]; if (vn < 0) { c->vx -= n[0] * vn * 1.25; c->vz -= n[1] * vn * 1.25; c->vx *= .985; c->vz *= .985; c->gir += lim(q * (cos(c->yaw) * -n[0] * vn * 1.25 - sin(c->yaw) * -n[1] * vn * 1.25) * .3, -3, 3); c->tro = .25; if (mio && vn < -4) { j_vibra = fl(menor(1, -vn / 14)); a->hp = fl(mayor(5, a->hp - menor(40, .05 * (-vn - 4) * (-vn - 4)))); } } } }
  (void)ax; (void)az;
  float y = suelo(fl(c->x), fl(c->z)); if (a->vuela) { a->vy -= 14 * dt; a->y += a->vy * dt; if (a->y <= y) { a->y = y; a->vuela = 0; if (mio && a->vy < -6) j_vibra = .6f; a->vy = 0; } } else { float sube = (y - a->y) / dt; if (a->vy > 2.4f && sube < a->vy - 5) { a->vuela = 1; a->y += a->vy * dt; } else { a->y = y; a->vy = fl(lim(a->vy + (sube - a->vy) * menor(1, dt * 14), -12, 9)); } }
  a->cab += (fl(lim(-c->slope, -.5, .5)) - a->cab) * fl(menor(1, dt * 10)); a->ala += (fl(lim(c->gir * c->fw * .006, -.09, .09)) - a->ala) * fl(menor(1, dt * 6)); a->giroR += fl((rueda ? 24 : c->fw + c->pat * 8) * dt / .33);
  if (a->giroR > 1000) a->giroR -= 1000;
}
static void choques(void) { for (int i = 0; i < NA; i++) for (int k = i + 1; k < NA; k++) { Coche *a = &A[i].c, *b = &A[k].c; double dx = b->x - a->x, dz = b->z - a->z; if (dx * dx + dz * dz > 30) continue; for (int p = -1; p <= 1; p += 2) for (int q = -1; q <= 1; q += 2) { double ax = a->x + sin(a->yaw) * p * 1.15, az = a->z + cos(a->yaw) * p * 1.15, bx = b->x + sin(b->yaw) * q * 1.15, bz = b->z + cos(b->yaw) * q * 1.15, x = bx - ax, z = bz - az, d = sqrt(x * x + z * z), s = 1.95 - d; if (s <= 0 || d < .01) continue; x /= d; z /= d; a->x -= x * s / 2; a->z -= z * s / 2; b->x += x * s / 2; b->z += z * s / 2; double rv = (b->vx - a->vx) * x + (b->vz - a->vz) * z; if (rv < 0) { double j = -rv * .62; a->vx -= x * j; a->vz -= z * j; b->vx += x * j; b->vz += z * j; a->gir += lim(p * (cos(a->yaw) * -x * j - sin(a->yaw) * -z * j) * .3, -2, 2); b->gir += lim(q * (cos(b->yaw) * x * j - sin(b->yaw) * z * j) * .3, -2, 2); a->tro = b->tro = .3; if ((i == P.en || k == P.en) && rv < -3) { j_vibra = fl(menor(1, -rv / 12)); A[i].t = A[k].t = 2; } } } } }

static void trafico(Auto *a, float dt) {
  if (a->t > 0) { a->t -= dt; mueve(a, 0, 0, 0, dt, 0); return; } Calle *q = cal + a->calle; float ax = a->sent > 0 ? q->ax : q->bx, az = a->sent > 0 ? q->az : q->bz, bx = a->sent > 0 ? q->bx : q->ax, bz = a->sent > 0 ? q->bz : q->az, dx = bx - ax, dz = bz - az, l = hypotf(dx, dz); if (l < .1f) l = .1f; dx /= l; dz /= l;
  float x = fl(a->c.x), z = fl(a->c.z), u = (x - ax) * dx + (z - az) * dz, mirar = 5 + fl(fabs(a->c.fw)) * .5f, car = q->w > 5 ? q->w * .22f : 0; if (u > l - 2.5f) { a->calle = siguiente(a->calle, &a->sent); return; }
  float o = fl(menor(l, u + mirar)), tx = ax + dx * o - dz * car, tz = az + dz * o + dx * car, g = ajusta(atan2f(tx - x, tz - z) - fl(a->c.yaw)), meta = 7.5f - fl(menor(4.5, fabs(g) * 6)); 
  for (int i = -1; i < NA; i++) { float ox = i < 0 ? P.x : fl(A[i].c.x), oz = i < 0 ? P.z : fl(A[i].c.z); if (i >= 0 && A + i == a) continue; if (i < 0 && P.en >= 0) continue; float rx = ox - x, rz = oz - z, f = rx * sinf(fl(a->c.yaw)) + rz * cosf(fl(a->c.yaw)), la = fabsf(rx * cosf(fl(a->c.yaw)) - rz * sinf(fl(a->c.yaw))); if (f > 0 && f < 9 && la < 1.9f) meta = 0; }
  float v = fl(a->c.fw); if (meta > 1 && v < .4f) { a->px += dt; if (a->px > 5) { a->px = 0; a->sent = -a->sent; a->c.yaw = ajusta(fl(a->c.yaw) + (float)M_PI); } } else a->px = 0;
  mueve(a, fl(lim((meta - v) * .5, meta < 1 ? -1 : -.4, .7)), fl(lim(g * 2.2, -1, 1)), 0, dt, 0);
}
static void vecinos(float dt) { for (int i = 0; i < NG; i++) { Gente *g = G + i; if (g->estado) { g->t -= dt; if (g->t <= 0) { g->estado = 0; g->t = .5f; } continue; }
  Calle *q = cal + g->calle; float l = hypotf(q->bx - q->ax, q->bz - q->az) + .01f, dx = (q->bx - q->ax) / l * g->sent, dz = (q->bz - q->az) / l * g->sent, ax = g->sent > 0 ? q->ax : q->bx, az = g->sent > 0 ? q->az : q->bz, u = (g->x - ax) * dx + (g->z - az) * dz, w = q->w / 2 + .55f; if (u > l) { g->calle = siguiente(g->calle, &g->sent); continue; }
  float tx = ax + dx * (u + 1.6f) + dz * w * g->lado, tz = az + dz * (u + 1.6f) - dx * w * g->lado, h = atan2f(tx - g->x, tz - g->z), v = g->v; for (int k = 0; k < NA; k++) { float ex = fl(A[k].c.x) - g->x, ez = fl(A[k].c.z) - g->z, d = hypotf(ex, ez), s = hypotf(fl(A[k].c.vx), fl(A[k].c.vz)); if (d < 1.5f && s > 3) { g->estado = 1; g->t = 6; g->ph = atan2f(fl(A[k].c.vx), fl(A[k].c.vz)); g->yaw = g->ph; if (k == P.en) { j_vibra = .4f; dinero = dinero > 50 ? dinero - 50 : 0; dice("Cuidado con los vecinos: -50 euros", 3); } break; } if (s > 6 && d < 9) { h = atan2f(-ex, -ez); v = 3.6f; } }
  if (g->estado) continue; g->yaw += ajusta(h - g->yaw) * fl(menor(1, dt * 6)); float nx = g->x + sinf(g->yaw) * v * dt, nz = g->z + cosf(g->yaw) * v * dt; g->x = nx; g->z = nz; g->ph += v * dt * 5.2f; g->y = suelo(nx, nz); } }

static int pulsa(int a, int b) { return a && !b; }
static void encargos(float dt) {
  float x = P.en >= 0 ? fl(A[P.en].c.x) : P.x, z = P.en >= 0 ? fl(A[P.en].c.z) : P.z; char b[96];
  if (!activo) { if (hypotf(x - salida[0], z - salida[1]) < 5 && P.en >= 0 && tMsg < 2) { activo = 1; paso_ = 0; tEnc = ENC[enc].seg; dice(ENC[enc].que, 6); } return; }
  tEnc -= dt; if (tEnc <= 0) { activo = 0; dice("Se acabo el tiempo. Vuelve a la salida", 5); tMsg = 5; return; } const float *q = pt[enc][paso_];
  if (hypotf(x - q[0], z - q[1]) < 6) { paso_++; j_vibra = .25f; if (paso_ >= ENC[enc].np) { int s = (int)tEnc, ex = s * 5; dinero += ENC[enc].pago + ex; if (s > mejor[enc]) mejor[enc] = s; snprintf(b, sizeof b, "Hecho: +%d euros, y %d por ir rapido", ENC[enc].pago, ex); dice(b, 6); activo = 0; enc = (enc + 1) % NE; } else { snprintf(b, sizeof b, "%d de %d", paso_, ENC[enc].np); dice(b, 2); } } }

void juego_paso(const Mando *m, float dt) {
  if (!t_ini) empieza(); if (dt > .1f) dt = .1f; reloj += dt; j_vibra = fl(mayor(0, j_vibra - dt * 2.5)); if (tMsg > 0) tMsg -= dt; if (ayuda > 0) ayuda -= dt;
  if (pulsa(m->start, ant.start)) { pausa = !pausa; } if (pulsa(m->back, ant.back)) mapaGrande = !mapaGrande; if (pausa) { ant = *m; return; } hora += dt;
  float cx = fabsf(m->rx) > .15f ? m->rx : 0, cy = fabsf(m->ry) > .15f ? m->ry : 0; if (cx || cy) P.tCam = 1.6f; else P.tCam -= dt; P.cy -= cx * 2.6f * dt; P.cp = fl(lim(P.cp + cy * 1.6f * dt, -.1, 1.1)); if (pulsa(m->rb, ant.rb)) P.dist = P.dist == 1 ? 1.5f : P.dist == 1.5f ? .72f : 1;
  float lx = fabsf(m->lx) > .16f ? (m->lx - copysignf(.16f, m->lx)) / .84f : 0, ly = fabsf(m->ly) > .16f ? m->ly : 0;
  if (pulsa(m->y, ant.y)) { if (P.en >= 0) { Auto *a = A + P.en; if (fabs(a->c.fw) < 4) { float w = mod[a->mod].ancho / 2 + .7f, n[2]; P.x = fl(a->c.x) + cosf(fl(a->c.yaw)) * w; P.z = fl(a->c.z) - sinf(fl(a->c.yaw)) * w; if (pared(P.x, P.z)) { P.x = fl(a->c.x) - cosf(fl(a->c.yaw)) * w; P.z = fl(a->c.z) + sinf(fl(a->c.yaw)) * w; } fuera(&P.x, &P.z, .35f, n); P.y = suelo(P.x, P.z); P.yaw = fl(a->c.yaw); P.en = -1; ayuda = 6; } else dice("Frena para bajarte", 2); }
    else { int q = -1; float d = 4; for (int i = 0; i < NA; i++) { float e = hypotf(fl(A[i].c.x) - P.x, fl(A[i].c.z) - P.z); if (e < d) { d = e; q = i; } } if (q >= 0) { P.en = q; A[q].conductor = 0; A[q].calle = -1; A[q].t = 0; A[q].c.toq = 0; P.cy = fl(A[q].c.yaw); ayuda = 12; } } }
  if (P.en >= 0) { Auto *a = A + P.en; float gas = m->rt - m->lt; int dos = m->rt > .5f && m->lt > .5f && fabs(a->c.fw) < 5; if (dos) gas = 1; mueve(a, gas, -lx * (fabsf(lx) * .35f + .65f), m->a || dos, dt, 1); if (P.tCam <= 0) { float y = fl(a->c.yaw); if (a->c.fw < -1.5) y = ajusta(y + (float)M_PI); P.cy += ajusta(y - P.cy) * fl(menor(1, dt * 3.2)); P.cp += (.2f - P.cp) * fl(menor(1, dt * 2)); } if (a->c.der > .35 || a->c.pat > .6) j_vibra = fl(mayor(j_vibra, .22)); P.x = fl(a->c.x); P.z = fl(a->c.z); }
  else { float f = hypotf(lx, ly); if (f > 1) f = 1; if (f > .05f) { float h = P.cy + atan2f(-lx, ly); P.yaw += ajusta(h - P.yaw) * fl(menor(1, dt * 11)); } float meta = f * (m->a || m->rt > .4f ? 7.2f : 3.6f); P.v += (meta - P.v) * fl(menor(1, dt * 9)); if (P.v < .05f) P.v = 0; float x = P.x + sinf(P.yaw) * P.v * dt, z = P.z + cosf(P.yaw) * P.v * dt, n[2]; fuera(&x, &z, .35f, n); P.x = x; P.z = z; P.ph += P.v * dt * 3.3f; float s = suelo(x, z); if (pulsa(m->x, ant.x) && P.y <= s + .05f) P.vy = 5.4f; P.vy -= 14 * dt; P.y += P.vy * dt; if (P.y < s) { P.y = s; P.vy = 0; }
    for (int i = 0; i < NA; i++) { Coche *c = &A[i].c; float dx = P.x - fl(c->x), dz = P.z - fl(c->z), s2 = sinf(fl(c->yaw)), c2 = cosf(fl(c->yaw)), u = dx * c2 - dz * s2, w = dx * s2 + dz * c2, hw = mod[A[i].mod].ancho / 2 + .3f, hl = mod[A[i].mod].largo / 2 + .3f; if (fabsf(u) < hw && fabsf(w) < hl && P.y < A[i].y + 1) { if (hw - fabsf(u) < hl - fabsf(w)) u = copysignf(hw, u); else w = copysignf(hl, w); P.x = fl(c->x) + u * c2 + w * s2; P.z = fl(c->z) - u * s2 + w * c2; } } }
  for (int i = 0; i < NA; i++) if (i != P.en) { if (A[i].conductor) trafico(A + i, dt); else if (fabs(A[i].c.vx) + fabs(A[i].c.vz) > .05 || A[i].vuela) mueve(A + i, 0, 0, 0, dt, 0); else A[i].e.r = 0; }
  choques(); vecinos(dt); encargos(dt); ant = *m;
}

// ---------- dibujo ----------
static void por(float *d, const float *a, const float *b) { float r[16]; for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + a[i * 4 + 3] * b[12 + j]; memcpy(d, r, 64); }
static void camara(float ax, float ay, float az, float bx, float by, float bz, float fov, float asp, float ceV, float n, float f) {
  float F[3] = { bx - ax, by - ay, bz - az }, l = sqrtf(F[0] * F[0] + F[1] * F[1] + F[2] * F[2]); for (int i = 0; i < 3; i++) F[i] /= l; float D[3] = { -F[2], 0, F[0] }; l = hypotf(D[0], D[2]); if (l < 1e-4f) l = 1e-4f; D[0] /= l; D[2] /= l; float U[3] = { D[1] * F[2] - D[2] * F[1], D[2] * F[0] - D[0] * F[2], D[0] * F[1] - D[1] * F[0] };
  (void)ceV; float V[16] = { D[0], D[1], D[2], -(D[0] * ax + D[1] * ay + D[2] * az), U[0], U[1], U[2], -(U[0] * ax + U[1] * ay + U[2] * az), F[0], F[1], F[2], -(F[0] * ax + F[1] * ay + F[2] * az), 0, 0, 0, 1 }, c = 1 / tanf(fov / 2), Q[16] = { c / asp, 0, 0, 0, 0, c, 0, 0, 0, 0, f / (f - n), -f * n / (f - n), 0, 0, 1, 0 }; por(mVP, Q, V);
  for (int i = 0; i < 6; i++) { float s = i & 1 ? -1.f : 1.f; for (int j = 0; j < 4; j++) pl[i][j] = i < 4 ? mVP[12 + j] + s * mVP[(i >> 1) * 4 + j] : i == 4 ? mVP[8 + j] : mVP[12 + j] - mVP[8 + j]; float k = sqrtf(pl[i][0] * pl[i][0] + pl[i][1] * pl[i][1] + pl[i][2] * pl[i][2]); for (int j = 0; j < 4; j++) pl[i][j] /= k; }
}
static int seve(const float *c, float r) { for (int i = 0; i < 6; i++) if (pl[i][0] * c[0] + pl[i][1] * c[1] + pl[i][2] * c[2] + pl[i][3] < -r) return 0; return 1; }
static const float UNO[4] = { 1, 0, 0, 0 };
static void pinta(int malla, int t, int tri, const float *M, float yaw, int modo) { float m[16], l[4] = { 1, 0, 0, 0 }; por(m, mVP, M); const float a = .42f / .98f * .34f, b = .46f / .98f * .34f; l[1] = a * cosf(yaw) - b * sinf(yaw); l[2] = a * sinf(yaw) + b * cosf(yaw); gpu_dibuja(malla, t, m, l, modo); j_dibujos++; j_triangulos += tri; }
static void gira(float *M, float x, float y, float z, float yaw, float cab, float ala) { float s = sinf(yaw), c = cosf(yaw), a = sinf(cab), b = cosf(cab), p = sinf(ala), q = cosf(ala); float r[16] = { c * q + s * a * p, -c * p + s * a * q, s * b, x, b * p, b * q, -a, y, -s * q + c * a * p, s * p + c * a * q, c * b, z, 0, 0, 0, 1 }; memcpy(M, r, 64); }
static float HV[6 * 8 * 700]; static int hn, ht = -1;
static void vacia(void) { static const float I[16] = { 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 }; if (hn) { gpu_suelta(HV, hn, ht, I, M_MEZCLA); j_dibujos++; } hn = 0; }
static void cuadro(int t, float x, float y, float w, float h, float u0, float v0, float u1, float v1, float luz) { if (t != ht || hn > 6 * 690) { vacia(); ht = t; } float a = x / 640 - 1, b = 1 - y / 360, c = (x + w) / 640 - 1, d = 1 - (y + h) / 360; float q[6][8] = { { a, b, 0, luz, 0, 0, u0, v0 }, { c, b, 0, luz, 0, 0, u1, v0 }, { a, d, 0, luz, 0, 0, u0, v1 }, { a, d, 0, luz, 0, 0, u0, v1 }, { c, b, 0, luz, 0, 0, u1, v0 }, { c, d, 0, luz, 0, 0, u1, v1 } }; memcpy(HV + hn * 8, q, sizeof q); hn += 6; }
static void barra(int c, float x, float y, float w, float h) { float u = (c * 4 + 2) / 32.f; cuadro(tCol, x, y, w, h, u, .5f, u, .5f, 1); }
static float mide(const char *s, float t) { float w = 0; for (; *s; s++) { uint8_t c = *s; if (c >= 32) w += anc[c - 32]; } return w * t / 32; }
static void texto(const char *s, float x, float y, float t, int col, int alin) { if (alin) x -= mide(s, t) * (alin == 1 ? .5f : 1); for (int k = 0; k < 2; k++) { float X = x + (k ? 0 : t * .07f), Y = y + (k ? 0 : t * .07f); for (const char *p = s; *p; p++) { uint8_t c = *p; if (c < 32) continue; int i = c - 32; float w = anc[i], u = (i % 16) * 32 / 512.f, v = (i >> 4) * 32 / 512.f; cuadro(tLetra[k ? col : 0], X, Y, w * t / 32, t, u, v, u + w / 512, v + 31.5f / 512, k ? 1.f : 0.f); X += w * t / 32; } } }

static void hud(void) {
  char b[96]; hn = 0; ht = -1; float yaw = P.en >= 0 ? fl(A[P.en].c.yaw) : P.yaw, s = mapaGrande ? 560 : 190, mx = mapaGrande ? 360 : 48, my = mapaGrande ? 80 : 482, v = mapaGrande ? 1120 : 300, u = (P.x - CX + R) / (2 * R), w = (P.z - CZ + R) / (2 * R), d = v / (2 * R) / 2; if (mapaGrande) u = w = .5f; u = fl(lim(u, d, 1 - d)); w = fl(lim(w, d, 1 - d));
  barra(1, mx - 5, my - 5, s + 10, s + 10); cuadro(tMapa, mx, my, s, s, u - d, w - d, u + d, w + d, 1);
#define MX(x) (mx + fl(lim((((x) - CX + R) / (2 * R) - u + d) / (2 * d), .02, .98)) * s)
#define MY(z) (my + fl(lim((((z) - CZ + R) / (2 * R) - w + d) / (2 * d), .02, .98)) * s)
  const float *q = activo ? pt[enc][paso_] : salida; barra(2, MX(q[0]) - 7, MY(q[1]) - 7, 14, 14); { float X = MX(P.x), Y = MY(P.z), a = sinf(yaw), c = cosf(yaw); barra(6, X - 7, Y - 7, 14, 14); barra(5, X - 5, Y - 5, 10, 10); barra(5, X + a * 10 - 3, Y + c * 10 - 3, 6, 6); }
  snprintf(b, sizeof b, "%d euros", dinero); texto(b, 1232, 36, 36, 1, 2); float dist = hypotf(P.x - q[0], P.z - q[1]);
  if (activo) { int t = (int)tEnc; snprintf(b, sizeof b, "%d:%02d", t / 60, t % 60); texto(b, 640, 34, 50, t < 15 ? 2 : 0, 1); snprintf(b, sizeof b, "%s  %d/%d  a %d m", ENC[enc].n, paso_ + 1, ENC[enc].np, (int)dist); texto(b, 640, 88, 26, 1, 1); }
  else { snprintf(b, sizeof b, P.en >= 0 ? "%s: ve al punto amarillo, a %d m" : "%s: coge un coche y ve al punto amarillo, a %d m", ENC[enc].n, (int)dist); texto(b, 640, 40, 26, 1, 1); }
  if (P.en >= 0) { Auto *a = A + P.en; snprintf(b, sizeof b, "%d", (int)(fabs(a->c.fw) * 3.6)); texto(b, 1160, 590, 64, 0, 2); texto("km/h", 1232, 618, 26, 0, 2); float r = fl(lim((a->e.r - 800) / 6000, 0, 1)); barra(1, 1012, 660, 220, 14); barra(r > .88f ? 3 : 0, 1014, 662, 216 * r, 10); if (mod[a->mod].motor == MO_L6T || mod[a->mod].motor == MO_L4T) { barra(1, 1012, 678, 220, 8); barra(5, 1014, 679, 216 * fl(a->e.p), 6); } snprintf(b, sizeof b, "%d", a->e.m + 1); texto(b, 1000, 650, 34, 1, 2); barra(1, 48, 462, 190, 8); barra(4, 49, 463, 188 * a->hp / 100, 6); }
  else { for (int i = 0; i < NA; i++) if (hypotf(fl(A[i].c.x) - P.x, fl(A[i].c.z) - P.z) < 4) { texto("Y  Subir al coche", 640, 560, 32, 0, 1); break; } }
  if (ayuda > 0 && !pausa) texto(P.en >= 0 ? "RT gas    LT freno    A freno de mano    LT+RT hacer rueda    Y bajar" : "Palanca: andar   A correr   X saltar   Y subir al coche   Start pausa", 620, 676, 22, 0, 1);
  if (tMsg > 0) { float a = mide(msg, 34) + 48; barra(1, 640 - a / 2, 148, a, 52); texto(msg, 640, 156, 34, 0, 1); }
  if (pausa) { barra(1, 300, 150, 680, 420); texto("VALDEIGLESIAS WANTED", 640, 176, 46, 1, 1); static const char *T[] = { "Palanca izquierda: andar y girar el volante", "Palanca derecha: mirar     RB: alejar la camara", "RT acelera, LT frena y da marcha atras", "A: correr / freno de mano     X: saltar", "LT + RT parado: hacer rueda", "Y: subir y bajar del coche     Back: mapa", "Start: seguir jugando" }; for (int i = 0; i < 7; i++) texto(T[i], 640, 250 + i * 42, 27, 0, 1); }
  vacia();
}
void juego_dibuja(void) {
  int W, H; gpu_medidas(&W, &H); j_dibujos = j_triangulos = 0; float tx = P.x, tz = P.z, ty, d, al; if (P.en >= 0) { Auto *a = A + P.en; float l = mod[a->mod].largo; ty = a->y + mod[a->mod].alto * .82f; d = (l * 1.05f + 1.5f) * P.dist + fl(menor(1.6, fabs(a->c.fw) * .035)); al = P.cp; } else { ty = P.y + 1.55f; d = 3.4f * P.dist; al = P.cp; }
  float sx = -sinf(P.cy) * cosf(al), sy = sinf(al), sz = -cosf(P.cy) * cosf(al), k = d; for (float e = .6f; e < d; e += .25f) if (pared(tx + sx * (e + .3f), tz + sz * (e + .3f)) && ty + sy * e < suelo(tx + sx * e, tz + sz * e) + 5) { k = fl(mayor(.8, e - .1)); break; } camx = tx + sx * k; camy = ty + sy * k; camz = tz + sz * k; { float g = suelo(camx, camz) + .35f; if (camy < g) camy = g; } cex = tx; cey = ty + .25f; cez = tz;
  float vel = P.en >= 0 ? fl(fabs(A[P.en].c.fw)) : 0; camara(camx, camy, camz, cex, cey, cez, .98f + fl(menor(.22, vel * .006)), (float)W / H, 0, .25f, 4200);
  float M[16], m[16]; gira(M, camx, camy, camz, 0, 0, 0); por(m, mVP, M); gpu_dibuja(mCielo, tCielo, m, UNO, M_CIELO); j_dibujos++;
  for (int pas = 0; pas < 2; pas++) for (int i = 0; i < nlot; i++) { Lote *q = L + i; if (q->alfa != pas) continue; if (!q->lejos) { float dx = q->c[0] - camx, dz = q->c[2] - camz, r = hypotf(dx, dz) - q->c[3], mx = q->alfa ? 170 : q->c[3] < 14 ? 130 : q->c[3] < 34 ? 260 : 520; if (r > mx) continue; } if (!seve(q->c, q->c[3])) continue; gpu_dibuja(q->malla, q->tex, mVP, UNO, pas ? M_ALFA : M_OPACO); j_dibujos++; j_triangulos += q->tri; }
  for (int i = 0; i < NA; i++) { Auto *a = A + i; Modelo *q = mod + a->mod; float c[3] = { fl(a->c.x), a->y + .7f, fl(a->c.z) }; if (hypotf(c[0] - camx, c[2] - camz) > 260 || !seve(c, 3)) continue; float C[16], Rr[4][16]; gira(C, c[0], a->y, c[2], fl(a->c.yaw), a->cab, a->ala); for (int w = 0; w < 4; w++) { float r[16], o[16]; gira(r, 0, 0, 0, q->eje[w][2] > 0 ? fl(a->c.steer) : 0, a->giroR, 0); memcpy(o, r, 64); o[3] = q->eje[w][0]; o[7] = q->eje[w][1]; o[11] = q->eje[w][2]; por(Rr[w], C, o); } for (int p = 0; p < q->np; p++) pinta(q->p[p].malla, q->p[p].tx, q->p[p].tri, q->p[p].ru ? Rr[q->p[p].ru - 1] : C, fl(a->c.yaw), M_OPACO); }
  if (P.en < 0) { int f = P.y > suelo(P.x, P.z) + .1f ? 1 : P.v < .2f ? 8 : (int)fmodf(P.ph, 8); gira(M, P.x, P.y, P.z, P.yaw, P.v > 5 ? .12f : 0, 0); pinta(mGente[0][f], tex[0], triG, M, P.yaw, M_OPACO); }
  for (int i = 0; i < NG; i++) { Gente *g = G + i; float c[3] = { g->x, g->y + .9f, g->z }; if (hypotf(c[0] - camx, c[2] - camz) > 120 || !seve(c, 1.2f)) continue; gira(M, g->x, g->y + (g->estado ? .18f : 0), g->z, g->yaw, g->estado ? 1.5f : 0, 0); pinta(mGente[g->tipo][g->estado ? 8 : (int)fmodf(g->ph, 8)], tex[0], triG, M, g->yaw, M_OPACO); }
  { const float *q = activo ? pt[enc][paso_] : salida; float v[16 * 6 * 8], y = suelo(q[0], q[1]); int n = 0; for (int i = 0; i < 16; i++) { float a = i / 8.f * (float)M_PI, b = (i + 1) / 8.f * (float)M_PI, r = 2.6f + .2f * sinf(reloj * 4); float e[6][3] = { { sinf(a) * r, 0, cosf(a) * r }, { sinf(b) * r, 0, cosf(b) * r }, { sinf(a) * r, 5, cosf(a) * r }, { sinf(a) * r, 5, cosf(a) * r }, { sinf(b) * r, 0, cosf(b) * r }, { sinf(b) * r, 5, cosf(b) * r } }; for (int j = 0; j < 6; j++, n++) { float *o = v + n * 8; o[0] = q[0] + e[j][0]; o[1] = y + e[j][1]; o[2] = q[1] + e[j][2]; o[3] = 1; o[4] = o[5] = 0; o[6] = 30 / 32.f; o[7] = .5f; } } gpu_suelta(v, n, tCol, mVP, M_MEZCLA | 8); j_dibujos++; }
  hud();
}

// ---------- sonido: las mismas grabaciones del juego, estiradas según las vueltas ----------
void juego_suena(int16_t *o, int n) {
  static double fa[3], fb[3]; static float vol[3], pr; static int ult[3] = { -1, -1, -1 }; int q[3] = { P.en, -1, -1 }; float d1 = 45, d2 = 45; for (int i = 0; i < NA; i++) if (i != P.en && A[i].conductor) { float d = hypotf(fl(A[i].c.x) - camx, fl(A[i].c.z) - camz); if (d < d1) { q[2] = q[1]; d2 = d1; q[1] = i; d1 = d; } else if (d < d2) { q[2] = i; d2 = d; } } memset(o, 0, n * 4);
  for (int k = 0; k < 3; k++) { if (q[k] != ult[k]) { vol[k] = 0; ult[k] = q[k]; fa[k] = fb[k] = 0; } if (q[k] < 0 || !t_ini) continue; Auto *a = A + q[k]; Son *s = son + mod[a->mod].motor; float r = fl(lim((a->e.r - 850) / 5750, 0, 1)), hz = s->f0 * powf(s->f1 / s->f0, r); int i = 0; while (i < s->n - 2 && hz > s->b[i + 1].hz) i++; Bucle *x = s->b + i, *y = s->b + (s->n > 1 ? i + 1 : i); float t = s->n > 1 ? fl(lim(logf(hz / x->hz) / logf(y->hz / x->hz), 0, 1)) : 0, px = hz / x->hz / 2, py = hz / y->hz / 2, meta = pausa ? 0 : (k ? .28f * fl(mayor(0, 1 - (k == 1 ? d1 : d2) / 45)) : .42f + .5f * fl(mayor(0, a->gas))) , ca = cosf(t * 1.5708f), cb = sinf(t * 1.5708f);
    fa[k] = fmod(fa[k], x->n); fb[k] = fmod(fb[k], y->n); for (int j = 0; j < n; j++) { vol[k] += (meta - vol[k]) * .0006f; int u = (int)fa[k], w = (int)fb[k]; float f = fl(fa[k] - u), g = fl(fb[k] - w), v = (x->d[u] * (1 - f) + x->d[u + 1 < x->n ? u + 1 : 0] * f) * ca + (y->d[w] * (1 - g) + y->d[w + 1 < y->n ? w + 1 : 0] * g) * cb; if (!k && a->c.pat + a->c.der > .5 && !pausa) { float ru = (azar() - .5f) * 9000; pr += (ru - pr) * .35f; v += (ru - pr) * .45f; } int z = (int)(v * vol[k]), c = o[j * 2] + z; c = c > 32767 ? 32767 : c < -32768 ? -32768 : c; o[j * 2] = o[j * 2 + 1] = (int16_t)c; fa[k] += px; if (fa[k] >= x->n) fa[k] -= x->n; fb[k] += py; if (fb[k] >= y->n) fb[k] -= y->n; } }
}
int juego_guarda(uint8_t *b, int max) { int v[8] = { 0x56475541, dinero, enc, mejor[0], mejor[1], mejor[2], 0, 0 }; if (max < 32) return 0; for (int i = 0; i < 8; i++) { b[i * 4] = v[i] >> 24; b[i * 4 + 1] = v[i] >> 16; b[i * 4 + 2] = v[i] >> 8; b[i * 4 + 3] = v[i]; } return 32; }
void juego_lee(const uint8_t *b, int n) { if (n < 32) return; int v[8]; for (int i = 0; i < 8; i++) v[i] = (int)((uint32_t)b[i * 4] << 24 | b[i * 4 + 1] << 16 | b[i * 4 + 2] << 8 | b[i * 4 + 3]); if (v[0] != 0x56475541) return; dinero = v[1] < 0 ? 0 : v[1]; enc = v[2] >= 0 && v[2] < NE ? v[2] : 0; for (int i = 0; i < 3; i++) mejor[i] = v[3 + i]; }
