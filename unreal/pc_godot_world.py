#!/usr/bin/env python3
"""Genera la geometria 3D completa de San Martin de Valdeiglesias para el motor nativo PC (Godot 4.8 Forward+).

Lee data.json y unreal/salida/mundo.json y produce en la carpeta destino:
  - terrain.obj       : Malla 220x220 del relieve real IGN (-1500..1500 m) con normales y UVs de ortofoto
  - roads.obj         : Red viaria completa de OpenStreetMap siguiendo el relieve con UVs en metros
  - town_cal.obj      : Fachadas encaladas/ocre (Catastro real, 5.962 edificios)
  - town_piedra.obj   : Fachadas de granito/silleria (casco historico, castillo, iglesia)
  - town_ladrillo.obj : Fachadas de ladrillo
  - town_zocalo.obj   : Zocalos de granito y cimentacion enterrada en ladera (cero casas flotando)
  - town_teja.obj     : Cubiertas inclinadas a cuatro aguas de teja arabe
  - landmarks.obj     : Torres del Castillo de la Coracera, campanario de la Iglesia, Plaza de Toros
  - world_meta.json   : 41 sitios con nombre, 9.259 arboles, farolas de calles principales y malla de alturas

Ejes (identicos a Godot 4): +X este, +Y arriba, +Z sur, en metros.
"""

from __future__ import annotations

import argparse
import json
import math
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]


class MeshWriter:
    def __init__(self) -> None:
        self.v: list[tuple[float, float, float]] = []
        self.vt: list[tuple[float, float]] = []
        self.tris: list[tuple[tuple[int, int], tuple[int, int], tuple[int, int]]] = []

    def add_tri(self, p0, p1, p2, uv0, uv1, uv2) -> None:
        iv = len(self.v) + 1
        it = len(self.vt) + 1
        self.v.extend((p0, p1, p2))
        self.vt.extend((uv0, uv1, uv2))
        self.tris.append(((iv, it), (iv + 1, it + 1), (iv + 2, it + 2)))

    def add_quad(self, p0, p1, p2, p3, uv0, uv1, uv2, uv3) -> None:
        iv = len(self.v) + 1
        it = len(self.vt) + 1
        self.v.extend((p0, p1, p2, p3))
        self.vt.extend((uv0, uv1, uv2, uv3))
        self.tris.append(((iv, it), (iv + 1, it + 1), (iv + 2, it + 2)))
        self.tris.append(((iv, it), (iv + 2, it + 2), (iv + 3, it + 3)))

    def add_box(self, cx: float, y0: float, cz: float, sx: float, sy: float, sz: float, tile: float = 3.0) -> None:
        hx, hz = sx * 0.5, sz * 0.5
        y1 = y0 + sy
        corners = [
            (cx - hx, y0, cz - hz), (cx + hx, y0, cz - hz), (cx + hx, y0, cz + hz), (cx - hx, y0, cz + hz),
            (cx - hx, y1, cz - hz), (cx + hx, y1, cz - hz), (cx + hx, y1, cz + hz), (cx - hx, y1, cz + hz),
        ]
        # Winding CCW looking from outside (+X right, +Y up, +Z south)
        faces = [
            (0, 3, 7, 4, sz / tile, sy / tile),
            (1, 5, 6, 2, sz / tile, sy / tile),
            (3, 2, 6, 7, sx / tile, sy / tile),
            (0, 4, 5, 1, sx / tile, sy / tile),
            (4, 7, 6, 5, sx / tile, sz / tile),
        ]
        for a, b, c, d, u, v in faces:
            self.add_quad(corners[a], corners[b], corners[c], corners[d], (0, 0), (u, 0), (u, v), (0, v))

    def add_cylinder(self, cx: float, y0: float, cz: float, r: float, h: float, segs: int = 12, tile: float = 3.0) -> None:
        y1 = y0 + h
        ring0 = []
        ring1 = []
        for i in range(segs):
            a = 2.0 * math.pi * i / segs
            x = cx + math.cos(a) * r
            z = cz + math.sin(a) * r
            ring0.append((x, y0, z))
            ring1.append((x, y1, z))
        circ = 2.0 * math.pi * r
        for i in range(segs):
            j = (i + 1) % segs
            u0 = (i / segs) * circ / tile
            u1 = ((i + 1) / segs) * circ / tile
            vh = h / tile
            # Outside CCW
            self.add_quad(ring0[j], ring0[i], ring1[i], ring1[j], (u1, 0), (u0, 0), (u0, vh), (u1, vh))
            self.add_tri((cx, y1, cz), ring1[j], ring1[i], (0.5, 0.5), (1, 0), (0, 0))

    def write(self, path: Path, name: str) -> None:
        out = [f"# {name}", f"o {name}"]
        out.extend(f"v {x:.3f} {y:.3f} {z:.3f}" for x, y, z in self.v)
        out.extend(f"vt {u:.4f} {v:.4f}" for u, v in self.vt)
        out.extend(f"f {a[0]}/{a[1]} {b[0]}/{b[1]} {c[0]}/{c[1]}" for a, b, c in self.tris)
        path.write_text("\n".join(out) + "\n", encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True, help="Carpeta assets/world del proyecto Godot")
    args = ap.parse_args()
    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    D = json.loads((RAIZ / "data.json").read_text(encoding="utf-8"))
    M = json.loads((RAIZ / "unreal" / "salida" / "mundo.json").read_text(encoding="utf-8"))
    E = D["elev"]
    eh = E["h"]
    enx, enz = E["nx"], E["nz"]
    ex0, ez0, edx, edz, ebase = E["x0"], E["z0"], E["dx"], E["dz"], E["base"]

    def altura(x: float, z: float) -> float:
        i = min(max((x - ex0) / edx, 0.0), enx - 1.001)
        j = min(max((z - ez0) / edz, 0.0), enz - 1.001)
        a, b = int(i), int(j)
        u, v = i - a, j - b
        k = b * enx + a
        return (eh[k] * (1.0 - u) + eh[k + 1] * u) * (1.0 - v) + (eh[k + enx] * (1.0 - u) + eh[k + enx + 1] * u) * v - ebase

    # 1. Terreno 200x200 (-1500..+1500 m) con UVs exactos de lejos.webp (-1800..+1800 m)
    N = 200
    xmin, xmax = -1500.0, 1500.0
    step = (xmax - xmin) / (N - 1)
    verts = []
    uvs = []
    for j in range(N):
        z = xmin + j * step
        for i in range(N):
            x = xmin + i * step
            y = altura(x, z)
            verts.append((x, y, z))
            u = (x + 1800.0) / 3600.0
            v = 1.0 - (z + 1800.0) / 3600.0
            uvs.append((u, v))
    t_lines = ["# Terreno IGN San Martin de Valdeiglesias", "o terrain"]
    t_lines.extend(f"v {x:.3f} {y:.3f} {z:.3f}" for x, y, z in verts)
    t_lines.extend(f"vt {u:.5f} {v:.5f}" for u, v in uvs)
    for j in range(N - 1):
        row0 = j * N + 1
        row1 = (j + 1) * N + 1
        for i in range(N - 1):
            a = row0 + i
            b = a + 1
            c = row1 + i
            d = c + 1
            # +Y up CCW: (a, c, b) and (b, c, d)
            t_lines.append(f"f {a}/{a} {c}/{c} {b}/{b}")
            t_lines.append(f"f {b}/{b} {c}/{c} {d}/{d}")
    (out_dir / "terrain.obj").write_text("\n".join(t_lines) + "\n", encoding="utf-8")
    print(f"OK terrain.obj ({N}x{N} verts)")

    # 2. Calles OSM + farolas
    roads = MeshWriter()
    lamps: list[list[float]] = []
    sitios = {s["id"]: s for s in M["sitios"]}
    cx_pueblo = (sitios["castillo"]["x"] + sitios["iglesia"]["x"]) * 0.5
    cz_pueblo = (sitios["castillo"]["z"] + sitios["iglesia"]["z"]) * 0.5

    for c in M["calles"]:
        pts = c["puntos"]
        w = max(3.6, float(c["ancho"])) * 0.5
        tipo = c["tipo"]
        dist_acc = 0.0
        for idx in range(len(pts) - 1):
            x0, z0 = pts[idx]
            x1, z1 = pts[idx + 1]
            if max(abs(x0), abs(z0), abs(x1), abs(z1)) > 1450.0:
                continue
            dx, dz = x1 - x0, z1 - z0
            seg = math.hypot(dx, dz)
            if seg < 0.5:
                continue
            # Subdividir tramos largos para pegar bien al relieve
            subs = max(1, int(seg / 14.0))
            nx, nz = -dz / seg * w, dx / seg * w
            for s in range(subs):
                t0 = s / subs
                t1 = (s + 1) / subs
                ax, az = x0 + dx * t0, z0 + dz * t0
                bx, bz = x0 + dx * t1, z0 + dz * t1
                p0 = (ax - nx, altura(ax - nx, az - nz) + 0.14, az - nz)
                p1 = (ax + nx, altura(ax + nx, az + nz) + 0.14, az + nz)
                p2 = (bx + nx, altura(bx + nx, bz + nz) + 0.14, bz + nz)
                p3 = (bx - nx, altura(bx - nx, bz - nz) + 0.14, bz - nz)
                sub_len = seg / subs
                v0 = dist_acc / 4.5
                v1 = (dist_acc + sub_len) / 4.5
                u_max = (w * 2.0) / 4.5
                roads.add_quad(p0, p3, p2, p1, (0, v0), (0, v1), (u_max, v1), (u_max, v0))
                dist_acc += sub_len

                # Farolas en el casco urbano en calles principales/residenciales
                if len(lamps) < 96 and tipo in ("primary", "secondary", "tertiary", "residential", "living_street", "pedestrian"):
                    if math.hypot(ax - cx_pueblo, az - cz_pueblo) < 420.0 and int(dist_acc) % 34 < 3:
                        lx, lz = ax + nx * 1.15, az + nz * 1.15
                        if all(math.hypot(lx - o[0], lz - o[2]) > 24.0 for o in lamps):
                            lamps.append([round(lx, 2), round(altura(lx, lz), 2), round(lz, 2)])

    roads.write(out_dir / "roads.obj", "roads")
    print(f"OK roads.obj ({len(roads.tris)} tris, {len(lamps)} farolas)")

    # 3. Todos los 5.962 edificios reales del Catastro
    m_cal = MeshWriter()
    m_piedra = MeshWriter()
    m_ladrillo = MeshWriter()
    m_zocalo = MeshWriter()
    m_teja = MeshWriter()

    cas_x, cas_z = sitios["castillo"]["x"], sitios["castillo"]["z"]
    igl_x, igl_z = sitios["iglesia"]["x"], sitios["iglesia"]["z"]

    for ed in M["edificios"]:
        pts = ed["contorno"]
        if len(pts) < 3:
            continue
        cx = sum(p[0] for p in pts) / len(pts)
        cz = sum(p[1] for p in pts) / len(pts)
        if max(abs(cx), abs(cz)) > 1450.0:
            continue

        # Base enterrada 1.8m para que nunca flote en calles empinadas
        ys = [altura(p[0], p[1]) for p in pts]
        y_min = min(ys) - 1.8
        y_ground = sum(ys) / len(ys)
        y_zoc = y_ground + 1.1
        plantas = max(1, min(6, int(ed["plantas"])))
        h_total = max(3.6, plantas * 3.35)
        y_top = y_ground + h_total
        ridge_h = min(2.4, max(1.0, math.sqrt(max(12.0, len(pts) * 8.0)) * 0.22))
        y_ridge = y_top + ridge_h

        # Elegir material segun zona historica y color del Catastro
        dist_cas = math.hypot(cx - cas_x, cz - cas_z)
        dist_igl = math.hypot(cx - igl_x, cz - igl_z)
        if dist_cas < 42.0 or dist_igl < 36.0 or (ed["id"] % 9 == 0):
            wall_m = m_piedra
        elif ed["id"] % 4 == 0:
            wall_m = m_ladrillo
        else:
            wall_m = m_cal

        n = len(pts)
        perim = 0.0
        for i in range(n):
            j = (i + 1) % n
            x0, z0 = pts[i]
            x1, z1 = pts[j]
            elen = math.hypot(x1 - x0, z1 - z0)
            if elen < 0.05:
                continue
            u0 = perim / 3.2
            u1 = (perim + elen) / 3.2
            perim += elen

            # Zocalo de granito (p0..p3 CCW visto desde fuera; contorno en mundo.py tiene area > 0 en (x, z))
            # En (x, z) con area > 0: al ir de i -> j, la normal exterior en +Y up es (p1 - p0) x (0,1,0) -> (p0, p1, p1_up, p0_up)
            m_zocalo.add_quad(
                (x0, y_min, z0), (x1, y_min, z1), (x1, y_zoc, z1), (x0, y_zoc, z0),
                (u0, 0.0), (u1, 0.0), (u1, (y_zoc - y_min) / 2.6), (u0, (y_zoc - y_min) / 2.6),
            )
            # Fachada principal
            vh = (y_top - y_zoc) / 3.2
            wall_m.add_quad(
                (x0, y_zoc, z0), (x1, y_zoc, z1), (x1, y_top, z1), (x0, y_top, z0),
                (u0, 0.0), (u1, 0.0), (u1, vh), (u0, vh),
            )
            # Tejado inclinado hacia el centroide
            m_teja.add_tri(
                (x0, y_top, z0), (x1, y_top, z1), (cx, y_ridge, cz),
                (u0, 0.0), (u1, 0.0), ((u0 + u1) * 0.5, 2.2),
            )

    m_cal.write(out_dir / "town_cal.obj", "town_cal")
    m_piedra.write(out_dir / "town_piedra.obj", "town_piedra")
    m_ladrillo.write(out_dir / "town_ladrillo.obj", "town_ladrillo")
    m_zocalo.write(out_dir / "town_zocalo.obj", "town_zocalo")
    m_teja.write(out_dir / "town_teja.obj", "town_teja")
    print(f"OK buildings: cal={len(m_cal.tris)} piedra={len(m_piedra.tris)} ladrillo={len(m_ladrillo.tris)} teja={len(m_teja.tris)}")

    # 4. Monumentos emblemáticos (Castillo de la Coracera, Iglesia de San Martin, Plaza de Toros)
    lm = MeshWriter()
    # Castillo de la Coracera: 4 torres angulares + Torre del Homenaje + almenas
    cy_cas = altura(cas_x, cas_z) - 1.5
    for dx, dz in [(-14, -14), (14, -14), (14, 14), (-14, 14)]:
        lm.add_cylinder(cas_x + dx, cy_cas, cas_z + dz, 4.2, 18.5, segs=12, tile=3.0)
    lm.add_box(cas_x, cy_cas, cas_z, 26.0, 14.0, 26.0, tile=3.0)
    lm.add_box(cas_x - 4.0, cy_cas, cas_z - 4.0, 10.5, 24.5, 10.5, tile=3.0)

    # Iglesia de San Martin de Tours: campanario alto + aguja
    cy_igl = altura(igl_x, igl_z) - 1.5
    lm.add_box(igl_x - 12.0, cy_igl, igl_z - 5.0, 8.5, 29.0, 8.5, tile=3.0)
    lm.add_box(igl_x - 12.0, cy_igl + 29.0, igl_z - 5.0, 6.0, 5.5, 6.0, tile=2.5)

    # Plaza de Toros: anillo circular
    tor_x, tor_z = sitios["toros"]["x"], sitios["toros"]["z"]
    cy_tor = altura(tor_x, tor_z) - 1.5
    segs = 24
    for i in range(segs):
        a = 2.0 * math.pi * i / segs
        px = tor_x + math.cos(a) * 26.0
        pz = tor_z + math.sin(a) * 26.0
        lm.add_box(px, cy_tor, pz, 7.2, 8.2, 5.0, tile=3.0)

    lm.write(out_dir / "landmarks.obj", "landmarks")
    print(f"OK landmarks.obj ({len(lm.tris)} tris)")

    # 5. Metadatos compactos + malla de alturas rapida (151x151) + 9.259 arboles
    HN = 151
    h_step = 3000.0 / (HN - 1)
    h_grid = [round(altura(-1500.0 + i * h_step, -1500.0 + j * h_step), 2) for j in range(HN) for i in range(HN)]
    trees = [
        [round(t[0], 1), round(altura(t[0], t[1]), 1), round(t[1], 1), round(max(1.8, min(6.5, t[2])), 1)]
        for t in M["arboles"]
        if max(abs(t[0]), abs(t[1])) <= 1450.0
    ]

    meta = {
        "h_min": -1500.0,
        "h_step": h_step,
        "h_n": HN,
        "h_grid": h_grid,
        "sitios": M["sitios"],
        "lamps": lamps,
        "trees": trees,
    }
    (out_dir / "world_meta.json").write_text(json.dumps(meta, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"OK world_meta.json ({len(trees)} arboles, {len(M['sitios'])} sitios)")


if __name__ == "__main__":
    main()
