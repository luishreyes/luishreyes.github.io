// Los nombres de las piezas del secador rotatorio (capítulo 43), en español, para la vista del libro. Cada rótulo:
// [ancla, vista ('fig', o 'd', la sección del tambor), texto, x, y del texto, lado]. El lado dice por dónde llega la línea
// al texto: 'der' (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos de build.mjs
// (out/fig_data.json y out/detalle_data.json); x, y van en las unidades de la vista.
export const ROTULOS = [
  // arriba, de izquierda a derecha
  ['CASCARA_IN', 'fig', 'Cáscara prensada\ncon melaza', 245, 14, 'der'],
  ['SELLO', 'fig', 'Sello', 262, 66, 'der'],
  ['ESPIRAL', 'fig', 'Levantadores\nen espiral', 322, 66, 'der'],
  ['TAMBOR', 'fig', 'Secador D-501', 404, 112, 'der'],
  ['CORONA', 'fig', 'Corona\ny piñón', 474, 144, 'der'],
  // la sección del tambor
  ['D_LEV', 'd', 'Levantadores', 798, 16, 'der'],
  ['D_CORTINA', 'd', 'Cortina\nde cáscara', 798, 60, 'der'],
  ['D_CARGA', 'd', 'Carga', 798, 158, 'der'],
  // a la derecha
  ['CICLON', 'fig', 'Ciclón\nS-501', 1003, 206, 'der'],
  ['CASCARA_OUT', 'fig', 'Cáscara\nseca', 1003, 420, 'der'],
  ['VENTILADOR', 'fig', 'Ventilador\nC-501', 950, 612, 'der'],
  // debajo del tambor
  ['LLANTA2', 'fig', 'Llanta\ny rodillos', 652, 408, 'izq'],
  ['PERSONA', 'fig', 'Persona\nde 1,75 m', 556, 462, 'der'],
  // abajo, de izquierda a derecha
  ['HORNO', 'fig', 'Cámara de combustión\nH-501', 100, 545, 'der'],
  ['QUEMADOR', 'fig', 'Quemador de gas', 330, 575, 'der'],
  ['REC', 'fig', 'Gases recirculados', 500, 606, 'der'],
  ['RAMA', 'fig', 'Gases a E-501', 692, 640, 'izq'],
];

export const DESCRIPCION = 'Secador rotatorio de cascada D-501 en isométrico, con una persona de pie como escala. A la izquierda, la cámara de combustión H-501, abierta por el plano de su eje para ver el refractario y la llama del quemador; el ducto de gases calientes da dos codos de 90° y entra a la caja del extremo de alimentación, por cuyo techo baja el conducto de la cáscara prensada con melaza, que llega en un tornillo. El tambor, interrumpido en tres lugares, está abierto en dos ventanas por el plano vertical de su eje: en la primera, los levantadores en espiral del primer metro; en la segunda, los levantadores que suben la cáscara, la cortina que cae a través del gas y la carga del fondo, naranja y húmeda antes de la interrupción y parda y seca después. Por fuera van las dos llantas sobre sus rodillos, el rodillo de empuje, la corona con su piñón, su reductor y su motor, y los sellos de los dos extremos. A la derecha, la caja de descarga, con el tornillo de la cáscara seca debajo, el ciclón S-501 con su válvula rotatoria, y el ventilador C-501, que manda los gases por una te con dos mariposas: una rama va a E-501 y la otra vuelve por el piso al final de la cámara de combustión. Encima del tambor, más grande, su sección vista desde la descarga, con los levantadores de borde doblado, la cortina, la carga y el sentido del giro. Los instrumentos TI-502 y TT-501 miden la temperatura del gas a la entrada y a la salida.';

// Los rótulos de la lámina en inglés (libro.mjs --lamina), con el mismo formato
export const ROTULOS_EN = [
  // arriba, de izquierda a derecha
  ['CASCARA_IN', 'fig', 'Pressed peel\nwith molasses', 245, 22, 'der'],
  ['SELLO', 'fig', 'Seal', 262, 72, 'der'],
  ['ESPIRAL', 'fig', 'Spiral flights', 322, 82, 'der'],
  ['TAMBOR', 'fig', 'Dryer D-501', 404, 112, 'der'],
  ['CORONA', 'fig', 'Girth gear\nand pinion', 474, 146, 'der'],
  // la sección del tambor
  ['D_LEV', 'd', 'Lifting flights', 798, 16, 'der'],
  ['D_CORTINA', 'd', 'Curtain of peel', 798, 66, 'der'],
  ['D_CARGA', 'd', 'Holdup', 798, 158, 'der'],
  // a la derecha
  ['CICLON', 'fig', 'Cyclone\nS-501', 1003, 208, 'der'],
  ['CASCARA_OUT', 'fig', 'Dried\npeel', 1003, 422, 'der'],
  ['VENTILADOR', 'fig', 'Fan C-501', 950, 612, 'der'],
  // debajo del tambor
  ['LLANTA2', 'fig', 'Riding ring and\ntrunnion rolls', 652, 410, 'izq'],
  ['PERSONA', 'fig', '1.75 m person', 556, 466, 'der'],
  // abajo, de izquierda a derecha
  ['HORNO', 'fig', 'Combustion\nchamber H-501', 100, 540, 'der'],
  ['QUEMADOR', 'fig', 'Gas burner', 330, 575, 'der'],
  ['REC', 'fig', 'Recycled gas', 500, 604, 'der'],
  ['RAMA', 'fig', 'Gas to E-501', 692, 638, 'izq'],
];

export const DESCRIPCION_EN = 'Cascade rotary dryer D-501 in isometric, with a standing person for scale. On the left, the combustion chamber H-501, opened along the plane of its axis to show the refractory and the flame of the burner; the hot gas duct makes two 90-degree bends and enters the head box at the feed end, through whose roof drops the chute of the pressed peel with molasses, which arrives in a screw conveyor. The drum, broken in three places, is open in two windows along the vertical plane of its axis: in the first, the spiral flights of the first meter; in the second, the lifting flights that raise the peel, the curtain that falls through the gas, and the holdup at the bottom, orange and wet before the break and brown and dry after it. Outside are the two riding rings on their trunnion rolls, the thrust roll, the girth gear with its pinion, gear reducer, and motor, and the seals at both ends. On the right, the discharge box with the screw conveyor of the dried peel under it, the cyclone S-501 with its rotary valve, and the fan C-501, which sends the gas to a tee with two butterfly dampers: one branch goes to E-501 and the other returns along the floor to the end of the combustion chamber. Above the drum, enlarged, its cross section seen from the discharge end, with the lipped flights, the curtain, the holdup, and the direction of rotation. The instruments TI-502 and TT-501 measure the gas temperature at the inlet and at the outlet.';
