// Los nombres de las piezas de la columna de pared mojada (capítulo 38), en español, para la vista del libro. Cada
// rótulo: [ancla, vista ('fig', o 'd', el círculo de la pared del tubo), texto, x, y del texto, lado]. El lado dice por
// dónde llega la línea al texto: 'der' (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos de
// build.mjs (out/fig_data.json y out/detalle_data.json); x, y van en las unidades de la vista.
export const ROTULOS = [
  // a la izquierda, arriba de la persona
  ['REBOSE', 'fig', 'Rebose', 380, 120, 'izq'],
  ['TANQUE', 'fig', 'Tanque de carga', 380, 225, 'izq'],
  ['T_GAS_SALE', 'fig', 'Termómetro', 380, 330, 'izq'],
  ['TOMA_SALE', 'fig', 'Toma de muestra', 380, 385, 'izq'],
  ['ENTRADA_AGUA', 'fig', 'Entrada del agua', 380, 470, 'izq'],
  ['ROT_AGUA', 'fig', 'Rotámetro\ndel agua', 380, 545, 'izq'],
  ['VALVULA', 'fig', 'Válvula de aguja', 380, 625, 'izq'],
  // a la derecha, de arriba abajo
  ['SALIDA_GAS', 'fig', 'Salida del gas', 975, 485, 'der'],
  ['CABEZA', 'fig', 'Cabeza', 975, 540, 'der'],
  ['VERTEDERO', 'fig', 'Vertedero', 975, 595, 'der'],
  ['MANOMETRO', 'fig', 'Manómetro en U', 975, 690, 'der'],
  ['TUBO', 'fig', 'Tubo de vidrio', 975, 750, 'der'],
  ['ABRAZADERA', 'fig', 'Abrazadera', 975, 810, 'der'],
  ['PELICULA', 'fig', 'Película de agua', 975, 885, 'der'],
  ['BASTIDOR', 'fig', 'Bastidor', 975, 945, 'der'],
  ['COLECTOR', 'fig', 'Colector del agua', 975, 1030, 'der'],
  ['DISTRIBUIDORA', 'fig', 'Placa distribuidora', 975, 1085, 'der'],
  ['ROT_GAS', 'fig', 'Rotámetro del gas', 975, 1140, 'der'],
  ['ENTRADA_GAS', 'fig', 'Entrada del gas', 975, 1195, 'der'],
  ['PIE', 'fig', 'Cámara del gas', 975, 1250, 'der'],
  ['SELLO', 'fig', 'Sello hidráulico', 975, 1320, 'der'],
  ['CILINDRO', 'fig', 'Cilindro del gas', 975, 1400, 'der'],
  ['SOPLADOR', 'fig', 'Soplador', 975, 1470, 'der'],
  // abajo, a la izquierda, debajo de la persona
  ['BANDEJA', 'fig', 'Bandeja de goteo', 380, 1720, 'izq'],
  // el círculo
  ['D_VIDRIO', 'd', 'Pared de vidrio', 1225, 150, 'der'],
  ['D_PELICULA', 'd', 'Película', 1215, 365, 'der'],
  ['D_INTERFAZ', 'd', 'Interfaz', 1060, 80, 'der'],
  ['D_CAPA', 'd', 'Capa límite\ndel gas', 860, 290, 'izq'],
  ['D_GAS', 'd', 'Gas', 860, 190, 'izq'],
];
// El nombre del círculo, debajo: [texto, dx, dy]
export const PIES = [
  ['La pared del tubo, ampliada', 0, 0],
];

export const DESCRIPCION = 'Columna de pared mojada de laboratorio en isométrico, con una persona de pie a su lado como escala. Un tubo de vidrio de 50,8 mm por dentro va vertical en un bastidor de perfiles, sujeto por abrazaderas. Arriba, en un estante, el tanque de carga de acrílico con su rebose mantiene la cabeza del agua; el agua baja por una válvula de aguja y un rotámetro a la cabeza de la columna, un tramo de vidrio entre dos placas con una placa perforada de calma, donde rebosa por el borde biselado del tubo y forma una película que baja mojando la pared por dentro a lo largo de un metro. Abajo, el pie es otro tramo de vidrio sobre una cámara de acero: la película cae por el labio del tubo a un canal colector, que la lleva por un sello hidráulico en U a una bandeja de goteo sobre la mesa. El gas entra por una boquilla en la cámara, desde un soplador con su rotámetro o desde un cilindro con su regulador, pasa por la placa distribuidora, sube por el centro del tubo contra la película y sale por arriba. Cada extremo lleva un termómetro de carátula y una toma de muestra, y un manómetro en U mide la caída de presión entre el pie y la cabeza. Las flechas naranjas son el gas y las azules el agua. Un círculo amplía la pared del tubo a media altura: el vidrio, la película de agua, la interfaz, la capa límite del gas y la velocidad del gas y de la superficie de la película.';
