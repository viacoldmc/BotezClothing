# Prompts usados para las imágenes de ejemplo

Se generaron con ChatGPT, en una sola conversación (para mantener el mismo estilo), y luego se recortaron con `process-sheet.py`. Úsalos como plantilla para crear más prendas o colores; cambia prendas y colores (códigos hex) a tu gusto.

## 1 · Lámina de prendas A (playera, sudadera, camisa, suéter)

> Genera una imagen horizontal (formato 3:2, la mayor resolución posible). Es una lámina de producto para una tienda de ropa en línea: 4 prendas colgadas, vista frontal, en una sola fila, cada una en un colgador sencillo de madera clara, con los ganchos todos a exactamente la misma altura y las prendas bien separadas (que no se toquen ni se traslapen). De izquierda a derecha: (1) playera oversize en lila pastel (#CDBFF5), (2) sudadera con capucha en rosa pastel (#F7C6D9), (3) camisa de lino abotonada en amarillo mantequilla (#FFE9A0), (4) suéter de punto grueso en azul cielo pastel (#BFE0FA). Fotografía de producto de estudio, fotorrealista, luz suave y difusa, caída y pliegues de tela realistas, sin logotipos, sin texto, sin maniquíes ni personas. Fondo perfectamente plano en blanco puro (#FFFFFF), sin piso, sin pared, sin sombras proyectadas y sin degradados, para poder recortar las prendas limpiamente.

## 2 · Lámina de prendas B (cárdigan, bomber, pantalón, vestido)

> Ahora genera otra lámina con exactamente el mismo estilo, formato horizontal 3:2, mismo colgador de madera clara, mismos ganchos a la misma altura, mismo fondo blanco puro plano sin sombras. 4 prendas distintas de izquierda a derecha: (1) cárdigan abotonado de punto en verde pistache pastel (#CFE8B5), (2) chamarra bomber ligera en durazno pastel (#FFCBA8), (3) pantalón de pierna ancha colgado de un colgador con pinzas, en azul periwinkle pastel (#B9C4F2), (4) vestido tipo slip de satén en aqua pastel (#A8E3DD). Misma fotografía de producto fotorrealista, sin logotipos, sin texto, sin personas, prendas bien separadas sin traslaparse.

## 3 · Fondo de la portada

> Genera una imagen horizontal 16:9, de la mayor resolución posible, para usar como fondo de la portada de la tienda: un espacio abstracto y onírico, claro y pastel, visto a través de cristal esmerilado. Grandes paneles y arcos de vidrio translúcido flotando a distintas profundidades en un cielo suave con degradado lila, rosa, durazno, menta y azul cielo; luz volumétrica difusa, reflejos y cáusticas delicadas, bordes biselados que brillan, profundidad de campo con primer plano desenfocado y fondo lejano luminoso. Render 3D elegante y minimalista, sensación de espacio con muchas capas. Sin texto, sin personas, sin prendas ni objetos, y con zona central relativamente despejada y luminosa.

## 4 · Segundo color de la lámina A

> Repite la PRIMERA lámina (playera oversize, sudadera con capucha, camisa de lino y suéter de punto, en ese orden de izquierda a derecha, misma composición, mismos colgadores de madera clara, mismas posiciones, mismo fondo blanco puro plano sin sombras), pero con otros colores pastel: (1) playera en menta pastel (#BFE0D2), (2) sudadera con capucha en lila pastel (#CDBFF5), (3) camisa de lino en azul cielo pastel (#BFE0FA), (4) suéter de punto en rosa pastel (#F7C6D9). Misma calidad fotorrealista, formato horizontal 3:2, sin logotipos ni texto.

## 5 · Segundo color de la lámina B

> Repite la SEGUNDA lámina (cárdigan abotonado, chamarra bomber ligera, pantalón de pierna ancha con colgador de pinzas y vestido slip de satén, en ese orden de izquierda a derecha, misma composición, mismos colgadores, mismo fondo blanco puro plano sin sombras), pero con otros colores pastel: (1) cárdigan en rosa pastel (#F7C6D9), (2) chamarra bomber en menta pastel (#BFE0D2), (3) pantalón de pierna ancha en amarillo mantequilla (#FFE9A0), (4) vestido slip de satén en lila pastel (#CDBFF5). Misma calidad fotorrealista, formato horizontal 3:2, sin logotipos ni texto.

## 6 · Fotos de personas de estilo de vida (SUSTITUIDAS por la sección 9)

_Estas fotos (calle, cafetería, azotea…) ya no se usan en el sitio; se conservan aquí solo como referencia._

Se pidieron una por mensaje, en la misma conversación, con este mensaje inicial y luego una línea por foto:

> Ahora quiero una serie de 6 fotografías de estilo de vida para la galería "personas usando la marca" de la tienda, una por mensaje, con la misma dirección de arte: fotografía de moda editorial realista, luz natural suave, paleta pastel (lila, rosa, mantequilla, cielo, menta, durazno), poca profundidad de campo, sin texto, sin logotipos, sin marcas de agua. Personas ficticias de aspecto natural y diverso (no retratos de personas reales ni famosos). Las prendas deben verse como las de las láminas anteriores.

- Foto 1 (vertical 2:3): mujer joven caminando por una calle soleada, playera oversize lila y pantalón de pierna ancha azul periwinkle.
- Foto 2 (cuadrada 1:1): hombre joven sentado en unas escaleras claras, sudadera con capucha rosa pastel.
- Foto 3 (vertical 2:3): mujer de mediana edad en la terraza de una cafetería, camisa de lino amarillo mantequilla y pantalón blanco.
- Foto 4 (horizontal 3:2): dos amigos riendo en un parque, suéter de punto azul cielo y cárdigan verde pistache (en el sitio está recortada a cuadrado).
- Foto 5 (vertical 2:3): persona joven en una azotea al atardecer, chamarra bomber durazno sobre playera blanca y jeans.
- Foto 6 (cuadrada 1:1): mujer joven junto a una ventana, vestido slip de satén aqua.

Se convirtieron a WebP (máx. 1100 px) y se guardaron como `assets/looks/look-01.webp` … `look-06.webp` (ya no existen en el proyecto: ver la sección 9).

## 7 · Lámina de prendas C, solo para el perchero (blazer, gabardina, falda, blusa)

Misma conversación. Se recortó con `process-sheet.py` (`blazer-recto:durazno gabardina-corta:mantequilla falda-plisada:menta blusa-volantes:rosa`).

> Ahora genera otra lámina con exactamente el mismo estilo que las láminas de prendas anteriores: formato horizontal 3:2, la mayor resolución posible, mismo colgador de madera clara, mismos ganchos todos a la misma altura, mismo fondo blanco puro plano (#FFFFFF) sin piso ni sombras proyectadas ni degradados, y las prendas bien separadas sin tocarse ni traslaparse. 4 prendas nuevas de izquierda a derecha: (1) blazer de corte recto, ligero, con solapas y dos bolsillos, en durazno pastel (#FFCBA8), (2) gabardina corta tipo trench con cinturón anudado y botones, en amarillo mantequilla (#FFE9A0), (3) falda plisada midi colgada de un colgador con pinzas, en verde menta pastel (#BFE0D2), (4) blusa de manga larga con volantes y cuello con moño, en rosa pastel (#F7C6D9). Fotografía de producto de estudio, fotorrealista, luz suave y difusa, pliegues de tela realistas, sin logotipos, sin texto, sin personas ni maniquíes. Ninguna prenda debe ser blanca ni casi blanca, para poder recortarlas limpiamente del fondo.

## 8 · Segundo color de la lámina C

Se recortó con `blazer-recto:cielo gabardina-corta:pistache falda-plisada:lila blusa-volantes:aqua`.

> Repite esa última lámina (blazer de corte recto, gabardina corta con cinturón, falda plisada midi con colgador de pinzas y blusa de volantes con moño, en ese orden de izquierda a derecha, misma composición, mismos colgadores de madera clara, mismas posiciones, mismo fondo blanco puro plano sin sombras), pero con otros colores pastel: (1) blazer en azul cielo pastel (#BFE0FA), (2) gabardina en verde pistache pastel (#CFE8B5), (3) falda plisada en lila pastel (#CDBFF5), (4) blusa de volantes en aqua pastel (#A8E3DD). Misma calidad fotorrealista, formato horizontal 3:2, sin logotipos ni texto, y ninguna prenda blanca ni casi blanca.

## 9 · Fotos de estudio de personas (galería «Personas con la marca»)

Misma conversación. Se pidieron una por mensaje. Primero, la dirección de arte (junto con la foto 1):

> Cambio de dirección de arte para la galería "personas usando la marca": quiero una nueva serie de 6 fotografías de ESTUDIO, una por mensaje, que sustituirán a las de estilo de vida anteriores. Reglas para todas: fotografía de moda de catálogo fotorrealista, tomada en un estudio profesional con fondo blanco liso continuo (ciclorama blanco, sin ningún elemento de escenario: nada de calle, cafetería, azotea, plantas ni muebles; no retrates una situación cotidiana), iluminación de softbox suave y pareja, sombra de contacto muy suave en el suelo, piel con textura natural y poros visibles sin suavizado excesivo, telas con detalle realista (pliegues, costuras, caída), lente de 85 mm, nitidez de revista, colores fieles y pasteles en las prendas. Personas adultas ficticias y diversas (edades, tonos de piel y tipos de cuerpo distintos), con expresiones naturales y poses de catálogo editorial. Sin texto, sin logotipos, sin marcas de agua. Las prendas son de la colección pastel: playera oversize lila, sudadera con capucha rosa pastel, camisa de lino amarillo mantequilla, pantalón de pierna ancha lavanda, chamarra bomber durazno, cárdigan verde pistache, suéter de punto azul cielo, vestido slip de satén aqua, blazer durazno, gabardina corta mantequilla, falda plisada menta y blusa de volantes rosa.

Y luego una línea por foto (todas terminan con «Mismo estudio de fondo blanco liso, misma luz de softbox y mismo realismo fotográfico.»):

- Foto 1 (vertical 2:3, cuerpo completo): mujer de ~25 años, piel morena clara, cabello largo ondulado castaño oscuro, de pie con una mano en la cadera, vestido slip de satén aqua, sandalias minimalistas. → `estudio-01.webp`
- Foto 2 (horizontal 3:2): dos modelos de pie; ella (~30, piel clara, cabello rubio corto) con suéter de punto azul cielo y falda plisada menta; él (~35, piel oscura, barba corta) con cárdigan pistache sobre playera blanca y pantalón ancho mantequilla. → `estudio-02.webp`
- Foto 3 (cuadrada 1:1, retrato de busto): hombre de ~22 años, piel morena, cabello negro rizado corto, sudadera con capucha rosa pastel. → `estudio-03.webp`
- Foto 4 (horizontal 3:2): mujer de ~40 años, piel clara con pecas, chongo bajo, sentada sobre un cubo blanco de estudio, blazer durazno sobre playera blanca y pantalón ancho lavanda. → `estudio-04.webp`
- Foto 5 (vertical 2:3, tres cuartos): hombre de ~28 años, cabello castaño hacia atrás, chamarra bomber durazno sobre playera blanca, manos en los bolsillos del pantalón lavanda. → `estudio-05.webp`
- Foto 6 (horizontal 3:2, cuerpo entero): mujer de ~50 años, piel morena oscura, cabello canoso corto en rizos, gabardina corta mantequilla con cinturón sobre blusa de volantes rosa y falda plisada lila. → `estudio-06.webp`

Se convirtieron con `python tools/process-looks.py <archivo>:estudio-01 …` (WebP, lado largo máx. 1200 px). La galería recorta con `object-fit: cover`, por eso todas llevan el rostro en el tercio superior y espacio blanco alrededor.

## Notas

- Estas imágenes son de **muestra** (generadas con IA). No las uses como fotos reales de tu inventario ni las presentes como clientes reales: las personas de las fotos son ficticias.
- Para productos reales, lo mejor es fotografiar tu ropa colgada sobre fondo blanco liso y pasarla por `process-sheet.py`.
- No se generaron modelos 3D: la escena de la portada es procedural (Three.js) y usa estas imágenes como capas.
