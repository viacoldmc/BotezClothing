# -*- coding: utf-8 -*-
"""Genera js/images-bundle.js: copia de respaldo (data: URI) de las imágenes del sitio.

La tienda usa siempre los archivos de assets/products/ y assets/looks/. Este paquete SOLO se
descarga si alguna imagen falla al cargar (hosting que bloquea archivos, enlace roto, etc.) y
la sustituye por su copia incrustada. Vuelve a ejecutarlo cuando cambies imágenes:

    python tools/build-image-bundle.py
"""
import base64, glob, os, sys

root = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
mime = {'.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg'}
entries = []
for folder in ('assets/products', 'assets/looks'):
    for path in sorted(glob.glob(os.path.join(root, folder, '*'))):
        ext = os.path.splitext(path)[1].lower()
        if ext not in mime:
            continue
        key = folder + '/' + os.path.basename(path)
        with open(path, 'rb') as f:
            b64 = base64.b64encode(f.read()).decode('ascii')
        entries.append('  %s: "data:%s;base64,%s"' % (repr(key).replace("'", '"'), mime[ext], b64))

out = os.path.join(root, 'js', 'images-bundle.js')
with open(out, 'w', encoding='utf-8', newline='\n') as f:
    f.write('/* GENERADO por tools/build-image-bundle.py: copia de respaldo de las imágenes (no editar). */\n')
    f.write('window.IMG_BUNDLE = {\n' + ',\n'.join(entries) + '\n};\n')
print('%d imágenes -> %s (%d KB)' % (len(entries), out, os.path.getsize(out) // 1024))
