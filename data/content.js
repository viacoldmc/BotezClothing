/* ==========================================================================
   FOTOS DE PERSONAS CON LA MARCA  ·  contenido editable
   ========================================================================== */

/* ---- PERSONAS CON LA MARCA ---------------------------------------------
   Cada elemento es una foto de la galería. Se muestran en un collage de
   una sola pantalla (escritorio): la 1.ª es la alta de la izquierda, la 2.ª
   la ancha de arriba, la 5.ª y la 6.ª van a la derecha. Conviene que las
   fotos tengan proporciones parecidas a las actuales (1.ª y 5.ª verticales,
   2.ª, 4.ª y 6.ª horizontales, 3.ª cuadrada).

   Las 6 fotos actuales son IMÁGENES ILUSTRATIVAS generadas con IA: fotografías
   de estudio con fondo blanco de personas ficticias. No son clientes reales; la
   página lo indica con una etiqueta al final (brand.aiNotice en
   data/store-config.js). No las presentes como clientes.

   Para colocar una foto real:
     1) copia el archivo en  assets/looks/  (ej. cliente-01.jpg)
     2) escribe aquí  src: "assets/looks/cliente-01.jpg"  y un `alt` que
        describa la foto (persona, prenda, lugar)
     3) `caption` es opcional (pie de foto).
     4) `pos` es opcional: qué parte de la foto se conserva al recortarla para
        que quepa en el recuadro (CSS object-position, ej. "50% 15%" = centrada
        y hacia arriba, para no cortar la cara).
   Con  src: ""  se muestra un recuadro «Próximamente» en lugar de imagen. */
window.STORE_LOOKS = [
  { src: "assets/looks/estudio-01.webp", caption: "", pos: "50% 14%",
    alt: "Fotografía de estudio sobre fondo blanco: mujer de cuerpo entero con vestido slip de satén aqua, una mano en la cadera (imagen ilustrativa hecha con IA)" },
  { src: "assets/looks/estudio-02.webp", caption: "", pos: "50% 30%",
    alt: "Fotografía de estudio sobre fondo blanco: mujer con suéter de punto azul cielo y falda plisada menta junto a un hombre con cárdigan verde pistache y pantalón de pierna ancha amarillo (imagen ilustrativa hecha con IA)" },
  { src: "assets/looks/estudio-03.webp", caption: "", pos: "50% 22%",
    alt: "Retrato de estudio sobre fondo blanco: hombre joven con sudadera con capucha rosa pastel (imagen ilustrativa hecha con IA)" },
  { src: "assets/looks/estudio-04.webp", caption: "", pos: "28% 6%",
    alt: "Fotografía de estudio sobre fondo blanco: mujer sentada en un cubo con blazer durazno y pantalón de pierna ancha lavanda (imagen ilustrativa hecha con IA)" },
  { src: "assets/looks/estudio-05.webp", caption: "", pos: "50% 10%",
    alt: "Fotografía de estudio sobre fondo blanco: hombre con chamarra bomber durazno sobre playera blanca y pantalón lavanda, manos en los bolsillos (imagen ilustrativa hecha con IA)" },
  { src: "assets/looks/estudio-06.webp", caption: "", pos: "50% 22%",
    alt: "Fotografía de estudio sobre fondo blanco: mujer de cabello canoso con gabardina corta color mantequilla, blusa de volantes rosa y falda plisada lila (imagen ilustrativa hecha con IA)" }
];
