#!/usr/bin/env python3
"""Convierte capturas del juego en láminas de cómic para la pantalla de carga.

uso: python3 scripts/next-escenas.py carpeta_de_capturas carpeta_de_salida
Cada captura .png (1280x720) sale como .webp de 1120x630. Necesita Pillow y numpy.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageEnhance, ImageFilter

ANCHO, ALTO = 1120, 630


def lamina(im):
    im = im.convert('RGB').resize((ANCHO, ALTO), Image.LANCZOS)
    # pincelada: manchas de color planas en vez de grano de textura
    plano = im.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.ModeFilter(7)).filter(ImageFilter.SMOOTH)
    a = np.asarray(plano, np.float32) / 255
    luz = a @ np.array([.3, .59, .11], np.float32)
    lo, hi = np.percentile(luz, 1), np.percentile(luz, 99)
    nueva = np.clip((luz - lo) / max(.05, hi - lo), 0, 1) ** .82
    # seis escalones de luz con el borde suave
    n = 6
    q = nueva * n
    e = np.floor(q)
    nueva = (e + np.clip((q - e - .5) * 3.2 + .5, 0, 1)) / n
    a *= ((.12 + nueva * .9) / np.maximum(luz, .04))[..., None]
    # sombras moradas y luces cálidas, como el resto de la pantalla de carga
    k = np.clip(nueva, 0, 1)[..., None]
    a = a * (1 - .2 * (1 - k)) + np.array([.2, .09, .33], np.float32) * .26 * (1 - k)
    a *= 1 + (np.array([1.08, 1.0, .88], np.float32) - 1) * k
    im2 = ImageEnhance.Color(Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8'))).enhance(1.42)
    # tinta: solo los contornos que mandan
    g = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(1.3)), np.float32)
    gy, gx = np.gradient(g)
    t = np.clip((np.hypot(gx, gy) - 7) / 15, 0, 1)
    tinta = Image.fromarray((255 - t * 205).astype('uint8')).filter(ImageFilter.GaussianBlur(.5))
    return ImageChops.multiply(im2, Image.merge('RGB', (tinta,) * 3))


if __name__ == '__main__':
    ent, sal = map(Path, sys.argv[1:3])
    sal.mkdir(parents=True, exist_ok=True)
    for f in sorted(ent.glob('*.png')):
        o = sal / f'{f.stem}.webp'
        lamina(Image.open(f)).save(o, quality=68, method=6)
        print(o.name, o.stat().st_size // 1024, 'KB')
