// La parte de Valdeiglesias Wanted que habla con la Xbox 360: pantalla, mando, sonido y memoria USB, con la biblioteca libre libxenon.
#include <stdio.h>
#include <stdlib.h>
#include <malloc.h>
#include <string.h>
#include <stdarg.h>
#include <xenos/xe.h>
#include <xenos/xenos.h>
#include <xenos/edram.h>
#include <console/console.h>
#include <input/input.h>
#include <usb/usbmain.h>
#include <diskio/ata.h>
#include <libfat/fat.h>
#include <xenon_sound/sound.h>
#include <xenon_soc/xenon_power.h>
#include <xenon_smc/xenon_smc.h>
#include <ppc/timebase.h>
#include <time/time.h>
#include "juego.h"
#include "sombras.h" // los dos sombreadores ya traducidos que trae el ejemplo libre «cube» de libxenon

static struct XenosDevice xeD, *xe = &xeD; static struct XenosShader *sp, *sv; static struct XenosSurface *fb, *tx[600]; static int ntx, nma;
typedef struct { struct XenosVertexBuffer *vb; struct XenosIndexBuffer *ib; int ov, oi, nv, tri; } Ma; static Ma ma[6000];
#define TROZO (8 << 20)
static struct XenosVertexBuffer *vb; static struct XenosIndexBuffer *ib; static int uv = TROZO, ui = TROZO; // las mallas van seguidas en trozos de 8 MB
static struct XenosVertexBuffer *su; static int us; // triángulos sueltos del fotograma
#define SUELTO (1 << 20)
void di(const char *f, ...) { va_list a; va_start(a, f); vprintf(f, a); va_end(a); printf("\n"); }
void gpu_medidas(int *w, int *h) { *w = fb->width; *h = fb->height; if (*w * 10 < *h * 15) *w = *h * 16 / 9; }
int gpu_textura(int w, int h, const uint32_t *p) { struct XenosSurface *t = Xe_CreateTexture(xe, w, h, 1, XE_FMT_8888 | XE_FMT_ARGB, 0); uint8_t *d = Xe_Surface_LockRect(xe, t, 0, 0, 0, 0, XE_LOCK_WRITE); for (int y = 0; y < h; y++) memcpy(d + y * t->wpitch, p + y * w, w * 4); Xe_Surface_Unlock(xe, t); tx[ntx] = t; return ntx++; }
int gpu_malla(const float *v, int nv, const uint16_t *i, int ni) {
  int bv = nv * 32, bi = (ni * 2 + 31) & ~31; if (uv + bv > TROZO) { vb = Xe_CreateVertexBuffer(xe, TROZO); uv = 0; } if (ui + bi > TROZO) { ib = Xe_CreateIndexBuffer(xe, TROZO, XE_FMT_INDEX16); ui = 0; }
  void *q = Xe_VB_Lock(xe, vb, uv, bv, XE_LOCK_WRITE); memcpy(q, v, bv); Xe_VB_Unlock(xe, vb); q = Xe_IB_Lock(xe, ib, ui, ni * 2, XE_LOCK_WRITE); memcpy(q, i, ni * 2); Xe_IB_Unlock(xe, ib);
  ma[nma] = (Ma){ vb, ib, uv, ui / 2, nv, ni / 3 }; uv += bv; ui += bi; return nma++;
}
static void modo(int m) { static int antes = -1; if (m == -1) { antes = -1; return; } if (m == antes) return; antes = m; int k = m & 7, mezcla = k == M_MEZCLA, libre = m == M_MEZCLA || k == M_CIELO; Xe_SetZEnable(xe, !libre); Xe_SetZWrite(xe, !libre && !mezcla); Xe_SetZFunc(xe, XE_CMP_LESSEQUAL); Xe_SetAlphaTestEnable(xe, k == M_ALFA); Xe_SetAlphaFunc(xe, XE_CMP_GREATER); Xe_SetAlphaRef(xe, .5f); if (mezcla) Xe_SetBlendControl(xe, XE_BLEND_SRCALPHA, XE_BLENDOP_ADD, XE_BLEND_INVSRCALPHA, XE_BLEND_SRCALPHA, XE_BLENDOP_ADD, XE_BLEND_INVSRCALPHA); else Xe_SetBlendControl(xe, XE_BLEND_ONE, XE_BLENDOP_ADD, XE_BLEND_ZERO, XE_BLEND_ONE, XE_BLENDOP_ADD, XE_BLEND_ZERO); }
void gpu_dibuja(int a, int t, const float *m, const float *l, int md) { Ma *q = ma + a; modo(md); Xe_SetVertexShaderConstantF(xe, 0, m, 4); Xe_SetPixelShaderConstantF(xe, 0, l, 1); Xe_SetTexture(xe, 0, tx[t]); Xe_SetStreamSource(xe, 0, q->vb, q->ov, 32); Xe_SetIndices(xe, q->ib); for (int o = 0; o < q->tri; o += 21000) Xe_DrawIndexedPrimitive(xe, XE_PRIMTYPE_TRIANGLELIST, 0, 0, q->nv, q->oi + o * 3, q->tri - o > 21000 ? 21000 : q->tri - o); } // la tarjeta admite 65.535 indices por vez
void gpu_suelta(const float *v, int nv, int t, const float *m, int md) { static const float U[4] = { 1, 0, 0, 0 }; int b = nv * 32; if (us + b > SUELTO) return; void *q = Xe_VB_Lock(xe, su, us, b, XE_LOCK_WRITE); memcpy(q, v, b); Xe_VB_Unlock(xe, su); modo(md); Xe_SetVertexShaderConstantF(xe, 0, m, 4); Xe_SetPixelShaderConstantF(xe, 0, U, 1); Xe_SetTexture(xe, 0, tx[t]); Xe_SetStreamSource(xe, 0, su, us, 32); Xe_DrawPrimitive(xe, XE_PRIMTYPE_TRIANGLELIST, 0, nv / 3); us += b; }

static float eje(int v) { float f = v / 32767.f; return f < -1 ? -1 : f; }
static void mando(Mando *m) { struct controller_data_s d; memset(m, 0, sizeof *m); for (int p = 0; p < 4; p++) { memset(&d, 0, sizeof d); if (!get_controller_data(&d, p)) continue; if (eje(abs(d.s1_x)) + eje(abs(d.s1_y)) > .2f) { m->lx = eje(d.s1_x); m->ly = eje(d.s1_y); } if (eje(abs(d.s2_x)) + eje(abs(d.s2_y)) > .2f) { m->rx = eje(d.s2_x); m->ry = eje(d.s2_y); } if (d.lt) m->lt = d.lt / 255.f; if (d.rt) m->rt = d.rt / 255.f; m->a |= d.a; m->b |= d.b; m->x |= d.x; m->y |= d.y; m->lb |= d.lb; m->rb |= d.rb; m->start |= d.start; m->back |= d.back; m->up |= d.up; m->down |= d.down; m->left |= d.left; m->right |= d.right; } }
static char donde[32]; static FILE *busca(void) { static const char *K[] = { "uda:/valdeiglesias/", "uda:/", "sda:/valdeiglesias/", "sda:/" }; char n[64]; for (int i = 0; i < 4; i++) { snprintf(n, sizeof n, "%svalde.dat", K[i]); FILE *f = fopen(n, "rb"); if (f) { strcpy(donde, K[i]); return f; } } return 0; }
static void para(const char *q) { di("\n  %s\n\n  Apaga la consola con su boton.", q); for (;;) usb_do_poll(); }

int main(void) {
  xenos_init(VIDEO_MODE_AUTO); console_init(); xenon_make_it_faster(XENON_SPEED_FULL); di("\n  VALDEIGLESIAS WANTED para Xbox 360\n\n  Buscando la memoria USB..."); usb_init(); usb_do_poll(); xenon_ata_init();
  FILE *f = 0; for (int i = 0; i < 12 && !f; i++) { for (int k = 0; k < 50; k++) { usb_do_poll(); mdelay(10); } fatInitDefault(); f = busca(); } if (!f) para("No encuentro valde.dat. Tiene que estar en la carpeta valdeiglesias de la memoria USB (FAT32).");
  fseek(f, 0, SEEK_END); long l = ftell(f); rewind(f); uint8_t *d = memalign(128, l); if (!d) para("No cabe en la memoria."); long q = 0; int pc = -1; while (q < l) { long n = fread(d + q, 1, l - q > 1 << 20 ? 1 << 20 : l - q, f); if (n <= 0) para("La memoria USB ha fallado al leer valde.dat. Copialo otra vez."); q += n; usb_do_poll(); int p = (int)(q / (l / 100 + 1)) / 10; if (p != pc) { pc = p; di("  Cargando el pueblo... %d %%", p * 10); } } fclose(f);
  Xe_Init(xe); fb = Xe_GetFramebufferSurface(xe); Xe_SetRenderTarget(xe, fb); static const struct XenosVBFFormat vbf = { 3, { { XE_USAGE_POSITION, 0, XE_TYPE_FLOAT3 }, { XE_USAGE_NORMAL, 0, XE_TYPE_FLOAT3 }, { XE_USAGE_TEXCOORD, 0, XE_TYPE_FLOAT2 } } };
  sp = Xe_LoadShaderFromMemory(xe, sombra_ps); Xe_InstantiateShader(xe, sp, 0); sv = Xe_LoadShaderFromMemory(xe, sombra_vs); Xe_InstantiateShader(xe, sv, 0); Xe_ShaderApplyVFetchPatches(xe, sv, 0, &vbf); su = Xe_CreateVertexBuffer(xe, SUELTO);
  di("  Montando las calles..."); if (!juego_carga(d, l)) para("valde.dat no vale."); { char n[64]; uint8_t b[64]; snprintf(n, sizeof n, "%spartida.bin", donde); if ((f = fopen(n, "rb"))) { int k = fread(b, 1, 64, f); juego_lee(b, k); fclose(f); } }
  xenon_sound_init(); edram_init(xe); console_close(); static const float ID[16] = { 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 }; static int16_t so[4096 * 2]; static uint8_t g0[64], g1[64]; juego_guarda(g0, 64); uint64_t antes = mftb(); float vib = 0, tg = 0;
  for (;;) {
    usb_do_poll(); Mando m; mando(&m); uint64_t ya = mftb(); float dt = (float)((double)(ya - antes) / PPC_TIMEBASE_FREQ); antes = ya; juego_paso(&m, dt);
    if (j_vibra != vib) { vib = j_vibra; uint8_t v = (uint8_t)(vib * 200); for (int p = 0; p < 4; p++) set_controller_rumble(p, v, v / 2); }
    int falta = 48000 * 4 / 14 - xenon_sound_get_unplayed(), libre = xenon_sound_get_free(); if (falta > libre) falta = libre; if (falta > (int)sizeof so) falta = sizeof so; falta &= ~255; if (falta > 0) { juego_suena(so, falta / 4); xenon_sound_submit(so, falta); }
    us = 0; Xe_InvalidateState(xe); modo(-1); Xe_SetCullMode(xe, XE_CULL_NONE); Xe_SetShader(xe, SHADER_TYPE_PIXEL, sp, 0); Xe_SetShader(xe, SHADER_TYPE_VERTEX, sv, 0); Xe_SetVertexShaderConstantF(xe, 4, ID, 4); Xe_SetClearColor(xe, 0xffc8dce6); juego_dibuja(); Xe_Resolve(xe); Xe_Sync(xe);
    tg += dt; if (tg > 3) { tg = 0; juego_guarda(g1, 64); if (memcmp(g0, g1, 64)) { memcpy(g0, g1, 64); char n[64]; snprintf(n, sizeof n, "%spartida.bin", donde); if ((f = fopen(n, "wb"))) { fwrite(g1, 1, 32, f); fclose(f); } } }
  }
}
