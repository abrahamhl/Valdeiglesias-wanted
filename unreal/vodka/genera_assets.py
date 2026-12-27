#!/usr/bin/env python3
"""Genera los assets del pack Valdeiglesias Wanted para GTA VI (VODKA + VISE + VI:MP).

- Extrae 16 frases reales en espanol de voz/*.mp3 (tiempos exactos de voz/map.js) -> .opus
- Convierte las 9 canciones de music/*.mp3 -> .opus (< 175 s y < 4 MiB, limite de VISE)
- Exporta modelos 3D .obj (+Z arriba, metros, UVs) desde el Catastro real (unreal/salida/mundo.json)
- Genera texturas PNG de alta resolucion para el HUD DX12 y para vise-textures.asi (.dgtex)

Uso:
    python3 unreal/vodka/genera_assets.py --out <carpeta_destino>
"""

from __future__ import annotations

import argparse
import json
import math
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parents[2]

# Clips exactos de voz/map.js: (nombre_salida, archivo_mp3, inicio_s, duracion_s)
CLIPS_VOZ = [
    ("la_lola_churros", "la_lola.mp3", 37.713, 6.45),
    ("la_lola_rasca", "la_lola.mp3", 2.36, 3.70),
    ("el_buca_durum", "el_buca.mp3", 4.714, 4.60),
    ("el_buca_voiii", "el_buca.mp3", 22.454, 1.55),
    ("oficinista_envio", "el_oficinista.mp3", 11.018, 3.70),
    ("oficinista_bien", "el_oficinista.mp3", 14.978, 6.30),
    ("daperez_exclusiva", "daperez.mp3", 34.318, 6.75),
    ("daperez_directo", "daperez_en_directo.mp3", 0.35, 4.40),
    ("barrilete_barriles", "el_barrilete.mp3", 3.804, 8.20),
    ("barrilete_cana", "el_barrilete.mp3", 0.35, 3.15),
    ("fonsi_pelayos", "fonsi.mp3", 5.095, 8.20),
    ("fonsi_tel", "fonsi_por_telefono.mp3", 0.35, 3.15),
    ("papi_tranki", "papi.mp3", 11.826, 3.55),
    ("furti_mochila", "furti.mp3", 0.35, 6.10),
    ("furti_moto", "furti.mp3", 14.762, 2.70),
    ("dj_mahaki_arriba", "dj_mahaki.mp3", 0.35, 1.85),
    ("dj_mahaki_noche", "dj_mahaki.mp3", 7.672, 2.15),
    ("guardia_alto", "guardia_civil.mp3", 38.735, 3.40),
]

PISTAS_MUSICA = [
    "defiance",
    "crossroads",
    "thugs",
    "syntheticity",
    "now_or_never",
    "retribution",
    "reign_of_anarchy",
    "honky-tonk_villain",
    "daybreak",
]


def run_ffmpeg(args: list[str]) -> None:
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", *args],
        check=True,
    )


def genera_audio(out_root: Path) -> None:
    dir_voz = out_root / "scripts" / "valdeiglesias_audio" / "voz"
    dir_mus = out_root / "scripts" / "valdeiglesias_audio" / "music"
    dir_voz.mkdir(parents=True, exist_ok=True)
    dir_mus.mkdir(parents=True, exist_ok=True)

    for nombre, src_name, inicio, dur in CLIPS_VOZ:
        src = RAIZ / "voz" / src_name
        dst = dir_voz / f"{nombre}.opus"
        run_ffmpeg([
            "-ss", f"{inicio:.3f}",
            "-t", f"{dur:.3f}",
            "-i", str(src),
            "-ac", "1",
            "-ar", "48000",
            "-c:a", "libopus",
            "-b:a", "32k",
            str(dst),
        ])

    for pista in PISTAS_MUSICA:
        src = RAIZ / "music" / f"{pista}.mp3"
        dst = dir_mus / f"{pista}.opus"
        # Limite de VISE vise.audio.play: 3 minutos (180 s) y 4 MiB max
        run_ffmpeg([
            "-i", str(src),
            "-t", "172",
            "-ac", "2",
            "-ar", "48000",
            "-c:a", "libopus",
            "-b:a", "80k",
            str(dst),
        ])


def carga_fuente(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def genera_texturas(out_root: Path) -> None:
    dir_ui = out_root / "scripts" / "valdeiglesias_ui"
    dir_tex = out_root / "assets-rage9" / "textures"
    dir_ui.mkdir(parents=True, exist_ok=True)
    dir_tex.mkdir(parents=True, exist_ok=True)

    # 1. Insignia HUD 256x256 ISMAJAKI.COM
    im = Image.new("RGBA", (256, 256), (16, 16, 22, 245))
    dr = ImageDraw.Draw(im)
    dr.rounded_rectangle([8, 8, 247, 247], radius=34, fill=(18, 17, 24, 255), outline=(255, 210, 63, 255), width=8)
    dr.rounded_rectangle([24, 24, 231, 231], radius=24, outline=(236, 72, 153, 220), width=3)
    dr.text((128, 86), "VW", fill=(255, 210, 63, 255), font=carga_fuente(76), anchor="mm")
    dr.text((128, 160), "ISMAJAKI", fill=(255, 255, 255, 255), font=carga_fuente(34), anchor="mm")
    dr.text((128, 196), ".COM VIP", fill=(236, 72, 153, 255), font=carga_fuente(24), anchor="mm")
    im.save(dir_ui / "ismajaki_badge.png")

    # 2. Valla publicitaria 1024x512 ISMAJAKI.COM
    im2 = Image.new("RGB", (1024, 512), (14, 14, 20))
    dr2 = ImageDraw.Draw(im2)
    for y in range(512):
        t = y / 511.0
        col = (int(16 + 26 * t), int(14 + 10 * t), int(24 + 28 * t))
        dr2.line([(0, y), (1024, y)], fill=col)
    dr2.rectangle([18, 18, 1005, 493], outline=(255, 210, 63), width=10)
    dr2.rectangle([34, 34, 989, 477], outline=(236, 72, 153), width=3)
    dr2.text((512, 118), "VALDEIGLESIAS WANTED", fill=(255, 210, 63), font=carga_fuente(58), anchor="mm")
    dr2.text((512, 245), "ISMAJAKI.COM", fill=(255, 255, 255), font=carga_fuente(112), anchor="mm")
    dr2.text((512, 368), "SAN MARTIN DE VALDEIGLESIAS · EDICION RTX 3060", fill=(236, 72, 153), font=carga_fuente(30), anchor="mm")
    dr2.text((512, 425), "TEMPORADA 1 · PENAS · CARRERAS · MANSION VIP", fill=(210, 214, 224), font=carga_fuente(24), anchor="mm")
    im2.save(dir_tex / "valla_ismajaki.png")

    # 3. Cartel entrada carretera M-501 San Martin de Valdeiglesias
    im3 = Image.new("RGB", (1024, 512), (242, 242, 244))
    dr3 = ImageDraw.Draw(im3)
    dr3.rectangle([0, 0, 1024, 110], fill=(185, 28, 28))
    dr3.rectangle([16, 16, 1007, 495], outline=(20, 20, 24), width=12)
    dr3.text((512, 62), "COMUNIDAD DE MADRID · M-501", fill=(255, 255, 255), font=carga_fuente(38), anchor="mm")
    dr3.text((512, 228), "SAN MARTIN DE", fill=(18, 20, 24), font=carga_fuente(76), anchor="mm")
    dr3.text((512, 326), "VALDEIGLESIAS", fill=(18, 20, 24), font=carga_fuente(86), anchor="mm")
    dr3.text((512, 434), "CASTILLO DE LA CORACERA · PANTANO DE SAN JUAN", fill=(75, 80, 92), font=carga_fuente(28), anchor="mm")
    im3.save(dir_tex / "cartel_san_martin.png")

    # 4. Vinilo / Escudo 1024x1024 ISMAJAKI.COM
    im4 = Image.new("RGB", (1024, 1024), (12, 12, 16))
    dr4 = ImageDraw.Draw(im4)
    for i in range(-1024, 2048, 96):
        dr4.polygon([(i, 0), (i + 34, 0), (i - 480, 1024), (i - 514, 1024)], fill=(26, 22, 14))
    dr4.rectangle([32, 32, 991, 991], outline=(255, 210, 63), width=14)
    dr4.text((512, 370), "ISMAJAKI.COM", fill=(255, 210, 63), font=carga_fuente(116), anchor="mm")
    dr4.text((512, 510), "VALDEIGLESIAS", fill=(255, 255, 255), font=carga_fuente(90), anchor="mm")
    dr4.text((512, 620), "WANTED · CLUB VIP", fill=(236, 72, 153), font=carga_fuente(54), anchor="mm")
    dr4.text((512, 770), "[JAKI]  ·  28680 MADRID", fill=(200, 206, 220), font=carga_fuente(42), anchor="mm")
    im4.save(dir_tex / "vinilo_ismajaki.png")


class ObjBuilder:
    def __init__(self) -> None:
        self.v: list[tuple[float, float, float]] = []
        self.vt: list[tuple[float, float]] = []
        self.faces: list[tuple[str, list[tuple[int, int]]]] = []

    def add_box(self, cx: float, cy: float, z0: float, sx: float, sy: float, sz: float, mat: str) -> None:
        hx, hy = sx * 0.5, sy * 0.5
        z1 = z0 + sz
        pts = [
            (cx - hx, cy - hy, z0), (cx + hx, cy - hy, z0), (cx + hx, cy + hy, z0), (cx - hx, cy + hy, z0),
            (cx - hx, cy - hy, z1), (cx + hx, cy - hy, z1), (cx + hx, cy + hy, z1), (cx - hx, cy + hy, z1),
        ]
        base_v = len(self.v) + 1
        self.v.extend(pts)
        base_vt = len(self.vt) + 1
        self.vt.extend([(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)])
        quads = [
            (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7),
            (4, 5, 6, 7), (3, 2, 1, 0),
        ]
        for a, b, c, d in quads:
            self.faces.append((mat, [(base_v + a, base_vt), (base_v + b, base_vt + 1), (base_v + c, base_vt + 2), (base_v + d, base_vt + 3)]))

    def add_extruded_polygon(self, pts2d: list[tuple[float, float]], z0: float, height: float, mat_wall: str, mat_roof: str) -> None:
        if len(pts2d) < 3:
            return
        # Quitar ultimo punto duplicado si existe
        if math.hypot(pts2d[0][0] - pts2d[-1][0], pts2d[0][1] - pts2d[-1][1]) < 1e-4:
            pts2d = pts2d[:-1]
        n = len(pts2d)
        if n < 3:
            return
        z1 = z0 + height
        base_v = len(self.v) + 1
        for x, y in pts2d:
            self.v.append((x, y, z0))
        for x, y in pts2d:
            self.v.append((x, y, z1))

        base_vt = len(self.vt) + 1
        self.vt.extend([(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)])

        for i in range(n):
            j = (i + 1) % n
            self.faces.append((
                mat_wall,
                [(base_v + i, base_vt), (base_v + j, base_vt + 1), (base_v + n + j, base_vt + 2), (base_v + n + i, base_vt + 3)],
            ))
        # Tapa superior (fan desde centroide)
        cx = sum(p[0] for p in pts2d) / n
        cy = sum(p[1] for p in pts2d) / n
        c_idx = len(self.v) + 1
        self.v.append((cx, cy, z1))
        for i in range(n):
            j = (i + 1) % n
            self.faces.append((mat_roof, [(c_idx, base_vt), (base_v + n + i, base_vt + 1), (base_v + n + j, base_vt + 2)]))

    def write(self, path: Path, comment: str) -> None:
        lines = [f"# {comment}", "# Eje +Z arriba, metros, compatible con VISE stream_prop.py"]
        for x, y, z in self.v:
            lines.append(f"v {x:.4f} {y:.4f} {z:.4f}")
        for u, v in self.vt:
            lines.append(f"vt {u:.4f} {v:.4f}")
        cur_mat = None
        for mat, verts in self.faces:
            if mat != cur_mat:
                lines.append(f"usemtl {mat}")
                cur_mat = mat
            # Triangulacion simple para compatibilidad total con stream_prop.py
            for i in range(1, len(verts) - 1):
                a, b, c = verts[0], verts[i], verts[i + 1]
                lines.append(f"f {a[0]}/{a[1]} {b[0]}/{b[1]} {c[0]}/{c[1]}")
        path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def genera_modelos(out_root: Path) -> None:
    dir_mod = out_root / "assets-rage9" / "models"
    dir_mod.mkdir(parents=True, exist_ok=True)

    mundo = json.loads((RAIZ / "unreal" / "salida" / "mundo.json").read_text(encoding="utf-8"))
    sitios = {s["id"]: s for s in mundo["sitios"]}

    def exporta_monumento(sitio_id: str, radio_m: float, out_name: str, escala: float, titulo: str) -> None:
        s = sitios[sitio_id]
        sx, sz = s["x"], s["z"]
        ob = ObjBuilder()
        encontrados = 0
        for ed in mundo["edificios"]:
            pts = ed["contorno"]
            if not pts:
                continue
            cx = sum(p[0] for p in pts) / len(pts)
            cz = sum(p[1] for p in pts) / len(pts)
            if math.hypot(cx - sx, cz - sz) <= radio_m:
                # Mundo -> OBJ (+Z arriba, +Y norte)
                local_pts = [((p[0] - sx) * escala, (-(p[1] - sz)) * escala) for p in pts]
                altura = max(3.4, ed["plantas"] * 3.4) * escala
                ob.add_extruded_polygon(local_pts, 0.0, altura, "piedra", "tejado")
                encontrados += 1
        if encontrados == 0:
            ob.add_box(0.0, 0.0, 0.0, 12.0 * escala, 12.0 * escala, 10.0 * escala, "piedra")
        ob.write(dir_mod / out_name, f"{titulo} ({encontrados} piezas reales del Catastro)")

    exporta_monumento("castillo", 32.0, "castillo_coracera.obj", 1.0, "Castillo de la Coracera")
    exporta_monumento("iglesia", 34.0, "iglesia_san_martin.obj", 1.0, "Iglesia de San Martin de Tours")

    # Valla ISMAJAKI.COM (6m x 3m sobre dos pilares)
    valla = ObjBuilder()
    valla.add_box(-2.2, 0.0, 0.0, 0.25, 0.25, 2.2, "soporte")
    valla.add_box(2.2, 0.0, 0.0, 0.25, 0.25, 2.2, "soporte")
    valla.add_box(0.0, 0.0, 2.1, 6.2, 0.30, 3.2, "marco")
    valla.add_box(0.0, 0.16, 2.2, 5.9, 0.04, 2.95, "panel")
    valla.write(dir_mod / "cartel_ismajaki.obj", "Valla VIP ISMAJAKI.COM (6m x 3m)")

    # Cartel carretera entrada San Martin de Valdeiglesias
    cartel = ObjBuilder()
    cartel.add_box(-1.3, 0.0, 0.0, 0.12, 0.12, 2.0, "poste")
    cartel.add_box(1.3, 0.0, 0.0, 0.12, 0.12, 2.0, "poste")
    cartel.add_box(0.0, 0.0, 1.65, 3.2, 0.08, 1.5, "panel")
    cartel.write(dir_mod / "cartel_san_martin.obj", "Cartel M-501 San Martin de Valdeiglesias")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True, help="Carpeta de salida del paquete VODKA/VISE")
    args = ap.parse_args()
    out_root = Path(args.out).resolve()
    out_root.mkdir(parents=True, exist_ok=True)
    genera_audio(out_root)
    genera_texturas(out_root)
    genera_modelos(out_root)
    print(f"Assets generados en {out_root}")


if __name__ == "__main__":
    main()
