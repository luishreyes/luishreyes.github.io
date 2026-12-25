// Los nombres de las piezas de la torre de enfriamiento (capítulo 42), en español, para la vista del libro. Cada rótulo:
// [ancla, vista ('fig', o 'd', el círculo de las dos láminas), texto, x, y del texto, lado]. El lado dice por dónde llega
// la línea al texto: 'der' (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos de build.mjs
// (out/fig_data.json y out/detalle_data.json); x, y van en las unidades de la vista.
export const ROTULOS = [
  // arriba y a la izquierda
  ['VENTILADOR', 'fig', 'Ventilador axial', 252, 24, 'izq'],
  ['CHIMENEA', 'fig', 'Chimenea', 206, 56, 'izq'],
  ['ELIMINADORES', 'fig', 'Eliminadores de gotas', 112, 84, 'izq'],
  ['DISTRIBUIDOR', 'fig', 'Distribuidor de agua', 112, 109, 'izq'],
  ['BOQUILLA', 'fig', 'Boquillas', 112, 134, 'izq'],
  ['RELLENO', 'fig', 'Relleno', 112, 159, 'izq'],
  // el círculo
  ['D_PELICULA', 'd', 'Película\nde agua', -44, 182, 'izq'],
  ['D_AIRE', 'd', 'Aire', 12, 202, 'der'],
  // abajo a la izquierda
  ['PERSONA', 'fig', 'Persona\nde 1,75 m', 46, 540, 'izq'],
  ['PISCINA', 'fig', 'Piscina', 96, 715, 'izq'],
  ['REBOSE', 'fig', 'Rebose', 250, 765, 'izq'],
  // a la derecha
  ['MOTOR', 'fig', 'Motor del ventilador', 470, 20, 'der'],
  ['TIBIA', 'fig', 'Agua tibia\nde E-201', 652, 250, 'der'],
  ['ENTRADA', 'fig', 'Entrada\nde aire', 652, 400, 'der'],
  ['PURGA', 'fig', 'Purga', 652, 462, 'der'],
  ['REPOSICION', 'fig', 'Agua de\nreposición', 652, 500, 'der'],
  ['FRIA', 'fig', 'Agua fría\na E-201', 652, 570, 'der'],
  ['BOMBA', 'fig', 'Bomba\nP-601 A', 652, 690, 'der'],
];
// El nombre del círculo, debajo: [texto, dx, dy]
export const PIES = [
  ['Dos láminas\ndel relleno', 0, 0],
];

export const DESCRIPCION = 'Torre de enfriamiento de tiro inducido a contracorriente en isométrico, de 3 m por 3 m por dentro, sin la pared que mira al lector y con una persona de 1,75 m de pie a la izquierda como escala. El agua tibia que vuelve de E-201 entra arriba por un tubo de la pared derecha al distribuidor, sale por las boquillas y baja por el relleno, cuatro capas de láminas corrugadas verticales, cada una girada 90 grados respecto de la siguiente; de las tres de arriba se quitó un bloque para ver la dirección de las láminas. El color del relleno pasa del tono caliente arriba al frío abajo. El agua fría llueve a la piscina de concreto, que tiene el colador de la succión, el rebose y la entrada del agua de reposición, y de ahí la bomba P-601 A la manda a E-201. El aire entra por las persianas de abajo, sube por el relleno contra el agua, pasa los eliminadores de gotas y sale por la chimenea, movido por el ventilador axial, cuyo motor va por fuera. La purga sale del tubo del agua tibia antes del distribuidor. Un círculo amplía dos láminas del relleno, con la película de agua que baja por sus dos caras y el aire que sube entre ellas.';

// Los rótulos de la lámina en inglés (libro.mjs --lamina), con el mismo formato
export const ROTULOS_EN = [
  ['VENTILADOR', 'fig', 'Axial fan', 252, 24, 'izq'],
  ['CHIMENEA', 'fig', 'Fan stack', 206, 56, 'izq'],
  ['ELIMINADORES', 'fig', 'Drift eliminators', 112, 84, 'izq'],
  ['DISTRIBUIDOR', 'fig', 'Water distributor', 112, 109, 'izq'],
  ['BOQUILLA', 'fig', 'Nozzles', 112, 134, 'izq'],
  ['RELLENO', 'fig', 'Fill', 112, 159, 'izq'],
  ['D_PELICULA', 'd', 'Water film', -44, 202, 'izq'],
  ['D_AIRE', 'd', 'Air', 12, 202, 'der'],
  ['PERSONA', 'fig', '1.75 m\nperson', 46, 540, 'izq'],
  ['PISCINA', 'fig', 'Basin', 96, 715, 'izq'],
  ['REBOSE', 'fig', 'Overflow', 250, 765, 'izq'],
  ['MOTOR', 'fig', 'Fan motor', 470, 20, 'der'],
  ['TIBIA', 'fig', 'Warm water\nfrom E-201', 652, 250, 'der'],
  ['ENTRADA', 'fig', 'Air inlet', 652, 400, 'der'],
  ['PURGA', 'fig', 'Blowdown', 652, 462, 'der'],
  ['REPOSICION', 'fig', 'Makeup\nwater', 652, 500, 'der'],
  ['FRIA', 'fig', 'Cold water\nto E-201', 652, 570, 'der'],
  ['BOMBA', 'fig', 'Pump\nP-601 A', 652, 690, 'der'],
];

export const PIES_EN = [
  ['Two fill\nsheets', 0, 0],
];

export const DESCRIPCION_EN = 'Induced-draft counterflow cooling tower in isometric, 3 m by 3 m inside, with the wall facing the reader removed and a 1.75 m person standing at the left for scale. The warm water returning from E-201 enters near the top through a pipe in the right wall, reaches the distributor, leaves through the nozzles, and flows down the fill, four layers of vertical corrugated sheets, each layer turned 90 degrees from the next; a block of the top three layers is removed to show the direction of the sheets. The color of the fill goes from the warm tone at the top to the cold tone at the bottom. The cold water rains into the concrete basin, which holds the suction strainer, the overflow, and the makeup inlet, and pump P-601 A sends it to E-201. Air enters through the louvers at the bottom, rises through the fill against the water, passes the drift eliminators, and leaves through the fan stack, driven by the axial fan, whose motor sits outside. The blowdown leaves the warm water pipe ahead of the distributor. A circle enlarges two fill sheets, with the water film that falls on both faces and the air that rises between them.';
