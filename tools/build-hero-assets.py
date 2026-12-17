#!/usr/bin/env python3
"""
Genera js/hero-assets.js: imágenes del hero 3D incrustadas como data: URI.

Por qué: WebGL no puede leer texturas de archivos locales (file://) por
seguridad del navegador. Incrustadas funcionan abriendo index.html con doble clic
y también en cualquier hosting.

Uso (desde la carpeta tienda/):  python tools/build-hero-assets.py
Si cambias assets/img/hero-bg.webp, vuelve a ejecutarlo.
"""
import base64, io, json, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def data_uri(img, fmt="WEBP", **kw):
    buf = io.BytesIO()
    img.save(buf, fmt, **kw)
    return "data:image/%s;base64,%s" % (fmt.lower(), base64.b64encode(buf.getvalue()).decode())


bg = Image.open(os.path.join(ROOT, "assets/img/hero-bg.webp")).convert("RGB")
bg.thumbnail((1280, 720), Image.LANCZOS)
out = {"bg": data_uri(bg, quality=80, method=6), "bgAspect": bg.width / bg.height}

with open(os.path.join(ROOT, "js/hero-assets.js"), "w", encoding="utf-8") as f:
    f.write("/* Generado por tools/build-hero-assets.py — no editar a mano */\n")
    f.write("window.HERO_ASSETS = " + json.dumps(out) + ";\n")
print("js/hero-assets.js", os.path.getsize(os.path.join(ROOT, "js/hero-assets.js")) // 1024, "KB")
