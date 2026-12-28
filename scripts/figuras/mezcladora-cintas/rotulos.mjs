// Los nombres de las piezas de la mezcladora de cintas (capítulo 9). Cada rótulo: [ancla, vista ('fig', o 'det', el círculo
// del extremo del eje), texto, x, y del texto, lado]. El lado dice por dónde llega la línea al texto: 'der' (el texto queda
// a la derecha de la línea) o 'izq'. Las anclas son puntos de build.mjs (out/*.json); x, y van en las unidades de la vista.
// El centro y el radio del círculo de detalle, y la letra de la web, también en esas unidades.
export const POS = [872, 108], RD = 160, LETRA = 18;
export const ROTULOS = [
  // arriba: la persona y lo que va sobre la cubierta
  ['PERSONA', 'fig', 'Persona\nde 1,75 m', 196, 20, 'der'],
  ['PUERTA', 'fig', 'Puerta de carga\ncon rejilla', 320, 92, 'izq'],
  ['INT', 'fig', 'Cinta interior', 450, 40, 'izq'],
  ['CARBONATO', 'fig', 'Entrada del\ncarbonato', 500, 4, 'der'],
  ['VENTEO', 'fig', 'Filtro\nde venteo', 676, 108, 'izq'],
  // el círculo del extremo del eje
  ['D_AIRE', 'det', 'Aire de purga', 744, -22, 'izq'],
  ['D_EMP', 'det', 'Empaquetadura\ndel sello', 704, 58, 'izq'],
  ['D_ROD', 'det', 'Rodamiento\nexterior', 940, 300, 'der'],
  ['MOTOR', 'fig', 'Motorreductor', 924, 368, 'izq'],
  // abajo, debajo de la artesa
  ['LOTE', 'fig', 'Lote', 296, 690, 'izq'],
  ['ARTESA', 'fig', 'Artesa', 330, 722, 'izq'],
  ['EXT', 'fig', 'Cinta exterior', 368, 754, 'izq'],
  ['EJE', 'fig', 'Eje y brazos', 402, 786, 'izq'],
  ['COMPUERTA', 'fig', 'Compuerta\nde descarga', 444, 818, 'izq'],
  ['ENSACADO', 'fig', 'Al ensacado', 508, 690, 'der'],
  ['ACTUADOR', 'fig', 'Actuador', 645, 636, 'izq'],
];
export const DESCRIPCION = 'Mezcladora de cintas de la premezcla en isométrico, sin la mitad de la artesa y de la cubierta que mira al lector, con una persona de 1,75 m de pie en una tarima, junto a la puerta de carga, como escala. La artesa es un medio cilindro de 0,99 m de diámetro y 1,98 m de largo con paredes rectas encima, cortado por el plano del eje, y el lote llega un poco por encima del eje. Los brazos del eje llevan dos cintas helicoidales: la exterior, que pasa cerca de la pared, y la interior, más angosta y más oscura. Cada cinta cambia de mano en el centro, y la interior tiene siempre la mano contraria a la de la exterior. Cuatro flechas pardas muestran el camino del polvo: abajo, cerca de la pared, la cinta exterior lo lleva de los dos extremos al centro; más arriba, cerca del eje, la interior lo devuelve del centro a los extremos. Una flecha negra muestra el giro: por delante, las cintas suben. El carbonato baja de la tolva báscula por una válvula y un fuelle en el centro de la cubierta, los ingredientes menores entran por la puerta de carga con rejilla y el aire sale por el filtro de venteo. En el centro del fondo está la compuerta de descarga, cerrada, con la posición abierta a trazos y el actuador detrás; una flecha lleva el lote al ensacado. A la derecha, el motorreductor mueve el eje por un acople con su guarda amarilla. Arriba a la derecha, un círculo muestra en corte el extremo del eje: el aire de purga baja al anillo del sello y sale hacia la artesa, la empaquetadura cierra el sello por el otro lado y, después de un espacio abierto, el rodamiento queda por fuera, en su soporte con grasa.';

// Los rótulos de la lámina en inglés (libro.mjs --lamina), con el mismo formato
export const ROTULOS_EN = [
  ['PERSONA', 'fig', '1.75 m\nperson', 196, 20, 'der'],
  ['PUERTA', 'fig', 'Charging door\nwith grid', 320, 92, 'izq'],
  ['INT', 'fig', 'Inner ribbon', 450, 40, 'izq'],
  ['CARBONATO', 'fig', 'Carbonate\ninlet', 500, 4, 'der'],
  ['VENTEO', 'fig', 'Vent\nfilter', 676, 108, 'izq'],
  ['D_AIRE', 'det', 'Purge air', 744, -22, 'izq'],
  ['D_EMP', 'det', 'Shaft\npacking', 704, 58, 'izq'],
  ['D_ROD', 'det', 'Outboard\nbearing', 940, 300, 'der'],
  ['MOTOR', 'fig', 'Gearmotor', 924, 368, 'izq'],
  ['LOTE', 'fig', 'Batch', 296, 690, 'izq'],
  ['ARTESA', 'fig', 'Trough', 330, 722, 'izq'],
  ['EXT', 'fig', 'Outer ribbon', 368, 754, 'izq'],
  ['EJE', 'fig', 'Shaft and arms', 402, 786, 'izq'],
  ['COMPUERTA', 'fig', 'Discharge\ngate', 444, 818, 'izq'],
  ['ENSACADO', 'fig', 'To bagging', 508, 690, 'der'],
  ['ACTUADOR', 'fig', 'Actuator', 645, 636, 'izq'],
];
export const DESCRIPCION_EN = 'The ribbon blender of the premix in isometric, without the half of the trough and of the cover on the reader\'s side, with a 1.75 m person standing on a platform beside the charging door for scale. The trough is a half cylinder 0.99 m in diameter and 1.98 m long with straight walls above it, cut by the plane of the shaft, and the batch comes a little above the shaft. The arms of the shaft carry two helical ribbons: the outer one, which passes close to the wall, and the inner one, narrower and darker. Each ribbon changes hand at the center, and the inner ribbon is always of the opposite hand to the outer one. Four brown arrows show the path of the powder: at the bottom, near the wall, the outer ribbon carries it from both ends to the center; higher up, near the shaft, the inner ribbon returns it from the center to the ends. A black arrow shows the rotation: on the near side the ribbons rise. The carbonate comes down from the weigh hopper through a valve and a flexible sleeve at the center of the cover, the minor ingredients go in through the charging door with its grid, and the air leaves through the vent filter. At the center of the bottom is the discharge gate, closed, with its open position in dashed lines and the actuator behind it; an arrow takes the batch to bagging. On the right, the gearmotor turns the shaft through a coupling under a yellow guard. At the top right, a circle shows the end of the shaft in section: the purge air comes down to the ring of the seal and leaves toward the trough, the packing closes the other side of the seal and, after an open gap, the bearing sits outside, in its housing with grease.';
