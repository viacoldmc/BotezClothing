/* ==========================================================================
   PRODUCTOS  ·  una sola lista alimenta el perchero, el catálogo y las fichas
   --------------------------------------------------------------------------
   CONTENIDO DE EJEMPLO: nombres, precios y descripciones son de muestra
   Sustitúyelos por los reales.

   AGREGAR un producto  → copia un bloque y cambia sus datos.
   ELIMINAR un producto → borra su bloque.
   ACTUALIZAR           → edita los campos.

   Campos:
     id          texto único sin espacios (se usa en el carrito)
     name        nombre visible
     category    categoría del filtro del catálogo
     price       precio numérico (la moneda se define en store-config.js)
     description texto de la ficha
     sizes       tallas disponibles, ej. ["S","M","L"]   (["Única"] si es única)
     soldOut     (opcional) tallas agotadas: se muestran deshabilitadas
     colors      variantes de color. Cada una:
                   { id, name, hex, images: ["ruta1.webp", "ruta2.webp"] }
                 La primera imagen del primer color es la que ve el perchero.
                 Si el producto no tiene color, deja un solo color.
     rack        (opcional) pon esto para que aparezca en el perchero:
                   { order: 1 }  → posición de izquierda a derecha
                   pivot  (0-1) → dónde cuelga el gancho dentro de la imagen
                   scale  (≈1)  → ajuste de tamaño relativo en el perchero
     catalog     (opcional) pon `catalog: false` para que el producto salga SOLO en el
                 perchero: conserva su ficha, pero no aparece en el catálogo ni en sus
                 filtros. Necesita el campo `rack`. Sin este campo sale en ambos sitios.
   ========================================================================== */
window.STORE_PRODUCTS = [
  {
    id: "playera-oversize", name: "Playera oversize", category: "Playeras", price: 449,
    description: "Corte amplio y caída relajada, de manga corta y cuello redondo. Para usar sola o en capas.",
    sizes: ["XS", "S", "M", "L", "XL"], soldOut: ["XS"],
    colors: [
      { id: "lila", name: "Lila", hex: "#CDBFF5", images: ["assets/products/playera-oversize-lila.webp"] },
      { id: "menta", name: "Menta", hex: "#BFE0D2", images: ["assets/products/playera-oversize-menta.webp"] }
    ],
    rack: { order: 1, pivot: 0.494, scale: 1 }
  },
  {
    id: "sudadera-capucha", name: "Sudadera con capucha", category: "Sudaderas", price: 799,
    description: "Capucha amplia, bolsillo canguro y puños acanalados. Una pieza cómoda para el día a día.",
    sizes: ["S", "M", "L", "XL"], soldOut: ["XL"],
    colors: [
      { id: "rosa", name: "Rosa", hex: "#F7C6D9", images: ["assets/products/sudadera-capucha-rosa.webp"] },
      { id: "lila", name: "Lila", hex: "#CDBFF5", images: ["assets/products/sudadera-capucha-lila.webp"] }
    ],
    rack: { order: 2, pivot: 0.494, scale: 1 }
  },
  {
    id: "camisa-lino", name: "Camisa de lino", category: "Camisas", price: 649,
    description: "Camisa abotonada de corte recto, con bolsillo al pecho y dobladillo curvo.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { id: "mantequilla", name: "Mantequilla", hex: "#FFE9A0", images: ["assets/products/camisa-lino-mantequilla.webp"] },
      { id: "cielo", name: "Cielo", hex: "#BFE0FA", images: ["assets/products/camisa-lino-cielo.webp"] }
    ],
    rack: { order: 3, pivot: 0.471, scale: 1 }
  },
  {
    id: "sueter-punto", name: "Suéter de punto", category: "Suéteres", price: 729,
    description: "Suéter de punto grueso con cuello redondo y puños acanalados.",
    sizes: ["S", "M", "L"],
    colors: [
      { id: "cielo", name: "Cielo", hex: "#BFE0FA", images: ["assets/products/sueter-punto-cielo.webp"] },
      { id: "rosa", name: "Rosa", hex: "#F7C6D9", images: ["assets/products/sueter-punto-rosa.webp"] }
    ],
    rack: { order: 4, pivot: 0.49, scale: 1 }
  },
  {
    id: "cardigan-abotonado", name: "Cárdigan abotonado", category: "Suéteres", price: 769,
    description: "Cárdigan de punto con botones al frente, ligero para combinar sobre cualquier prenda.",
    sizes: ["S", "M", "L"], soldOut: ["S"],
    colors: [
      { id: "pistache", name: "Pistache", hex: "#CFE8B5", images: ["assets/products/cardigan-abotonado-pistache.webp"] },
      { id: "rosa", name: "Rosa", hex: "#F7C6D9", images: ["assets/products/cardigan-abotonado-rosa.webp"] }
    ],
    rack: { order: 5, pivot: 0.497, scale: 1 }
  },
  {
    id: "bomber-ligera", name: "Chamarra bomber ligera", category: "Chamarras", price: 999,
    description: "Chamarra bomber ligera con cierre frontal y puños elásticos.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { id: "durazno", name: "Durazno", hex: "#FFCBA8", images: ["assets/products/bomber-ligera-durazno.webp"] },
      { id: "menta", name: "Menta", hex: "#BFE0D2", images: ["assets/products/bomber-ligera-menta.webp"] }
    ],
    rack: { order: 6, pivot: 0.486, scale: 1 }
  },
  {
    id: "pantalon-ancho", name: "Pantalón de pierna ancha", category: "Pantalones", price: 689,
    description: "Pantalón de pierna ancha con caída fluida y cintura cómoda.",
    sizes: ["26", "28", "30", "32"],
    colors: [
      { id: "lavanda", name: "Azul lavanda", hex: "#B9C4F2", images: ["assets/products/pantalon-ancho-lavanda.webp"] },
      { id: "mantequilla", name: "Mantequilla", hex: "#FFE9A0", images: ["assets/products/pantalon-ancho-mantequilla.webp"] }
    ],
    rack: { order: 7, pivot: 0.487, scale: 1 }
  },
  {
    id: "vestido-slip", name: "Vestido slip de satén", category: "Vestidos", price: 859,
    description: "Vestido de tirantes finos con acabado satinado y caída fluida.",
    sizes: ["XS", "S", "M", "L"], soldOut: ["L"],
    colors: [
      { id: "aqua", name: "Aqua", hex: "#A8E3DD", images: ["assets/products/vestido-slip-aqua.webp"] },
      { id: "lila", name: "Lila", hex: "#CDBFF5", images: ["assets/products/vestido-slip-lila.webp"] }
    ],
    rack: { order: 8, pivot: 0.472, scale: 1 }
  },

  /* ---- Solo en el perchero (catalog: false): tienen ficha, pero no salen en el catálogo ---- */
  {
    id: "blazer-recto", name: "Blazer de corte recto", category: "Blazers", price: 1199, catalog: false,
    description: "Blazer ligero de corte recto con solapas y dos bolsillos. Para vestir un look de oficina o de fin de semana.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { id: "durazno", name: "Durazno", hex: "#FFCBA8", images: ["assets/products/blazer-recto-durazno.webp"] },
      { id: "cielo", name: "Cielo", hex: "#BFE0FA", images: ["assets/products/blazer-recto-cielo.webp"] }
    ],
    rack: { order: 9, pivot: 0.5, scale: 1 }
  },
  {
    id: "gabardina-corta", name: "Gabardina corta", category: "Abrigos", price: 1399, catalog: false,
    description: "Gabardina corta tipo trench con cinturón para anudar, botones al frente y hombreras. Ligera para media estación.",
    sizes: ["S", "M", "L"], soldOut: ["S"],
    colors: [
      { id: "mantequilla", name: "Mantequilla", hex: "#FFE9A0", images: ["assets/products/gabardina-corta-mantequilla.webp"] },
      { id: "pistache", name: "Pistache", hex: "#CFE8B5", images: ["assets/products/gabardina-corta-pistache.webp"] }
    ],
    rack: { order: 10, pivot: 0.496, scale: 1 }
  },
  {
    id: "falda-plisada", name: "Falda plisada midi", category: "Faldas", price: 749, catalog: false,
    description: "Falda midi de plisado fino con cintura elástica y mucho movimiento al caminar.",
    sizes: ["XS", "S", "M", "L"], soldOut: ["XS"],
    colors: [
      { id: "menta", name: "Menta", hex: "#BFE0D2", images: ["assets/products/falda-plisada-menta.webp"] },
      { id: "lila", name: "Lila", hex: "#CDBFF5", images: ["assets/products/falda-plisada-lila.webp"] }
    ],
    rack: { order: 11, pivot: 0.492, scale: 1 }
  },
  {
    id: "blusa-volantes", name: "Blusa de volantes", category: "Blusas", price: 599, catalog: false,
    description: "Blusa de manga larga con volantes al frente, cuello con moño y puños con vuelo.",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { id: "rosa", name: "Rosa", hex: "#F7C6D9", images: ["assets/products/blusa-volantes-rosa.webp"] },
      { id: "aqua", name: "Aqua", hex: "#A8E3DD", images: ["assets/products/blusa-volantes-aqua.webp"] }
    ],
    rack: { order: 12, pivot: 0.505, scale: 1 }
  }
];
