#!/usr/bin/env python3
"""
Convierte fotos de personas (PNG/JPG) a WebP optimizado para la galería.

Uso:
    python tools/process-looks.py origen1.png:estudio-01 origen2.png:estudio-02 ...

Cada argumento es  ruta_de_la_foto:nombre_de_salida  (sin extensión).
Genera  assets/looks/<nombre>.webp  con el lado largo limitado a 1200 px
(requiere Pillow: pip install pillow).
"""
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "looks")
MAX_SIDE = 1200
QUALITY = 82


def main(args):
    if not args:
        print(__doc__)
        return 1
    os.makedirs(OUT, exist_ok=True)
    for a in args:
        src, _, name = a.rpartition(":")
        if not src or not name:
            print("Formato inválido (usa ruta:nombre):", a)
            return 1
        im = Image.open(src).convert("RGB")
        w, h = im.size
        k = min(1.0, MAX_SIDE / max(w, h))
        if k < 1.0:
            im = im.resize((round(w * k), round(h * k)), Image.LANCZOS)
        dst = os.path.join(OUT, name + ".webp")
        im.save(dst, "WEBP", quality=QUALITY, method=6)
        print("%s  %dx%d  %d KB" % (os.path.relpath(dst, ROOT), im.width, im.height, os.path.getsize(dst) // 1024))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
