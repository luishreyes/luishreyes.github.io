// Los nombres de las piezas del cristalizador de circulación forzada (capítulo 44), en español, para la vista del libro.
// Cada rótulo: [ancla, vista ('fig', o 'd', el detalle del borde del faldón), texto, x, y del texto, lado]. El lado dice
// por dónde llega la línea al texto: 'der' (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos de
// build.mjs (out/fig_data.json y out/detalle_data.json); x, y van en las unidades de la vista.
export const ROTULOS = [
  // arriba y a la izquierda
  ['VAPOR', 'fig', 'Salida del vapor', 590, 52, 'izq'],
  ['TERCERO', 'fig', 'Vapor del\ntercer efecto', 120, 790, 'izq'],
  ['CALENTADOR', 'fig', 'Calentador\nE-704', 120, 1130, 'izq'],
  ['CONDENSADO', 'fig', 'Condensado', 120, 1352, 'izq'],
  ['JUNTA', 'fig', 'Junta de\nexpansión', 120, 1402, 'izq'],
  // debajo de la línea de succión
  ['IMPULSOR', 'fig', 'Bomba de\ncirculación\nP-704', 446, 1556, 'der'],
  // a la derecha, de arriba abajo
  ['ESPACIO', 'fig', 'Espacio\ndel vapor', 1085, 312, 'der'],
  ['SUPERFICIE', 'fig', 'Superficie\nque hierve', 1085, 462, 'der'],
  ['FALDON', 'fig', 'Faldón', 1085, 535, 'der'],
  ['FINOS', 'fig', 'Licor de\nlos finos', 1085, 625, 'der'],
  ['ANILLO', 'fig', 'Zona de\ndecantación', 1085, 738, 'der'],
  ['SUSPENSION', 'fig', 'Suspensión', 1085, 818, 'der'],
  ['ROMPE', 'fig', 'Rompevórtice', 1085, 868, 'der'],
  ['TUBERIA', 'fig', 'Tubería de\ncirculación', 1085, 985, 'der'],
  ['PRODUCTO', 'fig', 'Suspensión a\nla centrífuga', 1085, 1066, 'der'],
  ['SALMUERA', 'fig', 'Salmuera', 1085, 1270, 'der'],
  ['PERSONA', 'fig', 'Persona\nde 1,75 m', 1085, 1476, 'der'],
];
// El nombre del círculo, encima: [texto, dx, dy], desde el centro del borde de arriba
export const PIES = [['Borde del faldón, ampliado', 0, -14]];

export const DESCRIPCION = 'Cristalizador de circulación forzada en isométrico, con una persona de pie a su lado como escala. A la derecha, el cuerpo, un cilindro alto con tapa curva y fondo cónico sobre cuatro columnas de acero, cortado por el plano vertical de su eje. Adentro, un faldón cilíndrico abierto arriba y abajo separa la suspensión de cristales, que gira y hierve en la superficie, de un anillo de licor claro pegado a la pared. Por encima quedan el espacio del vapor y la salida, con su codo. Del cono, con un rompevórtice en la garganta, baja la tubería de circulación, que entrega la suspensión a la centrífuga, recibe la salmuera y llega a la bomba axial. A la izquierda, la bomba empuja la suspensión hacia arriba por la junta de expansión y los tubos de un calentador vertical, con una ventana en la coraza; el vapor del tercer efecto entra al calentador por un cinturón y el condensado sale por abajo. La suspensión vuelve al cuerpo por una entrada tangente al faldón. El licor da la vuelta por debajo del borde del faldón, sube por el anillo y sale por una boquilla. Un círculo amplía ese borde: los cristales gruesos caen y los más pequeños suben con el licor.';

// Los rótulos de la lámina en inglés (libro.mjs --lamina), con el mismo formato
export const ROTULOS_EN = [
  ['VAPOR', 'fig', 'Vapor outlet', 590, 52, 'izq'],
  ['TERCERO', 'fig', 'Third-effect\nvapor', 120, 790, 'izq'],
  ['CALENTADOR', 'fig', 'Heater\nE-704', 120, 1130, 'izq'],
  ['CONDENSADO', 'fig', 'Condensate', 120, 1352, 'izq'],
  ['JUNTA', 'fig', 'Expansion\njoint', 120, 1402, 'izq'],
  ['IMPULSOR', 'fig', 'Circulation\npump P-704', 446, 1556, 'der'],
  ['ESPACIO', 'fig', 'Vapor space', 1145, 312, 'der'],
  ['SUPERFICIE', 'fig', 'Boiling surface', 1145, 470, 'der'],
  ['FALDON', 'fig', 'Skirt baffle', 1145, 535, 'der'],
  ['FINOS', 'fig', 'Fines liquor', 1145, 627, 'der'],
  ['ANILLO', 'fig', 'Settling zone', 1145, 744, 'der'],
  ['SUSPENSION', 'fig', 'Suspension', 1145, 812, 'der'],
  ['ROMPE', 'fig', 'Vortex breaker', 1145, 868, 'der'],
  ['TUBERIA', 'fig', 'Circulation pipe', 1145, 990, 'der'],
  ['PRODUCTO', 'fig', 'Suspension\nto centrifuge', 1145, 1066, 'der'],
  ['SALMUERA', 'fig', 'Brine feed', 1145, 1270, 'der'],
  ['PERSONA', 'fig', '1.75 m person', 1145, 1482, 'der'],
];
export const PIES_EN = [['Edge of the skirt baffle', 0, -14]];

export const DESCRIPCION_EN = 'Forced-circulation crystallizer in isometric, with a person standing next to it for scale. On the right, the body, a tall cylinder with a dished head and a conical bottom on four steel columns, cut by the vertical plane through its axis. Inside, a cylindrical skirt baffle, open at the top and at the bottom, separates the suspension, which swirls and boils at the surface, from an annulus of clear liquor next to the wall. Above are the vapor space and the vapor outlet, with its elbow. From the cone, with a vortex breaker in its throat, the circulation pipe goes down; it gives off the suspension to the centrifuge, takes in the brine feed, and reaches the axial-flow pump. On the left, the pump pushes the suspension up through the expansion joint and the tubes of a vertical heater, with a window in the shell; the third-effect vapor enters the heater through a vapor belt and the condensate leaves at the bottom. The suspension returns to the body through an inlet tangent to the skirt baffle. The liquor turns under the edge of the skirt baffle, rises in the annulus, and leaves through a nozzle. A circle enlarges that edge: the coarse crystals fall and the smallest ones rise with the liquor.';
