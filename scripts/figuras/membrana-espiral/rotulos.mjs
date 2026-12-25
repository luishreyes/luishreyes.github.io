// Los nombres de las piezas del elemento de ósmosis inversa en espiral (capítulo 46), en español, para la vista del libro.
// Cada rótulo: [ancla, vista ('fig', o 'd', el círculo de las capas), texto, x, y del texto, lado]. El lado dice por dónde
// llega la línea al texto: 'der' (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos de build.mjs
// (out/fig_data.json y out/detalle_data.json); x, y van en las unidades de la vista.
export const ROTULOS = [
  // la cara de entrada, por encima
  ['ATD', 'fig', 'Dispositivo\nantitelescopio', 80, 385, 'izq'],
  ['TUBO', 'fig', 'Tubo de permeado', 190, 315, 'izq'],
  ['ENVOLTURA', 'fig', 'Envoltura', 345, 210, 'izq'],
  ['MANO', 'fig', 'Mano', 590, 70, 'izq'],
  // y por debajo
  ['SALIDA', 'fig', 'Salida del permeado', 42, 750, 'der'],
  ['ENTRADA', 'fig', 'Entrada del jugo', 110, 695, 'der'],
  // la hoja
  ['PEGA', 'fig', 'Borde pegado', 425, 800, 'izq'],
  ['HOJA', 'fig', 'Hoja desenrollada', 720, 830, 'der'],
  ['MALLA', 'fig', 'Malla de\nalimentación', 1165, 585, 'der'],
  ['MEMBRANA', 'fig', 'Membrana', 1165, 652, 'der'],
  ['TEJIDO', 'fig', 'Tejido de\npermeado', 1165, 694, 'der'],
  // la salida
  ['CONCENTRADO', 'fig', 'Concentrado', 895, 10, 'izq'],
  // el círculo de las capas
  ['D_CANAL', 'd', 'Canal del jugo', 1035, -28, 'izq'],
  ['D_SOPORTE', 'd', 'Soporte\nporoso', 1300, 372, 'der'],
  ['D_DENSA', 'd', 'Capa densa', 1300, 437, 'der'],
  ['D_PELICULA', 'd', 'Película\nconcentrada', 1300, 474, 'der'],
];

export const DESCRIPCION = 'Elemento de ósmosis inversa en espiral de 203 mm de diámetro y 1016 mm de largo, en isométrico, acostado y fuera de su carcasa, con una mano apoyada en la envoltura como escala. El dispositivo antitelescopio de la entrada va corrido hacia afuera y deja ver la cara del rollo: las hojas en espiral alrededor del tubo de permeado, con el canal del jugo entre una y otra. A la envoltura se le quita una ventana, por la que se ve la malla de alimentación de la última vuelta. Una hoja está desenrollada hacia el lector: la mitad de la entrada, completa, con sus bordes pegados; la mitad de la salida, en escalera, con la membrana de arriba, el tejido de permeado, la membrana de abajo y la malla de alimentación. Flechas ocres: el jugo entra por la cara y corre derecho a lo largo del elemento; una flecha café: el concentrado sale por el otro extremo. Flechas azules: el agua cruza la membrana, camina por el tejido de permeado, perpendicular al jugo, hasta el tubo, y sale por el extremo de la entrada. En un círculo, el corte de la hoja: el canal del jugo con los hilos de la malla, la película concentrada, la capa densa, el soporte poroso y el tejido de permeado, por donde el agua va hacia el tubo.';

// Los rótulos de la lámina en inglés (libro.mjs --lamina), con el mismo formato
export const ROTULOS_EN = [
  ['ATD', 'fig', 'Anti-telescoping\ndevice', 80, 378, 'izq'],
  ['TUBO', 'fig', 'Permeate tube', 190, 305, 'izq'],
  ['ENVOLTURA', 'fig', 'Outer wrap', 345, 200, 'izq'],
  ['MANO', 'fig', 'Hand', 590, 70, 'izq'],
  ['SALIDA', 'fig', 'Permeate outlet', 42, 755, 'der'],
  ['ENTRADA', 'fig', 'Juice inlet', 110, 695, 'der'],
  ['PEGA', 'fig', 'Glue line', 415, 798, 'izq'],
  ['HOJA', 'fig', 'Unrolled leaf', 720, 835, 'der'],
  ['MALLA', 'fig', 'Feed spacer', 1165, 595, 'der'],
  ['MEMBRANA', 'fig', 'Membrane', 1165, 640, 'der'],
  ['TEJIDO', 'fig', 'Permeate carrier', 1165, 685, 'der'],
  ['CONCENTRADO', 'fig', 'Concentrate', 890, 8, 'izq'],
  ['D_CANAL', 'd', 'Juice channel', 1035, -32, 'izq'],
  ['D_SOPORTE', 'd', 'Porous\nsupport', 1300, 372, 'der'],
  ['D_DENSA', 'd', 'Dense layer', 1300, 447, 'der'],
  ['D_PELICULA', 'd', 'Concentrated\nfilm', 1300, 489, 'der'],
];

export const DESCRIPCION_EN = 'Spiral-wound reverse-osmosis element, 203 mm in diameter and 1016 mm long, in isometric, lying outside its pressure vessel, with a hand resting on the outer wrap for scale. The anti-telescoping device at the inlet is moved outward and shows the face of the roll: the leaves spiraling around the permeate tube, with the juice channel between one leaf and the next. A window cut in the outer wrap shows the feed spacer of the last turn. One leaf is unrolled toward the reader: the inlet half is complete, with its edges glued; the outlet half is stepped back to show the top membrane, the permeate carrier, the bottom membrane, and the feed spacer. Ochre arrows: the juice enters through the face and runs straight along the element; a brown arrow: the concentrate leaves at the other end. Blue arrows: the water crosses the membrane, travels inside the permeate carrier at right angles to the juice until it reaches the tube, and leaves through the inlet end. In a circle, a section of the leaf: the juice channel with the strands of the spacer, the concentrated film, the dense layer, the porous support, and the permeate carrier, where the water flows toward the tube.';
