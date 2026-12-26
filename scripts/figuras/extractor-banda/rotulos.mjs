// Los nombres de las piezas del extractor de percolación de banda (capítulo 41). Cada rótulo: [ancla, vista ('fig', o
// 'd', el círculo de las hojuelas), texto, x, y del texto, lado]. El lado dice por dónde llega la línea al texto: 'der'
// (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos de build.mjs y de detalle.mjs (out/*.json);
// x, y van en las unidades de la vista.
export const ROTULOS = [
  // arriba, sobre la mitad de la alimentación
  ['TOLVA', 'fig', 'Tolva de alimentación', 262, 40, 'der'],
  ['COMPUERTA', 'fig', 'Compuerta de nivel', 262, 86, 'der'],
  ['DISTRIBUIDOR', 'fig', 'Distribuidor', 446, 132, 'der'],
  ['RASTRILLO', 'fig', 'Rastrillo', 370, 132, 'izq'],
  ['LECHO_T', 'fig', 'Lecho de hojuelas', 612, 84, 'der'],
  // sobre la mitad de la descarga
  ['HEXANO', 'fig', 'Hexano limpio', 690, 206, 'der'],
  ['VAPORES', 'fig', 'Salida de\nvapores', 906, 244, 'izq'],
  ['DRENAJE', 'fig', 'Drenaje final', 1012, 282, 'der'],
  // a la derecha
  ['RASPADOR', 'fig', 'Raspador\nrotatorio', 1184, 420, 'der'],
  ['BANDA_VUELTA', 'fig', 'Banda\nperforada', 1184, 556, 'der'],
  ['MARCA', 'fig', 'Marca a\ndesolventizar', 1126, 742, 'der'],
  // abajo
  ['TOLVA_MISCELA', 'fig', 'Tolva de\nmiscela', 852, 706, 'der'],
  ['PERSONA', 'fig', 'Persona\nde 1,75 m', 552, 706, 'der'],
  ['BOMBA1', 'fig', 'Bomba de\nsección', 262, 646, 'der'],
  ['RECUPERACION', 'fig', 'Miscela a\nrecuperación', 2, 566, 'der'],
  // el círculo
  ['D_SOLUCION', 'd', 'Solución\nretenida', 886, 32, 'izq'],
  ['D_CELULA', 'd', 'Aceite en\ncélulas enteras', 886, 130, 'izq'],
];
// el centro del círculo de detalle y su escala, en la web y en la lámina
export const POS_ES = [1030, 85, 1], POS_EN = [1030, 85, 1];
// los números de las secciones: [ancla, número, dx, dy]
export const NUMEROS = { letra: 21, letraLamina: 22, lista: [['SEC1', '1'], ['SEC2', '2'], ['SEC6', '6'], ['LINEA3', '3', 12, 2], ['LINEA5', '5', -12, -2]] };

export const DESCRIPCION = 'Extractor de percolación de banda en isométrico, sin la pared larga que mira al lector ni la mitad de adelante del techo, interrumpido entre las secciones 2 y 6, con una persona de 1,75 m de pie delante como escala. La hojuela baja por la tolva de alimentación, a la izquierda, pasa por debajo de la compuerta de nivel y avanza hacia la derecha en un lecho de 0,8 m sobre la banda perforada. En cada sección un distribuidor rocía el lecho, el líquido baja entre las hojuelas, atraviesa la banda y cae a la tolva de miscela que está entre los dos tramos de la banda; un rastrillo cierra la sección. Delante de la máquina, la bomba de cada sección sube lo que recogió su tolva al distribuidor de la sección anterior: la de la 2 lo lleva a la 1, y la de la 6 a la 5. El hexano limpio entra por la última sección y la miscela sale de la primera a recuperación. Después de la sección 6 hay un tramo sin rocío, el drenaje final; al final, un raspador rotatorio desmorona el lecho, y la marca cae a una tolva con válvula rotativa. Un círculo amplía unas hojuelas del lecho escurrido, en corte: la solución que no escurre queda en los contactos, en las caras y en las células rotas, y unas pocas células enteras guardan su aceite.';

// Los rótulos de la lámina en inglés (libro.mjs --lamina), con el mismo formato
export const ROTULOS_EN = [
  ['TOLVA', 'fig', 'Feed hopper', 262, 40, 'der'],
  ['COMPUERTA', 'fig', 'Bed-level damper', 262, 86, 'der'],
  ['DISTRIBUIDOR', 'fig', 'Spray\ndistributor', 446, 122, 'der'],
  ['RASTRILLO', 'fig', 'Hinged rake', 370, 132, 'izq'],
  ['LECHO_T', 'fig', 'Flake bed', 612, 84, 'der'],
  ['HEXANO', 'fig', 'Fresh hexane', 690, 206, 'der'],
  ['VAPORES', 'fig', 'Vapor\noutlet', 906, 244, 'izq'],
  ['DRENAJE', 'fig', 'Final drain', 1012, 282, 'der'],
  ['RASPADOR', 'fig', 'Rotary\nscraper', 1184, 420, 'der'],
  ['BANDA_VUELTA', 'fig', 'Perforated\nbelt', 1184, 556, 'der'],
  ['MARCA', 'fig', 'Marc to\ndesolventizer', 1126, 742, 'der'],
  ['TOLVA_MISCELA', 'fig', 'Miscella\nhopper', 852, 706, 'der'],
  ['PERSONA', 'fig', '1.75 m\nperson', 552, 706, 'der'],
  ['BOMBA1', 'fig', 'Section\npump', 262, 646, 'der'],
  ['RECUPERACION', 'fig', 'Miscella to\nrecovery', 2, 566, 'der'],
  ['D_SOLUCION', 'd', 'Retained\nsolution', 886, 32, 'izq'],
  ['D_CELULA', 'd', 'Oil in\nintact cells', 886, 130, 'izq'],
];

export const DESCRIPCION_EN = 'A belt percolation extractor in isometric, without the long wall on the reader\'s side and the front half of the roof, broken between sections 2 and 6, with a 1.75 m person standing in front for scale. The flake comes down the feed hopper on the left, passes under the bed-level damper and moves to the right as a bed 0.8 m deep on the perforated belt. In each section a distributor sprays the bed; the liquid drains between the flakes, passes through the belt and falls into the miscella hopper between the two runs of the belt; a rake closes the section. In front of the machine, the pump of each section lifts what its hopper collected to the distributor of the section before it: the one of section 2 feeds section 1, and the one of section 6 feeds section 5. The fresh hexane enters at the last section and the miscella leaves the first one for recovery. After section 6 comes a stretch without spray, the final drain; at the end a rotary scraper crumbles the bed, and the marc falls into a hopper with a rotary valve. A circle enlarges a few flakes of the drained bed, in section: the solution that does not drain stays at the contacts, on the faces and in the broken cells, and a few intact cells keep their oil.';
