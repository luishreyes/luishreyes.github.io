// Los rótulos y las descripciones del secador de dos torres, en español (la vista del libro web) y en inglés (la lámina
// de la edición impresa). Las dos nombran las mismas piezas.
//
// Cada rótulo: [ancla, vista ('fig' o 'det'), texto, x, y del texto (primer renglón, en unidades de la vista), lado:
// 'der' (la línea llega por la izquierda del texto) o 'izq', y, si nombra dos piezas iguales, la segunda: [ancla, vista,
// x de donde sale su línea]]. Un texto con «\n» va en dos renglones.
export const ROTULOS = [
  ['RETENCION_A', 'fig', 'Válvulas de retención', 194, 16, 'der', ['RETENCION_B', 'fig', 338]],
  ['TORRE_A', 'fig', 'Torre V-401 A,\nsecando', 150, 156, 'izq'],
  ['MOJADA_T', 'det', 'Alúmina mojada', 26, 174, 'izq'],
  ['DIFUSOR', 'det', 'Difusor', 42, 438, 'der'],
  ['REJILLA_I', 'det', 'Rejilla y malla', 8, 459, 'der'],
  ['BOLAS_L', 'det', 'Bolas de cerámica', -36, 480, 'der'],
  ['AIRE_HUMEDO', 'fig', 'Entrada de\naire húmedo', 20, 594, 'der'],
  ['COALESCENTE_I', 'fig', 'Filtro\ncoalescente', 92, 652, 'izq'],
  ['AGUJA', 'fig', 'Línea de\npurga y\nválvula\nde aguja', 292, 182, 'izq'],
  ['SECA_D', 'fig', 'Alúmina\nseca', 238, 330, 'der'],
  ['ENTRADA_A', 'fig', 'Válvulas\nde entrada', 233, 408, 'der', ['ENTRADA_B', 'fig', 303]],
  ['CUERPO_ESC_A', 'fig', 'Válvulas de escape', 138, 826, 'der', ['CUERPO_ESC_B', 'fig', 266]],
  ['SILENCIADOR', 'fig', 'Silenciador', 249, 794, 'izq'],
  ['TORRE_B_D', 'fig', 'Torre V-401 B,\nen purga', 376, 478, 'der'],
  ['POLVO_C', 'fig', 'Filtro de polvo', 442, 246, 'der'],
  ['ROCIO', 'fig', 'Indicador del\npunto de rocío', 476, 270, 'der'],
  ['AIRE_SECO', 'fig', 'Salida de\naire seco', 576, 326, 'der'],
  ['CABEZA', 'fig', 'Persona\nde 1,75 m', 584, 376, 'der'],
];
export const ROTULOS_EN = [
  ['RETENCION_A', 'fig', 'Check valves', 194, 16, 'der', ['RETENCION_B', 'fig', 276]],
  ['TORRE_A', 'fig', 'Tower V-401 A,\ndrying', 150, 154, 'izq'],
  ['MOJADA_T', 'det', 'Wet alumina', 26, 174, 'izq'],
  ['DIFUSOR', 'det', 'Inlet diffuser', 42, 438, 'der'],
  ['REJILLA_I', 'det', 'Support grid and screen', 8, 460, 'der'],
  ['BOLAS_L', 'det', 'Ceramic balls', -36, 482, 'der'],
  ['AIRE_HUMEDO', 'fig', 'Wet air in', 24, 600, 'der'],
  ['COALESCENTE_I', 'fig', 'Coalescing\nfilter', 92, 652, 'izq'],
  ['AGUJA', 'fig', 'Purge line\nand needle\nvalve', 292, 182, 'izq'],
  ['SECA_D', 'fig', 'Dry\nalumina', 238, 330, 'der'],
  ['ENTRADA_A', 'fig', 'Inlet valves', 233, 414, 'der', ['ENTRADA_B', 'fig', 304]],
  ['CUERPO_ESC_A', 'fig', 'Exhaust valves', 136, 826, 'der', ['CUERPO_ESC_B', 'fig', 230]],
  ['SILENCIADOR', 'fig', 'Silencer', 228, 792, 'izq'],
  ['TORRE_B_D', 'fig', 'Tower V-401 B,\npurging', 376, 478, 'der'],
  ['POLVO_C', 'fig', 'Dust filter', 442, 246, 'der'],
  ['ROCIO', 'fig', 'Dew point\nindicator', 476, 270, 'der'],
  ['AIRE_SECO', 'fig', 'Dry air out', 576, 330, 'der'],
  ['CABEZA', 'fig', '1.75 m\nperson', 584, 376, 'der'],
];
export const DESCRIPCION = 'El secador de aire sin calor V-401 A/B en isométrico, sobre una base de canales de 1,30 m de largo y 0,55 m de ancho. ' +
  'Son dos torres verticales iguales, de tubo de 6 pulgadas (168 mm) y 1,59 m entre tangencias, separadas 0,50 m, cada una sobre patas de ángulo. ' +
  'La torre V-401 A, a la izquierda, está secando y se dibuja cortada por la mitad: se le quitó la mitad que mira al lector, con la pata de ese lado. ' +
  'Adentro se ven, de abajo arriba, el difusor sobre la boquilla, la rejilla con su malla sobre un anillo, tres capas de bolas de cerámica, con las más grandes abajo, el lecho de alúmina, con los primeros 20 centímetros teñidos de azul por el agua que retienen, la malla de retención y otra capa de bolas de cerámica. ' +
  'Un círculo a la izquierda amplía el pie de ese lecho. Unas flechas muestran el aire que sube, azul mientras lleva agua y blanca cuando ya va seco. ' +
  'La torre V-401 B, a la derecha, va entera: se está purgando, y el aire baja por ella, blanco arriba y azul abajo. ' +
  'El aire húmedo llega por la izquierda, pasa por el filtro coalescente, corre por detrás de la torre A y llega al centro de un cabezal con dos válvulas de entrada, una para cada torre; debajo, otro cabezal con dos válvulas de escape termina en el silenciador, que descarga hacia el lector. ' +
  'Las cuatro válvulas llevan un actuador neumático encima, con su tubo desde el tablero de control que va entre las torres. Están abiertas la de entrada de la torre A y la de escape de la torre B, con el cuerpo claro y el indicador amarillo levantado; están cerradas la de escape de la torre A y la de entrada de la torre B, con el cuerpo oscuro. ' +
  'Arriba, cada torre tiene una válvula de retención: la de la torre A está abierta y la de la torre B, cerrada y oscura. Entre las dos torres, por debajo de las retenciones, va la línea de purga con su válvula de aguja. ' +
  'El cabezal del aire seco pasa sobre la torre B y baja por la derecha al filtro de polvo; después del filtro van el indicador del punto de rocío y la salida del aire seco. ' +
  'Cada torre lleva un manómetro y una válvula de seguridad: el manómetro de la torre A marca la presión de la línea y el de la torre B, cero. ' +
  'A la derecha, de pie en el piso, una persona de 1,75 m da la escala: las torres la pasan en unos 40 centímetros.';
export const DESCRIPCION_EN = 'The heatless air dryer V-401 A/B in isometric, on a channel base 1.30 m long and 0.55 m wide. ' +
  'It has two identical vertical towers made of 6 in pipe (168 mm), 1.59 m between tangent lines and 0.50 m apart, each on angle legs. ' +
  'Tower V-401 A, on the left, is drying and is drawn cut in half: the half that faces the reader was removed, with the leg on that side. ' +
  'Inside, from the bottom up, are the diffuser over the inlet nozzle, the support grid with its screen on a ring, three layers of ceramic balls with the largest at the bottom, the bed of activated alumina, with its first 20 centimeters tinted blue by the water they hold, the hold-down screen, and another layer of ceramic balls. ' +
  'A circle on the left enlarges the foot of that bed. Arrows show the air going up, blue while it carries water and white once it is dry. ' +
  'Tower V-401 B, on the right, is whole: it is being purged, and the air goes down through it, white at the top and blue at the bottom. ' +
  'The wet air comes from the left, passes the coalescing filter, runs behind tower A, and reaches the middle of a header with two inlet valves, one for each tower; below it, a second header with two exhaust valves ends in the silencer, which discharges toward the reader. ' +
  'The four valves carry a pneumatic actuator on top, with a tube from the control panel between the towers. The inlet valve of tower A and the exhaust valve of tower B are open, with a light body and a raised yellow indicator; the exhaust valve of tower A and the inlet valve of tower B are closed, with a dark body. ' +
  'At the top, each tower has a check valve: the one on tower A is open and the one on tower B is closed and dark. Between the two towers, below the check valves, runs the purge line with its needle valve. ' +
  'The dry air header passes over tower B and comes down on the right to the dust filter; after the filter come the dew point indicator and the dry air outlet. ' +
  'Each tower has a pressure gauge and a relief valve: the gauge of tower A reads the line pressure and the gauge of tower B reads zero. ' +
  'On the right, standing on the floor, a 1.75 m person gives the scale: the towers rise about 40 centimeters above the head.';
