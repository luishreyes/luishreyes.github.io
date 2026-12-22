// Los nombres de las piezas de los dos platos perforados en un tramo de la columna (capítulo 36), en español, para la
// vista del libro. Cada rótulo: [ancla, vista ('fig', o 'd', el detalle de la luz bajo el delantal), texto, x, y del
// texto, lado]. El lado dice por dónde llega la línea al texto:
// 'der' (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos de build.mjs (out/fig_data.json y out/detalle_data.json); x, y
// van en las unidades de la vista.
export const ROTULOS = [
  // a la izquierda, de arriba abajo
  ['FALDON_ENCIMA', 'fig', 'Bajante del\nplato de encima', 130, 230, 'izq'],
  ['arriba.CLARO', 'fig', 'Líquido claro', 130, 300, 'izq'],
  ['arriba.CALMA_ENTRADA', 'fig', 'Zona de calma\nde entrada', 130, 345, 'izq'],
  ['arriba.REGISTRO', 'fig', 'Panel de registro', 130, 405, 'izq'],
  ['arriba.ANILLO_CORTE', 'fig', 'Anillo soporte', 130, 445, 'izq'],
  ['arriba.GRAPA', 'fig', 'Grapa', 130, 485, 'izq'],
  ['arriba.ESPUMA', 'fig', 'Espuma', 130, 525, 'izq'],
  ['VAPOR', 'fig', 'Vapor', 130, 665, 'izq'],
  ['abajo.VERTEDERO', 'fig', 'Vertedero\nde salida', 130, 790, 'izq'],
  ['abajo.CALMA_SALIDA', 'fig', 'Zona de calma\nde salida', 130, 860, 'izq'],
  ['BAJANTE', 'fig', 'Bajante', 130, 990, 'izq'],
  // a la derecha, de arriba abajo
  ['MANO', 'fig', 'Mano', 860, 110, 'der'],
  ['arriba.TIRA', 'fig', 'Tira ciega', 860, 335, 'der'],
  ['arriba.PERFORADA', 'fig', 'Área perforada', 860, 400, 'der'],
  ['BOCA', 'fig', 'Boca de inspección', 860, 600, 'der'],
  ['arriba.FALDON', 'fig', 'Delantal del bajante', 860, 705, 'der'],
  ['arriba.HOLGURA', 'fig', 'Luz bajo\nel delantal', 860, 880, 'der'],
  ['CARCASA', 'fig', 'Columna', 860, 1010, 'der'],
  // el detalle
  ['D_ORIFICIO', 'd', 'Orificios de 5 mm', 285, 1225, 'izq'],
  ['D_BORDE', 'd', 'Borde del\nárea perforada', 285, 1290, 'izq'],
  ['D_VAPOR', 'd', 'Vapor por\nlos orificios', 285, 1405, 'izq'],
  ['D_DELANTAL', 'd', 'Borde del delantal', 655, 1210, 'der'],
  ['D_LIQ', 'd', 'Líquido del sello', 655, 1260, 'der'],
  ['D_LUZ', 'd', 'Luz de 40 mm', 655, 1325, 'der'],
  ['D_SELLO', 'd', 'Área de sello', 655, 1385, 'der'],
];
// El nombre del círculo, debajo: [texto, dx, dy]
export const PIES = [
  ['Luz bajo el delantal, ampliada', 0, 0],
];

export const DESCRIPCION = 'Tramo de una columna de platos de 0,8 m de diámetro en isométrico, cortado por el plano vertical que pasa por su eje y sigue el recorrido del líquido, con una mano como escala. Se ven dos platos perforados de un paso, a 0,61 m uno del otro, con los bajantes en lados opuestos. Cada plato tiene la cubierta en paneles, uno de ellos el panel de registro, el área perforada con orificios de 5 mm, las tiras ciegas, las zonas de calma de entrada y de salida, el vertedero de salida y el anillo soporte soldado a la pared de la columna, con sus grapas. El delantal del bajante deja una luz sobre el plato de abajo, y el líquido entra a ese plato por el área de sello. Entre los dos platos está la boca de inspección de la columna. Sobre cada plato hay espuma; en los bajantes, líquido claro; el vapor sube por los orificios. Un círculo amplía la luz de 40 mm bajo el delantal, con el líquido del área de sello que pasa por ella, el borde del área perforada con sus orificios y el vapor que sube por ellos.';

// La lámina de la edición impresa en inglés (--lamina) lleva los mismos rótulos, con su propia posición: [ancla, vista, texto, x, y, lado]
export const ROTULOS_EN = [
  // a la izquierda, de arriba abajo
  ['FALDON_ENCIMA', 'fig', 'Downcomer from\nthe tray above', 130, 230, 'izq'],
  ['arriba.CLARO', 'fig', 'Clear liquid', 130, 298, 'izq'],
  ['arriba.CALMA_ENTRADA', 'fig', 'Inlet\ncalming zone', 130, 345, 'izq'],
  ['arriba.ANILLO_CORTE', 'fig', 'Support ring', 130, 418, 'izq'],
  ['arriba.GRAPA', 'fig', 'Clip', 130, 456, 'izq'],
  ['arriba.ESPUMA', 'fig', 'Froth', 130, 494, 'izq'],
  ['arriba.REGISTRO', 'fig', 'Manway panel', 130, 532, 'izq'],
  ['VAPOR', 'fig', 'Vapor', 130, 665, 'izq'],
  ['abajo.VERTEDERO', 'fig', 'Outlet weir', 130, 785, 'izq'],
  ['abajo.CALMA_SALIDA', 'fig', 'Outlet\ncalming zone', 130, 860, 'izq'],
  ['BAJANTE', 'fig', 'Downcomer', 130, 990, 'izq'],
  // a la derecha, de arriba abajo
  ['MANO', 'fig', 'Hand', 860, 110, 'der'],
  ['arriba.TIRA', 'fig', 'Blanking strip', 860, 335, 'der'],
  ['arriba.PERFORADA', 'fig', 'Perforated area', 860, 400, 'der'],
  ['BOCA', 'fig', 'Column\nmanhole', 860, 600, 'der'],
  ['arriba.FALDON', 'fig', 'Downcomer apron', 860, 705, 'der'],
  ['arriba.HOLGURA', 'fig', 'Clearance under\nthe downcomer', 860, 840, 'der'],
  ['CARCASA', 'fig', 'Column shell', 860, 945, 'der'],
  // el detalle, a la derecha y abajo
  ['D_ORIFICIO', 'd', '5 mm holes', 790, 1240, 'izq'],
  ['D_BORDE', 'd', 'Edge of the\nperforated area', 790, 1277, 'izq'],
  ['D_VAPOR', 'd', 'Vapor through\nthe holes', 790, 1342, 'izq'],
  ['D_DELANTAL', 'd', 'Bottom edge\nof the apron', 1165, 1050, 'der'],
  ['D_LIQ', 'd', 'Seal liquid', 1165, 1125, 'der'],
  ['D_LUZ', 'd', '40 mm\nclearance', 1165, 1172, 'der'],
  ['D_SELLO', 'd', 'Seal area', 1165, 1248, 'der'],
];

export const DESCRIPCION_EN = 'Isometric cutaway of a section of a tray column 0.8 m in diameter, cut by the vertical plane that passes through its axis and follows the liquid, with a hand for scale. Two single-pass sieve trays 0.61 m apart have their downcomers on opposite sides. Each tray has a deck in panels, one of them the manway panel, a perforated area with 5 mm holes, blanking strips, inlet and outlet calming zones, an outlet weir and a support ring welded to the shell. Froth covers each tray and clear liquid fills the downcomers. A circle enlarges the 40 mm clearance under the downcomer apron, with the liquid of the seal area passing through it and the vapor rising through the holes.';
