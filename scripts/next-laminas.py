"""Láminas de la pantalla de carga: capturas del propio juego pasadas a cómic (planos de color, tinta y atardecer).
uso: python3 -I scripts/next-laminas.py carpeta_de_capturas   (f*.png fondos; s*.png protagonistas sobre magenta)
Escribe next/carga/f*.webp y s*.webp."""
import sys, os, glob
import numpy as np
from PIL import Image, ImageFilter
DE, A = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'next', 'carga')
hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
RAMPA = [(0, '#120a24'), (.22, '#3a1a52'), (.45, '#a8325e'), (.68, '#f0703a'), (.86, '#ffc061'), (1, '#fff1c8')]
def rampa(v):
    x = [a for a, _ in RAMPA]; C = np.array([hexa(c) for _, c in RAMPA]); return np.stack([np.interp(v, x, C[:, i]) for i in range(3)], -1)
lum = lambda a: (a @ np.array([.3, .59, .11])) / 255
def planos(v, n):  # escalones con el borde algo suave, para que no salgan dientes
    q = v * n; f = np.floor(q); r = q - f; return (f + np.clip((r - .42) / .16, 0, 1)) / n
def tinta(img, alfa=None, grueso=1.0, corte=.055):
    g = np.asarray(img.convert('L').filter(ImageFilter.GaussianBlur(1.1)), float) / 255; e = np.zeros_like(g)
    e[1:-1, 1:-1] = np.hypot(g[1:-1, 2:] - g[1:-1, :-2], g[2:, 1:-1] - g[:-2, 1:-1]); return np.clip((e - corte) / .09, 0, 1) * grueso
def comic(img, mezcla, n):
    s = img
    for r in (5, 5, 3): s = s.filter(ImageFilter.MedianFilter(r))
    a = np.asarray(s.convert('RGB'), float); v = lum(a); lo, hi = np.percentile(v, (1, 99)); v = np.clip((v - lo) / max(.05, hi - lo), 0, 1) ** .92
    p = planos(v, n); gris = lum(a)[..., None] * 255; color = np.clip(gris + (a - gris) * 1.7, 0, 255) * (p / np.maximum(v, .04)).clip(.4, 1.8)[..., None]
    return np.clip(color * (1 - mezcla) + rampa(p) * mezcla, 0, 255), s
for f in sorted(glob.glob(os.path.join(DE, 'f*.png'))):
    img = Image.open(f).convert('RGB').resize((1280, 720), Image.LANCZOS); o, s = comic(img, .62, 6); a = np.asarray(s, float); y = np.linspace(0, 1, 720)[:, None]
    t = tinta(s)[..., None]; o = o * (1 - t * .86) + np.array([18, 10, 34]) * t * .86
    o *= (1 - .3 * np.abs(np.linspace(-1, 1, 1280))[None, :, None] ** 3) * (1 - .35 * (y[..., None] ** 4)); Image.fromarray(o.clip(0, 255).astype('uint8')).save(os.path.join(A, os.path.basename(f)[:-3] + 'webp'), quality=72, method=6)
for f in sorted(glob.glob(os.path.join(DE, 's*.png'))):
    img = Image.open(f).convert('RGB'); a = np.asarray(img, float); d = np.sqrt((((a - np.array([255, 0, 255])) / 255) ** 2).sum(-1)); al = Image.fromarray(((d > .3) * 255).astype('uint8')); x0, y0, x1, y1 = al.getbbox(); img, al = img.crop((x0, y0, x1, y1)), al.crop((x0, y0, x1, y1))
    k = min(700 / img.height, 900 / img.width); tam = (round(img.width * k), round(img.height * k)); fondo = Image.new('RGB', img.size, (20, 12, 30)); img = Image.composite(img, fondo, al).resize(tam, Image.LANCZOS); al = al.resize(tam, Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: min(255, max(0, (v - 96) * 4)))
    o, s = comic(img, .3, 7); t = tinta(s, corte=.04)[..., None]; o = o * (1 - t * .8) + np.array([12, 6, 20]) * t * .8
    # luz de contra, naranja, por un lado
    m = np.asarray(al, float) / 255; der = np.clip(m - np.roll(np.asarray(al.filter(ImageFilter.GaussianBlur(5)), float) / 255, 7, 1), 0, 1)[..., None]; o = o + der * np.array([255, 150, 70]) * .75
    # filo blanco de pegatina
    b = 7; W, H = tam[0] + 2 * b, tam[1] + b; G = Image.new('L', (W, H)); G.paste(al, (b, b)); filo = G.filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(.8)); L = Image.new('RGB', (W, H), (255, 244, 220)); L.paste(Image.fromarray(o.clip(0, 255).astype('uint8')), (b, b), al); L.putalpha(filo)
    L.save(os.path.join(A, os.path.basename(f)[:-3] + 'webp'), quality=76, method=6)
