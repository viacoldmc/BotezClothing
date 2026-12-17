# Tienda de ropa · guía rápida

Sitio estático (HTML + CSS + JavaScript, sin servidor ni instalación). Funciona abriendo `index.html` con doble clic o subiendo la carpeta completa a cualquier hosting estático.

> **Todo el contenido actual es de ejemplo**: productos, precios y fotos de prendas (el nombre de la marca, **Botez**, sí es el real). La página lo indica con **una sola etiqueta pequeña al final: «Contenido ilustrativo hecho con IA»** (se cambia o quita con `brand.aiNotice` en `data/store-config.js`). Los datos de contacto que trae (WhatsApp y correo) están **inventados y no existen**: reemplázalos antes de usar la tienda con clientes. No hay cobro en línea.

## Qué incluye

| Sección | Qué hace |
| --- | --- |
| **Portada** | Escena 3D con profundidad (paneles de cristal y burbujas sobre un fondo pastel) que reacciona al cursor y al scroll. El nombre de la marca va muy grande y centrado, mezclado con la escena (toma el tono de los paneles de cristal), sin texto ni botones debajo (solo la pista «Explora»). Arriba, sin caja alrededor, quedan fijos el menú (Catálogo, Contacto), **Hacer pedido** y el carrito con contador; al hacer scroll aparece solo un degradado suave detrás para que se lean. Antes de ella hay una **entrada animada** (ver más abajo). |
| **Perchero** | Una sola barra, con las prendas en tamaño grande. En escritorio se encimen unas con otras y, al pasar el cursor, la prenda más cercana se destaca (crece, pasa al frente y muestra su nombre y precio) mientras las vecinas se apartan; en móvil/tableta se desliza con el dedo. Cada prenda es seleccionable y abre su ficha. Va debajo de la portada con una separación amplia, sin título ni textos de ayuda (en táctil queda una pista breve de deslizar). Teclado: `Tab` entra, `←` `→` `Inicio` `Fin` navegan, `Enter`/`Espacio` abre. |
| **Ficha de producto** | Imágenes, nombre, descripción, precio, color, talla, cantidad, **Agregar al carrito** y **Comprar directamente**. |
| **Catálogo** | Mismos datos que el perchero, con filtros por categoría. Pide color y talla antes de agregar o comprar. Es compacto: título y filtros en una fila y tarjetas de 4×2, así **con hasta 8 prendas todo el catálogo cabe en una sola pantalla** (en escritorio). Con más de 8 prendas o en celular se desplaza normal. La descripción larga queda solo en la ficha. |
| **Personas con la marca** | Collage irregular (fotos de distintos tamaños y proporciones, no uniformes) que llena una sola pantalla en escritorio. Son 6 **fotografías de estudio con fondo blanco generadas con IA** (personas ficticias), sin etiquetas sobre cada foto (solo la etiqueta final de la página). No son clientes reales: sustitúyelas por fotos reales. |
| **Contacto y pedidos** | WhatsApp / correo / Instagram según lo que configures. Botón **Hacer pedido** también al final de la página. |
| **Carrito** | Variantes, cantidades, quitar, subtotal. Se guarda en el navegador (`localStorage`). |
| **Compra / pagos** | Ventana de métodos de pago construida desde la configuración. Si no hay ninguno, explica que **la tienda no cobra en línea y que el pago se coordina al confirmar el pedido**. Nunca dice que un pago fue procesado. |

Movimiento reducido (`prefers-reduced-motion`): la portada queda en un solo cuadro estático, el perchero deja de balancearse y el resto de transiciones se reducen.

## Estilo de la página

Sin etiquetas superiores ni numeración de secciones: solo los títulos de Catálogo y Contacto. El perchero y la galería de personas llevan su título solo para lectores de pantalla (clase `sr-only`).

## Entrada animada

Al abrir la página aparece un telón de cristal pastel con el nombre de la marca que se escribe letra por letra; cuando la portada está lista (tipografías + escena 3D, mínimo ~2 s) el telón se abre en dos y la portada entra. Se puede saltar con clic, `Enter`, `Espacio` o `Esc`. Con movimiento reducido solo hay fundidos y dura ~0.6 s. Mientras dura, la página de atrás no se desplaza ni recibe foco. Si algo fallara, un temporizador la retira a los 8 s para no bloquear la tienda.

- El nombre que muestra sale de `brand.name` en `data/store-config.js`.
- Para **quitarla**: borra el bloque `<div class="intro" …>` y la etiqueta `<script src="js/intro.js">` de `index.html` y, en el `<script>` del `<head>`, deja solo `r.classList.add('js')`.

## Estructura

```
index.html            página
css/styles.css        estilos (cristal, pasteles, responsive)
data/store-config.js  marca, contacto, pedidos y pagos   ← edita aquí
data/products.js      productos (perchero + catálogo)    ← edita aquí
data/content.js       fotos de personas con la marca     ← edita aquí
js/                   lógica (app, perchero, portada 3D, entrada animada). Three.js va incluido en js/vendor/
assets/products/      recortes de prendas (WebP con fondo transparente)
assets/looks/         aquí van las fotos reales de clientes
assets/img/           fondo de la portada
assets/fonts/         tipografías (Fraunces y Figtree, autoalojadas)
tools/                scripts para regenerar imágenes (requieren Python)
```

## Cómo actualizar

### Datos de la marca, contacto, pedidos y pagos → `data/store-config.js`
- `brand.name`: nombre de la marca (hoy "Botez"). Se usa en el encabezado, la portada, el pie y el título de la pestaña.
- `currency`: código y formato de moneda. Hoy `MXN` es **un valor provisional**; confírmalo.
- `contact.whatsapp`: solo dígitos con código de país (ej. `"5215512345678"`). `contact.email` e `contact.instagram` son opcionales.
- `orders.mode`: `"whatsapp"`, `"email"` o `"url"` (con `orders.url`). Controla el botón **Hacer pedido**.
- `payments`: lista de métodos de pago reales. Tipos: `info` (texto, p. ej. datos de transferencia), `link` (enlace de pago de tu pasarela) y `custom` (una función `handler(order)` que llama a tu integración). Vacío = se explica que el pago se coordina al confirmar el pedido. No se inventaron cuentas bancarias ni pasarelas de pago.
- `brand.aiNotice`: texto de la etiqueta pequeña al final de la página (`""` la oculta cuando todo sea real).

`contact.whatsapp` (5215500000000, no corresponde a ninguna línea) y `contact.email` (hola@botez.example, dominio reservado) son **valores inventados**; `instagram` se dejó vacío a propósito. Si dejas un canal vacío, el botón muestra un aviso genérico de «no disponible por ahora».

### Productos → `data/products.js`
- **Agregar**: copia un bloque `{ id: …, name: …, … }`, cambia sus datos y guarda.
- **Quitar**: borra su bloque.
- **Actualizar**: edita precio, descripción, tallas, `soldOut` (tallas agotadas) o colores.
- Cada color lleva sus imágenes: `{ id, name, hex, images: ["assets/products/mi-prenda-rojo.webp"] }`.
- Para que salga en el perchero agrega `rack: { order: 1, pivot: 0.5, scale: 1 }` (`pivot` = dónde cuelga el gancho, de 0 a 1).
- **Solo en el perchero**: agrega `catalog: false` (y `rack`) y el producto sale únicamente en el perchero, con su ficha completa, pero no en el catálogo ni en sus filtros. Hoy lo usan 4 prendas de ejemplo (blazer, gabardina, falda plisada y blusa de volantes). Quita el campo para que también salga en el catálogo.
- «Anterior / Siguiente» de la ficha recorre las prendas del perchero si la abriste desde ahí, o las del catálogo si la abriste desde ahí.
- El perchero siempre es una sola barra: cuantas más prendas, más se encimen en pantallas con cursor (el tamaño de cada una no se encoge); en celular se desliza sin encimar. Con encimado, el nombre y precio solo se muestran en la prenda seleccionada.

### Fotos de personas → `data/content.js` + `assets/looks/`
Las 6 actuales (`estudio-01.webp` … `estudio-06.webp`) son fotografías de estudio ilustrativas, generadas con IA. Cada elemento admite un `pos` opcional (por ejemplo `"50% 15%"`) para elegir qué parte de la foto se conserva al recortarla en el collage. Para poner una foto real, copia el archivo a `assets/looks/` y cambia el elemento: `{ src: "assets/looks/cliente1.jpg", alt: "…", caption: "…" }` Usa solo fotos reales y con permiso de las personas. Las fotos conservan su proporción (mosaico en columnas). Con `src: ""` se muestra un recuadro «Próximamente».

## Imágenes de las prendas

Las 12 prendas de ejemplo (8 del catálogo y 4 solo del perchero) y las 6 fotos de personas salieron de imágenes generadas con IA (ChatGPT); las prendas se recortaron con `tools/process-sheet.py`. Son **ilustraciones de muestra, no fotos de tu inventario ni de tus clientes**. Las del perchero miden ~400 px de ancho: se ven bien en pantalla normal y algo suaves en pantallas de alta densidad. Lo ideal es reemplazarlas por fotos reales de tu ropa (recorte con fondo transparente, WebP o PNG, ≥ 800 px de ancho).

Para recortar nuevas láminas (4 prendas colgadas sobre fondo blanco liso):

```
python tools/process-sheet.py LAMINA.png assets/products id1:color1 id2:color2 id3:color3 id4:color4
```

**Red de seguridad de imágenes.** Si una imagen de producto o de persona no carga (hosting que bloquea archivos, ruta rota…), la página la pide una vez más y, si sigue fallando, la sustituye por una copia incrustada en `js/images-bundle.js`. Ese archivo solo se descarga cuando hace falta y se genera con `python tools/build-image-bundle.py`: **vuelve a ejecutarlo cada vez que agregues o cambies imágenes** en `assets/products/` o `assets/looks/`; si no, una imagen nueva que falle no tendrá copia de respaldo.

La portada usa imágenes incrustadas en `js/hero-assets.js` (para que funcione abriendo el archivo con doble clic). Si cambias `assets/img/hero-bg.webp`, regenera ese archivo con `python tools/build-hero-assets.py`. Los prompts usados están en `tools/prompts-imagenes.md`.

## Qué falta para activar pedidos y pagos reales

1. Un canal de pedidos real: `contact.whatsapp` (o `orders.url` / correo).
2. Un método de pago real en `payments`: enlace de pago de tu pasarela (`link`), datos bancarios (`info`) o una integración propia (`custom`). Un pago con tarjeta de verdad requiere un servidor o una pasarela que genere los cobros; esta tienda **no procesa pagos por sí sola**.
3. Confirmar moneda, precios, envíos, políticas y datos de contacto reales.
4. Sustituir contenido de ejemplo (productos y fotos de personas).

## Probar en local

Basta con abrir `index.html`. Si prefieres un servidor local:

```
python -m http.server 5173 --directory .
```

y abre `http://localhost:5173`.

## Créditos de terceros

- Three.js r158 (MIT) en `js/vendor/three.min.js`.
- Fuentes Fraunces y Figtree (SIL Open Font License) vía @fontsource.
