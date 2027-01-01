// Las mismas cuentas de conducir que next/fisica.js, next/sonido.js (caja) y next/brio.js, pasadas a C. Si cambias una, cambia la otra: xbox360/prueba-fisica.mjs compara los números.
#ifndef FISICA_H
#define FISICA_H
#include <math.h>
#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif
typedef struct { double x, z, vx, vz, yaw, steer, slope, fw, vol, gir, ag, der, pie, pat, toq, tro; } Coche;
typedef struct { double gas, giro, acc, max, agarre, peso, tira; int mano, fuerte, rueda, aire; } Orden;
typedef struct { double r, corte, p; int m; } Motor;
enum { MO_L6T, MO_V8, MO_V12, MO_L6, MO_L4T };
static inline double lim(double v, double a, double b) { return v < a ? a : v > b ? b : v; }
static inline double mayor(double a, double b) { return a > b ? a : b; }
static inline double menor(double a, double b) { return a < b ? a : b; }
static inline double signo(double v) { return v > 0 ? 1 : v < 0 ? -1 : 0; }
static inline double empuje(double acc) { return menor(acc, 1.75 + 0.175 * acc); }
static inline double punta(double max) { return max <= 20 ? max : 20 + (max - 20) * 0.62; }
static void conduce(Coche *c, const Orden *m, double dt) {
  int n = (int)mayor(1, ceil(dt / 0.012)); double h = dt / n, ag = m->agarre, peso = m->peso;
  if (m->aire) { c->x += c->vx * dt; c->z += c->vz * dt; c->gir *= exp(-1.2 * dt); c->yaw += c->gir * dt; c->vol += (m->giro - c->vol) * menor(1, dt * 6); c->fw = c->vx * sin(c->yaw) + c->vz * cos(c->yaw); return; }
  for (int k = 0; k < n; k++) {
    double f0 = sin(c->yaw), f1 = cos(c->yaw), fw = c->vx * f0 + c->vz * f1, lat = -c->vx * f1 + c->vz * f0, v0 = fabs(fw);
    c->pie += (m->gas - c->pie) * (1 - exp(-(fabs(m->gas) > fabs(c->pie) ? 7 : 14) * h));
    if (m->gas > 0) fw += (fw < -0.5 ? 13 : empuje(m->acc) * m->tira * (1 - 0.3 * (m->fuerte ? c->pat : 0)) * mayor(0, 1 - pow(mayor(0, fw) / m->max, 1.7))) * mayor(0, c->pie) * h;
    else if (m->gas < 0) fw = fw > 0.5 ? mayor(0, fw + menor(0, c->pie) * 11.5 * menor(1, ag) * h) : mayor(fw + m->gas * 5 * h, -8);
    if (m->fuerte) {
      double F = empuje(m->acc) * m->tira * mayor(0, c->pie), sobra = m->gas > 0 && v0 < 22 ? lim((F / (6.1 * menor(1.2, ag)) - 1) * 2.4, 0, 1) * (1 - v0 / 30) : 0, meta = m->rueda ? 1 : sobra;
      c->pat += (meta - c->pat) * (1 - exp(-(meta > c->pat ? 9 : m->gas > 0.3 ? 1.5 : 7) * h));
      if (m->rueda) { fw *= exp(-11 * h); c->pie = 1; }
    } else if (c->pat) c->pat = mayor(0, c->pat - 3 * h);
    fw -= c->slope * 9.8 * 0.55 * h * (m->rueda ? 0 : 1);
    fw *= exp(-(0.022 + (m->gas == 0 ? 0.24 : 0) + (m->mano ? 0.5 : 0)) * h);
    if (m->gas == 0 && fabs(fw) < 0.25 && fabs(c->slope) < 0.12) fw = 0;
    double v = fabs(fw), velVol = fabs(m->giro) < fabs(c->vol) || m->giro * c->vol < 0 ? 13 : 9.5 / (1 + v * 0.022);
    c->vol += (m->giro - c->vol) * (1 - exp(-velVol * h));
    c->toq = m->gas < -0.3 && fw > 11 && fabs(m->giro) > 0.35 ? 0.45 : mayor(0, c->toq - h);
    if (v > 7 && fabs(m->giro) > 0.25 && (m->mano || (m->fuerte && m->gas > 0.5 && (c->toq > 0 || (c->pat > 0.5 && fabs(m->giro) > 0.6))))) c->der = 1;
    else if (c->der > 0) c->der = v < 6 ? 0 : mayor(0, c->der - h * (m->mano ? 0 : m->gas <= 0.05 ? 2.6 : fabs(m->giro) < 0.12 ? 1.9 : 0));
    c->ag += (((m->mano && v > 5) || c->der > 0.35 ? 0 : 1 - 0.45 * (m->fuerte ? c->pat : 0)) - c->ag) * (1 - exp(-(m->mano || c->der > 0.35 ? 14 : 3.2) * h));
    double wMax = menor(v * 0.29, 20 * peso * menor(1.25, ag) / mayor(v, 1)) * (1 + 0.45 * (1 - c->ag)), desliza = v > 3 ? lim(lat / v, -0.9, 0.9) : 0, roza = 1.05 + 0.75 * fabs(m->gas);
    double pide = c->der > 0.35 ? roza * desliza + 4.2 * (c->vol * 0.68 - asin(desliza)) : c->vol * wMax * signo(fw) - desliza * (1.1 + 1.6 * c->ag) * signo(fw);
    if (c->tro > 0) c->tro -= h;
    c->gir += ((m->rueda ? c->vol * 1.9 : pide) - c->gir) * (1 - exp(-(c->tro > 0 ? 2.4 : 11) * h)); c->yaw += c->gir * h;
    { double e = 1.25 * c->ag * c->gir * h * (peso > 1.1 ? .5 : 1); c->x += cos(c->yaw) * e; c->z -= sin(c->yaw) * e; }
    if (c->yaw > M_PI) c->yaw -= 2 * M_PI; else if (c->yaw < -M_PI) c->yaw += 2 * M_PI;
    double g0 = sin(c->yaw), g1 = cos(c->yaw), x = f0 * fw - f1 * lat, z = f1 * fw + f0 * lat; fw = x * g0 + z * g1; lat = -x * g1 + z * g0;
    double antes = fabs(lat); lat *= exp(-(c->der > 0.35 ? roza : (1.5 + 12.5 * c->ag) * menor(1.2, ag)) * h); fw += signo(fw) * (antes - fabs(lat)) * (c->der > 0.35 ? 0.8 * menor(1, antes / (v + 1)) : 0.22 * c->ag * menor(1, antes / (v + 1)));
    c->vx = g0 * fw - g1 * lat; c->vz = g1 * fw + g0 * lat; c->fw = fw; c->x += c->vx * h; c->z += c->vz * h; c->steer = c->vol * (0.14 + 0.4 / (1 + v * 0.1));
  }
}
static const double GENIO[5][5] = { { .46, .1, 1.1, .32, .85 }, { 1.12, .06, 0, 0, 0 }, { .82, .5, 0, 0, 0 }, { .9, .32, 0, 0, 0 }, { .56, .1, .66, .24, 1.5 } };
static inline double fuerza(int id, double r, double p) { const double *G = GENIO[id]; return G[0] + G[1] * lim(r, 0, 1) + G[2] * pow(p, 1.4); }
static inline double sopla(double p, int id, double gas, double r, double dt) { const double *G = GENIO[id]; if (G[2] == 0) return 0; double x = lim((r - G[3] * .45) / G[3], 0, 1), meta = gas > .25 ? x * x * (3 - 2 * x) * lim(gas * 1.15, 0, 1) : 0; return lim(p + (meta - p) * (1 - exp(-(meta > p ? G[4] * (.9 + 7 * p * p + 2.2 * p) : 7) * dt)), 0, 1); }
static double caja(Motor *e, double v, double max, double gas, double dt, double afinado, int mano) {
  static const double MA[] = { .17, .31, .47, .65, .84, 1.08 }; const int N = sizeof MA / sizeof *MA;
#define DE_(m) (900 + v / (MA[m] * max) * 5300)
  e->corte = mayor(0, e->corte - dt);
  if (e->corte == 0) { if (DE_(e->m) > (gas > .1 ? 5900 + 450 * afinado : 4300) && e->m < N - 1) { e->m++; e->corte = .2 - .1 * afinado; } else if (e->m > 0 && DE_(e->m) < 2300) { e->m--; e->corte = .12; } }
  if (afinado > 0 && mano && gas > .6) { int li = e->r > (v < 3 ? 4700 : 6300); double tope = v < 3 ? 5000 : 6600; e->r = menor(tope, e->r + (li ? 900 : 6500) * dt); if (li && e->r >= tope) e->r = tope - 260; return e->r; }
  double meta = lim(v < 1.5 && gas > .1 ? 1500 + gas * 1300 : DE_(e->m), 850, 6600); e->r += (meta - e->r) * (1 - exp(-(e->corte > 0 ? 16 : 11) * dt)); return e->r;
}
#endif
