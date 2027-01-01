// La misma partida sin consola: dibuja con el procesador y guarda fotos, sonido y tiempos. Sirve para ver y comprobar juego.c en cualquier Linux (también en un PowerPC simulado).
// Uso: ./pc valde.dat guion.txt carpeta   ·   guion: «segundos lx ly rx ry lt rt BOTONES foto» por línea (BOTONES: letras de abxyLRsk o -)
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdarg.h>
#include <math.h>
#include "juego.h"
#define ANCHO 640
#define ALTO 360
typedef struct { int w, h; uint32_t *p; } Tx; typedef struct { float *v; int nv, ni; uint16_t *i; } Ma;
static Tx tx[600]; static Ma ma[6000]; static int nt, nm, conFoto = 1; static uint32_t px[ANCHO * ALTO]; static float zb[ANCHO * ALTO]; static long mem;
void di(const char *f, ...) { va_list a; va_start(a, f); vprintf(f, a); va_end(a); puts(""); }
void gpu_medidas(int *w, int *h) { *w = ANCHO; *h = ALTO; }
int gpu_textura(int w, int h, const uint32_t *p) { if (w % 32 || h % 32) di("TEXTURA DE MEDIDA RARA %dx%d", w, h); tx[nt] = (Tx){ w, h, malloc(w * h * 4) }; memcpy(tx[nt].p, p, w * h * 4); mem += w * h * 4; return nt++; }
int gpu_malla(const float *v, int nv, const uint16_t *i, int ni) { ma[nm] = (Ma){ malloc(nv * 32), nv, ni, malloc(ni * 2) }; memcpy(ma[nm].v, v, nv * 32); memcpy(ma[nm].i, i, ni * 2); mem += nv * 32 + ni * 2; return nm++; }
typedef struct { float x, y, z, w, l, u, v; } Vt;
static void tri(const Vt *a, const Vt *b, const Vt *c, const Tx *t, int modo) {
  float X[3], Y[3], Z[3], K[3]; const Vt *q[3] = { a, b, c }; for (int i = 0; i < 3; i++) { K[i] = 1 / q[i]->w; X[i] = (q[i]->x * K[i] + 1) * ANCHO / 2; Y[i] = (1 - q[i]->y * K[i]) * ALTO / 2; Z[i] = q[i]->z * K[i]; }
  float ar = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]); if (fabsf(ar) < 1e-6f) return; int x0 = (int)fmaxf(0, floorf(fminf(X[0], fminf(X[1], X[2])))), x1 = (int)fminf(ANCHO - 1, ceilf(fmaxf(X[0], fmaxf(X[1], X[2])))), y0 = (int)fmaxf(0, floorf(fminf(Y[0], fminf(Y[1], Y[2])))), y1 = (int)fminf(ALTO - 1, ceilf(fmaxf(Y[0], fmaxf(Y[1], Y[2])))); ar = 1 / ar;
  for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) { float fx = x + .5f, fy = y + .5f, e1 = ((fx - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (fy - Y[0])) * ar, e2 = ((X[1] - X[0]) * (fy - Y[0]) - (fx - X[0]) * (Y[1] - Y[0])) * ar, e0 = 1 - e1 - e2; if (e0 < 0 || e1 < 0 || e2 < 0) continue; int o = y * ANCHO + x; float z = Z[0] * e0 + Z[1] * e1 + Z[2] * e2; int libre = modo == M_MEZCLA || modo == M_CIELO; if (!libre && z > zb[o]) continue;
    float k = K[0] * e0 + K[1] * e1 + K[2] * e2, l = (a->l * K[0] * e0 + b->l * K[1] * e1 + c->l * K[2] * e2) / k, u = (a->u * K[0] * e0 + b->u * K[1] * e1 + c->u * K[2] * e2) / k, v = (a->v * K[0] * e0 + b->v * K[1] * e1 + c->v * K[2] * e2) / k; int i = (int)floorf(u * t->w) & (t->w - 1), j = (int)floorf(v * t->h) & (t->h - 1); uint32_t p = t->p[j * t->w + i]; float al = (p >> 24) / 255.f; if ((modo & 7) == M_ALFA && al < .5f) continue; if (l < 0) l = 0; float C[3]; for (int s = 0; s < 3; s++) { C[s] = ((p >> (16 - 8 * s)) & 255) * l; if (C[s] > 255) C[s] = 255; } if ((modo & 7) == M_MEZCLA) { for (int s = 0; s < 3; s++) C[s] = C[s] * al + ((px[o] >> (16 - 8 * s)) & 255) * (1 - al); } else if (!libre) zb[o] = z; px[o] = (uint32_t)C[0] << 16 | (uint32_t)C[1] << 8 | (uint32_t)C[2]; } }
static void corta(Vt *a, Vt *b, Vt *c, const Tx *t, int modo) { Vt in[3] = { *a, *b, *c }, o[4]; int n = 0; if (a->x > a->w && b->x > b->w && c->x > c->w) return; if (a->x < -a->w && b->x < -b->w && c->x < -c->w) return; for (int i = 0; i < 3; i++) { Vt *p = in + i, *q = in + (i + 1) % 3; if (p->z > 0) o[n++] = *p; if ((p->z > 0) != (q->z > 0)) { float s = p->z / (p->z - q->z), *f = (float *)p, *g = (float *)q, *h = (float *)(o + n++); for (int k = 0; k < 7; k++) h[k] = f[k] + (g[k] - f[k]) * s; } } for (int i = 2; i < n; i++) tri(o, o + i - 1, o + i, t, modo); }
static Vt pasa(const float *v, const float *m, const float *l) { Vt r; r.x = m[0] * v[0] + m[1] * v[1] + m[2] * v[2] + m[3]; r.y = m[4] * v[0] + m[5] * v[1] + m[6] * v[2] + m[7]; r.z = m[8] * v[0] + m[9] * v[1] + m[10] * v[2] + m[11]; r.w = m[12] * v[0] + m[13] * v[1] + m[14] * v[2] + m[15]; r.l = l ? v[3] * l[0] + v[4] * l[1] + v[5] * l[2] : v[3]; r.u = v[6]; r.v = v[7]; return r; }
void gpu_dibuja(int a, int t, const float *m, const float *l, int modo) { if (!conFoto) return; static Vt *T; if (!T) T = malloc(65536 * sizeof *T); Ma *q = ma + a; for (int i = 0; i < q->nv; i++) T[i] = pasa(q->v + i * 8, m, l); for (int i = 0; i < q->ni; i += 3) corta(T + q->i[i], T + q->i[i + 1], T + q->i[i + 2], tx + t, modo); }
void gpu_suelta(const float *v, int nv, int t, const float *m, int modo) { if (!conFoto) return; for (int i = 0; i < nv; i += 3) { Vt a = pasa(v + i * 8, m, 0), b = pasa(v + i * 8 + 8, m, 0), c = pasa(v + i * 8 + 16, m, 0); if (modo == M_MEZCLA) { a.z = b.z = c.z = .5f; } corta(&a, &b, &c, tx + t, modo); } }
int main(int n, char **v) {
  FILE *f = fopen(v[1], "rb"); fseek(f, 0, SEEK_END); long l = ftell(f); rewind(f); uint8_t *d = malloc(l); if (fread(d, 1, l, f) != (size_t)l) return 1; fclose(f); if (!juego_carga(d, l)) return 2; free(0); di("memoria de video %.1f MB, %d texturas, %d mallas", mem / 1048576., nt, nm);
  f = fopen(v[2], "r"); char s[256], nom[300], bo[16], fo[64]; FILE *w; snprintf(nom, 300, "%s/sonido.raw", v[3]); w = fopen(nom, "wb"); float t, a[6]; int maxd = 0, maxt = 0; double T = 0; static int16_t so[3200];
  while (fgets(s, 256, f)) { if (*s == '#' || sscanf(s, "%f %f %f %f %f %f %f %15s %63s", &t, a, a + 1, a + 2, a + 3, a + 4, a + 5, bo, fo) != 9) continue; Mando m = { a[0], a[1], a[2], a[3], a[4], a[5], 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 }; m.a = !!strchr(bo, 'a'); m.b = !!strchr(bo, 'b'); m.x = !!strchr(bo, 'x'); m.y = !!strchr(bo, 'y'); m.rb = !!strchr(bo, 'R'); m.start = !!strchr(bo, 's'); m.back = !!strchr(bo, 'k'); int k = (int)ceilf(t * 30);
    for (int i = 0; i < k; i++) { juego_paso(&m, 1 / 30.f); T += 1 / 30.; m.y = m.x = m.start = m.back = m.rb = 0; juego_suena(so, 1600); fwrite(so, 4, 1600, w); conFoto = i == k - 1 && *fo != '-'; if (conFoto) { memset(px, 0, sizeof px); for (int q = 0; q < ANCHO * ALTO; q++) zb[q] = 1; } juego_dibuja(); if (j_dibujos > maxd) maxd = j_dibujos; if (j_triangulos > maxt) maxt = j_triangulos; }
    if (*fo != '-') { snprintf(nom, 300, "%s/%s.ppm", v[3], fo); FILE *p = fopen(nom, "wb"); fprintf(p, "P6 %d %d 255\n", ANCHO, ALTO); for (int q = 0; q < ANCHO * ALTO; q++) { uint8_t c[3] = { px[q] >> 16, px[q] >> 8, px[q] }; fwrite(c, 1, 3, p); } fclose(p); di("%s a los %.1f s: %d dibujos, %d triangulos", fo, T, j_dibujos, j_triangulos); } }
  di("lo mas cargado: %d dibujos y %d triangulos", maxd, maxt); fclose(w); return 0; (void)n;
}
