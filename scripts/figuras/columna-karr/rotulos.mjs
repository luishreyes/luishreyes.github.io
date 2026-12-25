// Los nombres de las piezas de la columna Karr (capítulo 40), en español, para la vista del libro. Cada rótulo: [ancla,
// vista ('fig', o 'd', el círculo de los dos platos), texto, x, y del texto, lado]. El lado dice por dónde llega la línea
// al texto: 'der' (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos de build.mjs
// (out/fig_data.json y out/detalle_data.json); x, y van en las unidades de la vista.
export const ROTULOS = [
  // a la izquierda, de arriba abajo
  ['ACCIONAMIENTO', 'fig', 'Accionamiento', 160, 40, 'izq'],
  ['VASTAGO', 'fig', 'Vástago', 160, 165, 'izq'],
  ['REFINADO', 'fig', 'Salida\ndel refinado', 160, 255, 'izq'],
  ['INTERFASE', 'fig', 'Interfase', 160, 354, 'izq'],
  ['DECANTA_ARRIBA', 'fig', 'Zona de\ndecantación\nde arriba', 160, 410, 'izq'],
  ['ENTRADA_SOLVENTE', 'fig', 'Entrada\ndel solvente', 160, 520, 'izq'],
  ['PLATO', 'fig', 'Plato\nperforado', 160, 640, 'izq'],
  ['CUERPO', 'fig', 'Cuerpo de\nla columna', 160, 850, 'izq'],
  ['DISTRIBUIDOR', 'fig', 'Distribuidor\ndel aceite', 160, 1060, 'izq'],
  ['DECANTA_ABAJO', 'fig', 'Zona de\ndecantación\nde abajo', 160, 1200, 'izq'],
  ['PIERNA_FONDO', 'fig', 'Pierna\ndel extracto', 160, 1420, 'izq'],
  // a la derecha
  ['PERSONA', 'fig', 'Persona\nde 1,75 m', 960, 960, 'der'],
  // el círculo
  ['D_SEPARADOR', 'd', 'Separador', 800, 55, 'izq'],
  ['D_CARRERA', 'd', 'Carrera\nde 20 mm', 1165, 565, 'der'],
  ['D_GOTAS', 'd', 'Gotas\nde aceite', 718, 392, 'izq'],
];
// El nombre del círculo, debajo: [texto, dx, dy]
export const PIES = [
  ['Dos platos, ampliados', 0, 0],
];

export const DESCRIPCION = 'Columna Karr de extracción líquido-líquido en isométrico, cortada por el plano vertical que pasa por su eje, con una persona de pie a su lado como escala. El cuerpo, de 100 mm por dentro, va entre dos zonas de decantación más anchas y está sujeto a un bastidor de perfiles; una rotura omite la parte del medio. Adentro, los platos perforados, enteros, van en un solo vástago con un separador entre plato y plato. El vástago sale por el prensaestopas de la tapa y lo mueve el accionamiento de arriba: un motorreductor, una excéntrica y una biela. El aceite entra por un anillo distribuidor debajo de los platos y sube en gotas por los huecos; en la zona de decantación de arriba las gotas se juntan en una capa, separada del solvente por la interfase, y el refinado rebosa por un costado. El solvente entra encima de los platos, baja por la columna y sale por el fondo a la pierna del extracto, un tubo que sube por fuera hasta una te con venteo, un poco más abajo que el rebose del refinado, y vierte por un lado. Las flechas doradas son el aceite y las azules, el solvente. Un círculo amplía dos platos con su separador, las gotas de aceite debajo de cada plato, en los huecos y entre los dos, y la carrera de 20 mm del vástago.';

// Los rótulos de la lámina en inglés (libro.mjs --lamina), con el mismo formato
export const ROTULOS_EN = [
  ['ACCIONAMIENTO', 'fig', 'Drive', 160, 40, 'izq'],
  ['VASTAGO', 'fig', 'Shaft', 160, 165, 'izq'],
  ['REFINADO', 'fig', 'Raffinate\noutlet', 160, 252, 'izq'],
  ['INTERFASE', 'fig', 'Interface', 160, 352, 'izq'],
  ['DECANTA_ARRIBA', 'fig', 'Upper\nsettling zone', 160, 410, 'izq'],
  ['ENTRADA_SOLVENTE', 'fig', 'Solvent inlet', 160, 520, 'izq'],
  ['PLATO', 'fig', 'Perforated\nplate', 160, 640, 'izq'],
  ['CUERPO', 'fig', 'Column\nshell', 160, 850, 'izq'],
  ['DISTRIBUIDOR', 'fig', 'Feed\ndistributor', 160, 1060, 'izq'],
  ['DECANTA_ABAJO', 'fig', 'Lower\nsettling zone', 160, 1200, 'izq'],
  ['PIERNA_FONDO', 'fig', 'Extract leg', 160, 1420, 'izq'],
  ['PERSONA', 'fig', '1.75 m\nperson', 960, 960, 'der'],
  ['D_SEPARADOR', 'd', 'Spacer', 760, 60, 'izq'],
  ['D_CARRERA', 'd', '20 mm\nstroke', 1230, 640, 'der'],
  ['D_GOTAS', 'd', 'Oil drops', 760, 640, 'izq'],
];
// El nombre del círculo en la lámina: [texto, x, y, letra]
export const PIES_EN = [
  ['Two plates, enlarged', 1050, 650, 23.2],
];

export const DESCRIPCION_EN = 'Karr reciprocating-plate extraction column in isometric, cut by the vertical plane through its axis, with a person standing next to it for scale. The shell, 100 mm inside diameter, sits between two wider settling zones and is clamped to a frame; a break leaves out the middle of the column. Inside, the perforated plates, drawn whole, are mounted on a single shaft with a spacer between plates. The shaft leaves through the stuffing box in the cover, and the drive on top moves it: a gearmotor, an eccentric, and a connecting rod. The oil enters through a ring distributor below the plates and rises as drops through the holes; in the upper settling zone the drops coalesce into a layer, separated from the solvent by the interface, and the raffinate overflows through the side. The solvent enters above the plates, flows down the column, and leaves at the bottom through the extract leg, an outside pipe that rises to a vented tee slightly below the raffinate overflow. Gold arrows show the oil and blue arrows the solvent. A circle enlarges two plates with their spacer, the oil drops under each plate, in the holes, and between the plates, and the 20 mm stroke of the shaft.';
