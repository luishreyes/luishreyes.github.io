// Los nombres de las piezas del tramo de columna empacada (capítulo 37), en español, para la vista del libro. Cada
// rótulo: [ancla, vista ('fig', o 'd', el detalle de los puntos de goteo), texto, x, y del texto, lado]. El lado dice
// por dónde llega la línea al texto: 'der' (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos de
// build.mjs (out/fig_data.json y out/detalle_data.json); x, y van en las unidades de la vista.
export const ROTULOS = [
  // a la izquierda, de arriba abajo
  ['CHIMENEA', 'fig', 'Chimenea\ndel vapor', 150, 75, 'izq'],
  ['DISTRIBUIDOR', 'fig', 'Distribuidor\nde líquido', 150, 165, 'izq'],
  ['LIMITADOR', 'fig', 'Limitador\nde lecho', 150, 238, 'izq'],
  ['LIMPIADOR', 'fig', 'Anillo limpiador\nde pared', 150, 305, 'izq'],
  ['EMPAQUE', 'fig', 'Empaque\nestructurado', 150, 560, 'izq'],
  ['REJILLA', 'fig', 'Rejilla soporte', 150, 650, 'izq'],
  ['ANILLO_SOPORTE', 'fig', 'Anillo soporte', 150, 695, 'izq'],
  ['REDISTRIBUIDOR', 'fig', 'Redistribuidor', 150, 750, 'izq'],
  ['CARCASA', 'fig', 'Columna', 150, 1035, 'izq'],
  // a la derecha
  ['ENTRADA', 'fig', 'Entrada del líquido', 420, 40, 'der'],
  ['BOCA', 'fig', 'Boca de inspección', 470, 595, 'der'],
  ['PERSONA', 'fig', 'Persona\nde 1,75 m', 710, 690, 'der'],
  // el detalle
  ['D_GOTEO', 'd', 'Puntos\nde goteo', 555, 395, 'izq'],
];
// El nombre del círculo, debajo: [texto, dx, dy]
export const PIES = [
  ['Cara de arriba del lecho, ampliada', 0, 0],
];

export const DESCRIPCION = 'Tramo de una columna empacada de 0,5 m de diámetro en isométrico, cortado por el plano vertical que pasa por su eje, con una persona de pie en una plataforma como escala. De arriba abajo: la entrada del líquido, que baja a un distribuidor de bandeja con cuatro chimeneas rectangulares para el vapor, el líquido con su carga y los chorros que salen de los orificios del piso; el limitador de lecho, sujeto a la pared; el lecho de arriba de empaque estructurado de lámina corrugada, en elementos de unos 0,27 m, cada uno girado 90° respecto del de abajo, con su anillo limpiador de pared; un tramo de la columna se omite. Debajo del lecho, la rejilla soporte sobre su anillo soporte; después, el redistribuidor, con chimeneas cubiertas por sombreros, y el comienzo del lecho de abajo. Frente al espacio entre los dos lechos está la boca de inspección. El vapor sube por las chimeneas y por el empaque. Un círculo amplía los puntos de goteo del distribuidor, cuyos chorros caen sobre la cara de arriba del lecho, entre las barras del limitador.';

// Los rótulos de la lámina en inglés (libro.mjs --lamina), con el mismo formato
export const ROTULOS_EN = [
  // a la izquierda, de arriba abajo
  ['CHIMENEA', 'fig', 'Vapor riser', 150, 75, 'izq'],
  ['DISTRIBUIDOR', 'fig', 'Orifice-pan\ndistributor', 150, 165, 'izq'],
  ['LIMITADOR', 'fig', 'Bed limiter', 150, 238, 'izq'],
  ['LIMPIADOR', 'fig', 'Wall wiper', 150, 305, 'izq'],
  ['EMPAQUE', 'fig', 'Structured\npacking', 150, 560, 'izq'],
  ['REJILLA', 'fig', 'Support grid', 150, 650, 'izq'],
  ['ANILLO_SOPORTE', 'fig', 'Support ring', 150, 695, 'izq'],
  ['REDISTRIBUIDOR', 'fig', 'Redistributor', 150, 750, 'izq'],
  ['CARCASA', 'fig', 'Shell', 150, 1035, 'izq'],
  // a la derecha
  ['ENTRADA', 'fig', 'Liquid inlet', 420, 40, 'der'],
  ['BOCA', 'fig', 'Handhole', 425, 655, 'der'],
  ['PERSONA', 'fig', 'Person, 1.75 m', 710, 690, 'der'],
  // el detalle
  ['D_GOTEO', 'd', 'Drip points', 785, 470, 'izq'],
];

export const DESCRIPCION_EN = 'A stretch of a packed column 0.5 m in diameter in isometric, cut by the vertical plane through its axis, with a person standing on a platform for scale. From top to bottom: the liquid inlet, which drops to an orifice-pan distributor with four rectangular risers for the vapor, the liquid with its head and the jets that leave the orifices in the floor; the bed limiter, fastened to the wall; the upper bed of structured packing of corrugated sheet, in elements about 0.27 m tall, each one turned 90° from the one below, with its wall wiper; part of the column is left out. Under the bed, the support grid on its support ring; then the redistributor, with caps over its risers, and the start of the lower bed. The handhole faces the space between the two beds. The vapor goes up through the risers and the packing. A circle enlarges the drip points of the distributor, whose jets fall on the top face of the bed, between the bars of the limiter.';
