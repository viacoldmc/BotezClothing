#!/usr/bin/env python3
"""
Recorta las prendas de una lámina (fondo blanco) y las exporta como WebP con
transparencia, una por prenda.

Uso:
  python tools/process-sheet.py LAMINA.png SALIDA/ id:color id:color id:color id:color
(las prendas se asignan de izquierda a derecha)

Imprime por cada prenda: archivo, tamaño y `pivot` (posición horizontal del
gancho, 0-1) para pegarlo en data/products.js (rack.pivot).
"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi


def cutout(rgb):
    a = rgb.astype(np.float32)
    minc = a.min(axis=2)
    # fondo = casi blanco y conectado con el borde (así no se come los brillos internos)
    cand = minc >= 238
    lab, n = ndi.label(cand)
    border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    border = border[border != 0]
    bg = np.isin(lab, border)
    # huecos de blanco puro encerrados (p. ej. entre los tirantes de un vestido y el colgador)
    lab2, n2 = ndi.label(minc >= 246)
    if n2:
        a2 = ndi.sum(minc >= 246, lab2, np.arange(1, n2 + 1))
        bg |= np.isin(lab2, [i + 1 for i, a in enumerate(a2) if a > 250])
    # alfa suave solo cerca del borde del fondo
    near = ndi.binary_dilation(bg, iterations=3)
    soft = np.clip((255.0 - minc) / 28.0, 0, 1)
    alpha = np.where(bg, 0.0, 1.0)
    edge = near & ~bg
    alpha[edge] = np.maximum(soft[edge], 0.0)
    alpha = np.where(bg, 0.0, alpha)
    # des-contaminar el color del borde (quitar el halo blanco)
    out = a.copy()
    e = edge & (alpha > 0.02)
    af = alpha[..., None]
    dec = (a - (1 - af) * 255.0) / np.maximum(af, 0.05)
    out[e] = np.clip(dec[e], 0, 255)
    return out.astype(np.uint8), (alpha * 255).astype(np.uint8)


def split_objects(alpha, expected):
    """Separa las prendas por componentes conectados (no por columnas, porque
    las mangas de una prenda pueden invadir la columna de otra)."""
    mask = alpha > 128
    lab, n = ndi.label(mask, structure=np.ones((3, 3)))
    if n == 0:
        return []
    idx = np.arange(1, n + 1)
    areas = ndi.sum(mask, lab, idx)
    centers = ndi.center_of_mass(mask, lab, idx)
    mains = [int(i) for i in idx[np.argsort(areas)[::-1][:expected]]]
    groups = {m: (lab == m) for m in mains}
    # piezas sueltas (gancho, botones…) se pegan a la prenda más cercana en horizontal
    for i in idx:
        i = int(i)
        if i in groups or areas[i - 1] < 12:
            continue
        cx = centers[i - 1][1]
        best = min(mains, key=lambda m: abs(centers[m - 1][1] - cx))
        groups[best] |= (lab == i)
    ordered = sorted(mains, key=lambda m: centers[m - 1][1])
    result = [groups[m] for m in ordered]
    # si dos prendas se tocan (mangas), se parte la más ancha por su "valle" de columnas
    while len(result) < expected:
        widest = max(range(len(result)), key=lambda k: np.ptp(np.where(result[k].any(axis=0))[0]))
        g = result[widest]
        cols = np.where(g.any(axis=0))[0]
        x0, x1 = cols.min(), cols.max()
        occ = g.sum(axis=0).astype(float)
        lo, hi = int(x0 + 0.3 * (x1 - x0)), int(x0 + 0.7 * (x1 - x0))
        cut = lo + int(np.argmin(occ[lo:hi]))
        left, right = g.copy(), g.copy()
        left[:, cut:] = False
        right[:, :cut] = False
        result[widest:widest + 1] = [left, right]
    return result


def clean(g):
    """Deja la prenda principal + piezas del gancho; quita restos de la prenda vecina."""
    lab, n = ndi.label(g, structure=np.ones((3, 3)))
    if n <= 1:
        return g
    areas = ndi.sum(g, lab, np.arange(1, n + 1))
    main = int(np.argmax(areas)) + 1
    ys, _ = np.where(lab == main)
    top, h = ys.min(), ys.max() - ys.min()
    keep = lab == main
    for i in range(1, n + 1):
        if i == main:
            continue
        yy, _ = np.where(lab == i)
        if yy.max() < top + 0.18 * h:
            keep |= lab == i
    return keep


def main():
    sheet, outdir, *items = sys.argv[1:]
    os.makedirs(outdir, exist_ok=True)
    rgb = np.array(Image.open(sheet).convert("RGB"))
    out, alpha = cutout(rgb)
    groups = split_objects(alpha, len(items))
    print(f"lamina {rgb.shape[1]}x{rgb.shape[0]} · {len(groups)} prendas detectadas (se esperaban {len(items)})")
    for g, name in zip(groups, items):
        g = clean(g)
        # la prenda y su borde suave (alfa parcial junto a ella)
        keep = ndi.binary_dilation(g, iterations=4)
        a = np.where(keep, alpha, 0).astype(np.uint8)
        ys, xs = np.where(g)
        y0, y1 = max(ys.min() - 4, 0), min(ys.max() + 5, alpha.shape[0])
        px0, px1 = max(xs.min() - 4, 0), min(xs.max() + 5, alpha.shape[1])
        rgba = np.dstack([out[y0:y1, px0:px1], a[y0:y1, px0:px1]])
        img = Image.fromarray(rgba, "RGBA")
        # pivote: donde está el gancho (primeras filas con píxeles)
        top = a[y0:y0 + max(int((y1 - y0) * 0.05), 6), px0:px1] > 128
        tx = np.where(top.any(axis=0))[0]
        pivot = float(tx.mean() / (px1 - px0)) if len(tx) else 0.5
        pid, color = name.split(":")
        path = os.path.join(outdir, f"{pid}-{color}.webp")
        img.save(path, "WEBP", quality=90, method=6)
        print(f"  {pid}-{color}.webp  {img.width}x{img.height}  pivot={pivot:.3f}  {os.path.getsize(path)//1024} KB")


if __name__ == "__main__":
    main()
