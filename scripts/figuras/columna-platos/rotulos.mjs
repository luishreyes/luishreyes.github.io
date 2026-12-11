// Los nombres de las piezas de la columna de platos de la destilación continua (el caso del licor madre de la pectina), en
// español, para la vista del libro. Cada rótulo: [ancla, texto, x, y del texto, lado]. El lado dice por dónde llega la
// línea al texto: 'der' (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos de build.mjs
// (out/fig_data.json); x, y van en las unidades de la vista.
export const ROTULOS = [
  // a la derecha, de arriba abajo: la cabeza, los platos, la alimentación, el rehervidor
  ['VAPOR_CABEZA', 'Vapor de cabeza', 724, 40, 'der'],
  ['platoT1.plato', 'Plato', 940, 500, 'der'],
  ['platoT2.bajante', 'Bajante', 940, 625, 'der'],
  ['plato2.vertedero', 'Plato de\nalimentación', 940, 985, 'der'],
  ['ALIM', 'Línea de\nalimentación', 940, 1095, 'der'],
  ['CUERPO', 'Columna', 940, 1230, 'der'],
  ['VAPOR_LINEA', 'Línea de vapor de\ncalentamiento', 940, 1470, 'der'],
  ['CORAZA', 'Rehervidor', 940, 1604, 'der'],
    ['TRAMPA', 'Trampa de condensado', 940, 1712, 'der'],
  // en el hueco de la ruptura, entre las dos subidas
  ['REFLUJO_LINEA', 'Línea de\nreflujo', 505, 700, 'der'],
  // a la izquierda, de arriba abajo: el condensador, el tambor, la bomba y el pie de la columna
  ['CONDENSADOR', 'Condensador', 330, 1330, 'izq'],
  ['TAMBOR', 'Tambor\nde reflujo', 120, 1620, 'izq'],
  ['DESTILADO', 'Salida de\ndestilado', 100, 1730, 'izq'],
  ['BOMBA', 'Bomba\nde reflujo', 120, 1800, 'izq'],
  ['FONDO', 'Salida\nde fondos', 600, 1670, 'izq'],
  ['PERSONA', 'Persona de 1,75 m', 470, 1900, 'der'],
  ['FALDON', 'Faldón', 600, 1760, 'izq'],
];

export const DESCRIPCION = 'Columna de platos de destilación continua en isométrico, cortada por el plano de su eje, con una persona de 1,75 m al pie como escala. Un tramo del cuerpo está interrumpido: se dibujan los cinco platos de abajo, con el de alimentación, y los cuatro de arriba. Cada plato tiene su bajante, de lados alternos. A la derecha, el rehervidor de termosifón con su línea de vapor de calentamiento y su trampa; a la izquierda, el condensador, el tambor de reflujo y la bomba, con las líneas de vapor de cabeza, de reflujo y de destilado.';
