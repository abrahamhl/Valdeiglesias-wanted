// Valdeiglesias Wanted para Xbox 360: lo que comparten el juego (juego.c) y cada máquina (consola.c, pc.c).
#ifndef JUEGO_H
#define JUEGO_H
#include <stdint.h>
typedef struct { float lx, ly, rx, ry, lt, rt; int a, b, x, y, lb, rb, start, back, up, down, left, right; } Mando;
enum { M_OPACO = 0, M_ALFA = 1, M_MEZCLA = 2, M_CIELO = 3 };
// lo que pone cada máquina. Vértice: x y z · luz nx nz · u v (8 números). Textura: 0xAARRGGBB en el orden de la máquina
int  gpu_textura(int w, int h, const uint32_t *argb);
int  gpu_malla(const float *v, int nv, const uint16_t *i, int ni);
void gpu_dibuja(int malla, int textura, const float *mvp, const float *luz, int modo);
void gpu_suelta(const float *v, int nv, int textura, const float *mvp, int modo); // triángulos sueltos de este fotograma
void gpu_medidas(int *w, int *h);
void di(const char *fmt, ...);
// lo que pone el juego
int  juego_carga(uint8_t *dat, uint32_t largo);
void juego_paso(const Mando *m, float dt);
void juego_dibuja(void);
void juego_suena(int16_t *estereo, int n); // 48.000 por segundo
int  juego_guarda(uint8_t *b, int max); void juego_lee(const uint8_t *b, int n);
extern int j_dibujos, j_triangulos; extern float j_vibra;
#endif
