// Los nombres de las piezas de los dos platos perforados en un tramo de la columna (capítulo 36), en español, para la
// vista del libro. Cada rótulo: [ancla, texto, x, y del texto, lado]. El lado dice por dónde llega la línea al texto:
// 'der' (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos de build.mjs (out/fig_data.json); x, y
// van en las unidades de la vista.
export const ROTULOS = [
  // a la izquierda, de arriba abajo
  ['FALDON_ENCIMA', 'Bajante del\nplato de encima', 130, 230, 'izq'],
  ['arriba.CLARO', 'Líquido claro', 130, 300, 'izq'],
  ['arriba.CALMA_ENTRADA', 'Zona de calma\nde entrada', 130, 345, 'izq'],
  ['arriba.REGISTRO', 'Panel de registro', 130, 405, 'izq'],
  ['arriba.ANILLO_CORTE', 'Anillo soporte', 130, 445, 'izq'],
  ['arriba.GRAPA', 'Grapa', 130, 485, 'izq'],
  ['arriba.ESPUMA', 'Espuma', 130, 525, 'izq'],
  ['VAPOR', 'Vapor', 130, 665, 'izq'],
  ['abajo.VERTEDERO', 'Vertedero\nde salida', 130, 790, 'izq'],
  ['abajo.FALDON', 'Faldón', 130, 930, 'izq'],
  ['BAJANTE', 'Bajante', 130, 990, 'izq'],
  // a la derecha, de arriba abajo
  ['arriba.TIRA', 'Tira ciega', 860, 335, 'der'],
  ['arriba.PERFORADA', 'Área perforada', 860, 400, 'der'],
  ['arriba.VERTEDERO', 'Vertedero de salida', 860, 450, 'der'],
  ['arriba.CALMA_SALIDA', 'Zona de calma\nde salida', 860, 520, 'der'],
  ['BOCA', 'Boca de inspección', 860, 620, 'der'],
  ['arriba.FALDON', 'Faldón del bajante', 860, 705, 'der'],
  ['abajo.CLARO', 'Líquido claro', 860, 870, 'der'],
  ['arriba.HOLGURA', 'Holgura bajo\nel faldón', 860, 920, 'der'],
  ['abajo.SELLO', 'Área de sello', 860, 995, 'der'],
  ['CARCASA', 'Carcasa', 860, 1065, 'der'],
];

export const DESCRIPCION = 'Tramo de una columna de platos de 0,8 m de diámetro en isométrico, cortado por el plano vertical que pasa por su eje y sigue el recorrido del líquido, con una mano como escala. Se ven dos platos perforados de un paso, a 0,61 m uno del otro, con los bajantes en lados opuestos. Cada plato tiene la cubierta en paneles, uno de ellos el panel de registro, el área perforada con orificios de 5 mm, las tiras ciegas, las zonas de calma de entrada y de salida, el vertedero de salida y el anillo soporte soldado a la carcasa, con sus grapas. El faldón del bajante deja una holgura sobre el plato de abajo, y el líquido entra a ese plato por el área de sello. Entre los dos platos está la boca de inspección de la carcasa. Sobre cada plato hay espuma; en los bajantes, líquido claro; el vapor sube por los orificios.';
