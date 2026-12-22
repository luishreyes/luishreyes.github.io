// Los nombres de las piezas de la columna de pared mojada (capítulo 38), en español, para la vista del libro. Cada
// rótulo: [ancla, vista ('fig', o 'd', el círculo de la pared del tubo), texto, x, y del texto, lado]. El lado dice por
// dónde llega la línea al texto: 'der' (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos de
// build.mjs (out/fig_data.json y out/detalle_data.json); x, y van en las unidades de la vista.
export const ROTULOS = [
  // la persona de referencia, a su derecha, entre el brazo y el bastidor
  ['PERSONA', 'fig', 'Persona\nde 1,75 m', 334, 970, 'der'],
  // a la izquierda, arriba de la persona
  ['REBOSE', 'fig', 'Rebose', 380, 120, 'izq'],
  ['TANQUE', 'fig', 'Tanque de carga', 380, 225, 'izq'],
  ['T_GAS_SALE', 'fig', 'Termómetro', 380, 330, 'izq'],
  ['TOMA_SALE', 'fig', 'Toma de muestra', 380, 385, 'izq'],
  ['ENTRADA_AGUA', 'fig', 'Entrada del agua', 380, 445, 'izq'],
  ['ROT_AGUA', 'fig', 'Rotámetro\ndel agua', 380, 505, 'izq'],
  ['VALVULA', 'fig', 'Válvula de aguja', 380, 578, 'izq'],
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
  ['D_INTERFAZ', 'd', 'Interfase', 1060, 80, 'der'],
  ['D_CAPA', 'd', 'Capa límite\ndel gas', 860, 290, 'izq'],
  ['D_GAS', 'd', 'Gas', 860, 190, 'izq'],
];
// El nombre del círculo, debajo: [texto, dx, dy]
export const PIES = [
  ['La pared del tubo, ampliada', 0, 0],
];

export const DESCRIPCION = 'Columna de pared mojada de laboratorio en isométrico, con una persona de pie a su lado como escala. Un tubo de vidrio de 50,8 mm por dentro va vertical en un bastidor de perfiles, sujeto por abrazaderas. Arriba, en un estante, el tanque de carga de acrílico con su rebose mantiene la cabeza del agua; el agua baja por una válvula de aguja y un rotámetro a la cabeza de la columna, un tramo de vidrio entre dos placas con una placa perforada de calma, donde rebosa por el borde biselado del tubo y forma una película que baja mojando la pared por dentro a lo largo de un metro. Abajo, el pie es otro tramo de vidrio sobre una cámara de acero: la película cae por el labio del tubo a un canal colector, que la lleva por un sello hidráulico en U a una bandeja de goteo sobre la mesa. El gas entra por una boquilla en la cámara, desde un soplador con su rotámetro o desde un cilindro con su regulador, pasa por la placa distribuidora, sube por el centro del tubo contra la película y sale por arriba. Cada extremo lleva un termómetro de carátula y una toma de muestra, y un manómetro en U mide la caída de presión entre el pie y la cabeza. Las flechas naranjas son el gas y las azules el agua. Un círculo amplía la pared del tubo a media altura: el vidrio, la película de agua, la interfase, la capa límite del gas y la velocidad del gas y de la superficie de la película.';

// Los rótulos de la lámina en inglés (libro.mjs --lamina): los mismos de la vista del libro web, con el mismo formato y su propia posición.
// El círculo va a la derecha, a la altura del tubo que amplía, para que su línea no cruce las de los rótulos.
export const ROTULOS_EN = [
  // la persona de referencia, a su derecha, entre el brazo y el bastidor
  ['PERSONA', 'fig', 'Person,\n1.75 m', 340, 970, 'der'],
  // a la izquierda, arriba de la persona
  ['REBOSE', 'fig', 'Overflow', 380, 120, 'izq'],
  ['TANQUE', 'fig', 'Head tank', 380, 225, 'izq'],
  ['T_GAS_SALE', 'fig', 'Thermometer', 380, 330, 'izq'],
  ['TOMA_SALE', 'fig', 'Sample tap', 380, 388, 'izq'],
  ['ENTRADA_AGUA', 'fig', 'Water inlet', 380, 452, 'izq'],
  ['ROT_AGUA', 'fig', 'Water rotameter', 380, 516, 'izq'],
  ['VALVULA', 'fig', 'Needle valve', 380, 580, 'izq'],
  ['BANDEJA', 'fig', 'Drip tray', 380, 1690, 'izq'],
  // a la derecha, de arriba abajo
  ['SALIDA_GAS', 'fig', 'Gas outlet', 975, 480, 'der'],
  ['CABEZA', 'fig', 'Head', 975, 524, 'der'],
  ['VERTEDERO', 'fig', 'Weir', 975, 568, 'der'],
  ['TUBO', 'fig', 'Glass tube', 975, 616, 'der'],
  ['MANOMETRO', 'fig', 'U-tube manometer', 975, 665, 'der'],
  ['ABRAZADERA', 'fig', 'Clamp', 975, 770, 'der'],
  ['PELICULA', 'fig', 'Water film', 975, 885, 'der'],
  ['BASTIDOR', 'fig', 'Frame', 975, 940, 'der'],
  ['COLECTOR', 'fig', 'Water collector', 975, 1010, 'der'],
  ['DISTRIBUIDORA', 'fig', 'Distributor plate', 975, 1070, 'der'],
  ['ROT_GAS', 'fig', 'Gas rotameter', 975, 1130, 'der'],
  ['ENTRADA_GAS', 'fig', 'Gas inlet', 975, 1190, 'der'],
  ['PIE', 'fig', 'Gas chamber', 975, 1250, 'der'],
  ['SELLO', 'fig', 'Liquid seal', 975, 1320, 'der'],
  ['CILINDRO', 'fig', 'Gas cylinder', 975, 1400, 'der'],
  ['SOPLADOR', 'fig', 'Blower', 975, 1470, 'der'],
  // el círculo
  ['D_INTERFAZ', 'd', 'Interface', 1335, 580, 'izq'],
  ['D_VIDRIO', 'd', 'Glass wall', 1420, 580, 'der'],
  ['D_GAS', 'd', 'Gas', 1205, 740, 'izq'],
  ['D_CAPA', 'd', 'Gas boundary\nlayer', 1300, 950, 'izq'],
  ['D_PELICULA', 'd', 'Water film', 1385, 950, 'der'],
];

export const DESCRIPCION_EN = 'Laboratory wetted-wall column in isometric view, with a person standing next to it for scale. A glass tube of 50.8 mm inside diameter stands vertically in a frame. A head tank with an overflow feeds the water through a needle valve and a rotameter to the head of the column, where it spills over the beveled rim of the tube and runs down the inside wall as a film, one meter long. At the foot, the film falls into an annular collector and leaves through a U-shaped liquid seal to a drip tray. The gas enters a chamber at the foot, from a blower with its rotameter or from a cylinder, crosses a distributor plate, rises through the tube against the film, and leaves at the top. Each end has a dial thermometer and a sample tap, and a U-tube manometer measures the pressure drop. A circle enlarges the wall of the tube: the glass, the water film, the interface, and the boundary layer of the gas.';
