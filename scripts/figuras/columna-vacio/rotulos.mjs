// Los nombres de las piezas de la columna empacada de rectificación por lotes al vacío (capítulo 35), en español, para la
// vista del libro; los mismos que usa el texto del capítulo. Cada rótulo: [ancla, texto, x, y del texto, lado]. El lado
// dice por dónde llega la línea al texto: 'der' (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos
// de build.mjs (out/fig_data.json); x, y van en las unidades de la vista.
export const ROTULOS = [
  // a la izquierda, de arriba abajo: la línea de vapor, el transmisor, los internos de la columna y el calderín
  ['VAPOR_LINEA', 'Línea de vapor', 440, 35, 'izq'],
  ['PT', 'Transmisor\nde presión', 280, 170, 'izq'],
  ['DISTRIBUIDOR', 'Distribuidor\nde plato', 280, 380, 'izq'],
  ['RETENEDOR', 'Retenedor', 280, 455, 'izq'],
  ['SECCION', 'Sección de\nempaque', 280, 510, 'izq'],
  ['EMPAQUE', 'Empaque\nestructurado', 280, 590, 'izq'],
  ['SOPORTE', 'Rejilla\nde soporte', 280, 665, 'izq'],
  ['MIRILLA', 'Mirilla', 250, 740, 'izq'],
  ['CALDERIN', 'Calderín', 250, 790, 'izq'],
  ['TERMOPOZO', 'Termopozo', 250, 840, 'izq'],
  ['CHAQUETA_B', 'Chaqueta', 250, 895, 'izq'],
  ['NIVEL', 'Residuo', 250, 950, 'izq'],
  // abajo, a la izquierda: el agua de la chaqueta, la salida del residuo y la persona
  ['AGUA_CHAQ', 'Agua caliente\na presión', 300, 1165, 'izq'],
  ['RESIDUO_VALV', 'Salida\ndel residuo', 300, 1225, 'izq'],
  ['PERSONA', 'Persona\nde 1,75 m', 30, 1250, 'der'],
  // en el centro: el aislamiento, el reflujo, el rompedor de vacío y el múltiple del destilado
  ['AISLAMIENTO', 'Aislamiento', 430, 540, 'der'],
  ['REFLUJO', 'Línea de reflujo', 610, 480, 'der'],
  ['ROMPE', 'Rompedor de vacío\ncon nitrógeno', 500, 640, 'der'],
  ['MULTIPLE', 'Múltiple del destilado', 620, 725, 'der'],
  // a la derecha, de arriba abajo: el condensador, el divisor y la trampa fría
  ['CONDENSADOR', 'Condensador', 700, 125, 'der'],
  ['AGUA_HELADA_ENTRA', 'Agua helada', 1020, 280, 'der'],
  ['DIVISOR', 'Divisor de reflujo', 1020, 365, 'der'],
  ['VENTEO', 'Venteo', 1020, 480, 'der'],
  ['DESTILADO', 'Línea de destilado', 1020, 575, 'der'],
  ['MULT_VACIO', 'Múltiple de vacío', 1020, 770, 'der'],
  ['GLICOL', 'Glicol frío', 1020, 690, 'der'],
  ['TRAMPA', 'Trampa fría', 1020, 880, 'der'],
  ['A_BOMBA', 'A la bomba\nde vacío', 1020, 990, 'der'],
  // abajo: los tres recibos de los cortes
  ['REC0', 'Recibo de\nla cabeza', 470, 1255, 'der'],
  ['REC1', 'Recibo del\ncorazón', 640, 1255, 'der'],
  ['REC2', 'Recibo de\nla cola', 810, 1255, 'der'],
];

export const DESCRIPCION = 'Columna empacada de rectificación por lotes al vacío en isométrico, con una persona de 1,75 m como escala. El calderín, con su chaqueta de agua caliente y el residuo al final del lote, y el cuerpo de la columna van cortados por el plano de su eje: adentro se ven la rejilla de soporte, las cinco secciones de empaque estructurado de gasa, el retenedor y el distribuidor de plato con chimeneas. Arriba, la línea de vapor con el transmisor de presión lleva el vapor al condensador horizontal de agua helada, sobre su estructura; debajo, el divisor de reflujo devuelve el reflujo a la columna y manda el destilado al múltiple de los tres recibos de los cortes (cabeza, corazón y cola). Un múltiple de vacío une los recibos con la trampa fría, que recibe también el venteo del condensador y va a la bomba de vacío.';
