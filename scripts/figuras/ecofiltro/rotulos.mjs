// Los nombres de las piezas del ecofiltro, en español, para la vista del libro (capítulo 39, absorción, desorción y
// biofiltración de gases). Cada rótulo es [ancla, lado, texto, opciones]: el ancla es un punto de build.mjs --libro (en
// out/eco-libro.json, en cm), el lado dice dónde va el texto ('izq' o 'der' del dibujo) y las opciones corren el texto
// ({ dy }) o lo fijan ({ x, y }, en las unidades de la vista; { rel: [dx, dy] }, a esa distancia de su ancla). ../intercambiador/libro-comun.mjs los acomoda a la altura
// de su pieza, sin encimarse. Lo que no está en el dibujo no se nombra.
export const ROTULOS = [
  // por la izquierda, de arriba abajo: lo que se ve en el corte de la torre y, abajo, el tren del gas
  ['TORRE', 'izq', 'E-101 biopercolador'],
  ['NIEBLA', 'izq', 'Eliminador de niebla'],
  ['ASPERSORES', 'izq', 'Cabezal de aspersores'],
  ['SUJECION', 'izq', 'Rejilla de sujeción'],
  ['LECHO', 'izq', 'Lecho de empaque\nestructurado\n(12 capas de 0,50 m)'],
  ['SUCCION', 'izq', 'Colector de succión'],
  ['DESCARGA', 'izq', 'Colector de descarga', { rel: [-8, -88] }],
  ['AT1', 'izq', 'AT de H₂S\na la entrada', { rel: [18, -92] }],
  ['D101', 'izq', 'D-101 separador\nde gotas'],
  ['FANB', 'izq', 'V-101 B ventilador\n(de respaldo)'],
  ['FANA', 'izq', 'V-101 A ventilador', { rel: [-22, 62] }],
  // debajo de la torre: la entrada y el soporte del lecho
  ['ENTRADA', 'izq', 'Entrada del gas', { rel: [-30, 175] }],
  ['PARRILLA', 'der', 'Parrilla y vigas\nde soporte', { rel: [40, 205] }],
  // por la derecha: la salida arriba y el lazo de riego abajo
  ['D102', 'der', 'D-102 separador\nde la salida'],
  ['AT2', 'der', 'AT de H₂S\na la salida'],
  ['ROTAMETRO', 'der', 'Rotámetro de\nla recirculación'],
  ['FCV', 'der', 'Válvula de control\nde la reposición'],
  ['PS101', 'der', 'PS-101 bomba\nsumergible'],
  ['PURGA', 'der', 'Purga'],
  ['TK103', 'der', 'TK-103 tanque\nde recirculación'],
  ['SELLO', 'der', 'Sello hidráulico\ndel fondo'],
];
// Los del círculo: [ancla del círculo, lado, texto]; libro.mjs los pone a su lado, fuera del círculo.
export const ROTULOS_DETALLE = [
  ['D_H2S', 'der', 'H₂S'],
  ['D_GAS', 'der', 'Gas'],
  ['D_AGUA', 'der', 'Agua'],
  ['D_BIO', 'der', 'Biopelícula\n(espesor ilustrativo)'],
  ['D_LAMINA', 'der', 'Lámina'],
];
export const PIE_DETALLE = 'La pared de un canal del empaque, ampliada';

export const DESCRIPCION = 'Biofiltro percolador en isométrico: la torre E-101, de fibra de vidrio, abierta por el plano vertical de su eje, con el gas que entra por abajo y descarga hacia el fondo, el líquido de riego en el fondo, las vigas y la parrilla de soporte, 6 m de empaque estructurado en doce capas de 0,50 m, cada una girada 90° respecto a la de abajo y teñida de verde por la biopelícula, más en las capas de abajo, la rejilla de sujeción, el cabezal de aspersores con sus ramales y el eliminador de niebla. A la izquierda, el tren del gas: el separador de gotas D-101, el colector de succión, los ventiladores V-101 A y V-101 B (este de respaldo, con su compuerta cerrada) y el colector de descarga con el analizador de H₂S de la entrada. Encima de la torre, el separador D-102 y el ducto de salida con su analizador de H₂S. A la derecha, el lazo de riego: el sello hidráulico del fondo, el tanque de recirculación TK-103 con la bomba sumergible PS-101, la subida con su rotámetro hasta los aspersores, la válvula de control del agua de reposición y la purga. Junto al tanque, una persona de 1,75 m de pie en el piso da la escala. Un círculo amplía la pared de un canal del empaque: la lámina, la biopelícula, la película de agua y el gas del canal entre dos láminas, con la flecha del H₂S que pasa del gas al agua y se consume en la biopelícula.';
