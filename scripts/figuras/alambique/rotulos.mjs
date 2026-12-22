// Los nombres de las piezas del alambique de cobre, en español, para la vista del libro (capítulo 31, destilación por
// lotes). Cada rótulo es [ancla, lado, texto, opciones]: el ancla es un punto de build.mjs --libro o columna.mjs --libro
// (en out/alambique-libro.json y out-col/data-libro.json, en cm), el lado dice dónde va el texto ('izq' o 'der' del dibujo)
// y las opciones corren el texto ({ dy }) o lo fijan ({ x, y }, en las unidades de la vista). ../intercambiador/libro-comun.mjs
// los acomoda a la altura de su pieza, sin encimarse.
export const ROTULOS = [
  ['CUELLO', 'der', 'Cuello de cisne', { x: 262, y: 190 }],
  ['CAPITEL', 'der', 'Capitel', { x: 205 }],
  ['TERMOMETRO', 'der', 'Termómetro', { x: 205 }],
  ['CARGA', 'izq', 'Boca de carga'],
  ['CALDERIN', 'izq', 'Calderín de cobre'],
  ['MIRILLA', 'izq', 'Mirilla', { dy: 8 }],
  ['MANOMETRO', 'izq', 'Manómetro del vapor'],
  ['CAMISA', 'izq', 'Camisa de vapor'],
  ['TRAMPA', 'izq', 'Trampa de vapor'],
  ['VAPOR', 'izq', 'Válvula del vapor'],
  ['VISOR', 'der', 'Visor de\nnivel', { x: 218, y: 440, my: -25 }],
  ['TANQUE', 'der', 'Tanque\nde agua', { x: 470 }],
  ['AGUA', 'der', 'Agua de\nenfriamiento', { x: 470 }],
  ['SERPENTIN', 'der', 'Serpentín', { x: 470 }],
  ['EMBUDO', 'izq', 'Embudo', { x: 468, y: 428 }],
  ['DENSIMETRO', 'der', 'Densímetro', { x: 548 }],
  ['LORO', 'der', 'Loro', { x: 548 }],
  ['COLECTOR', 'izq', 'Colector', { x: 394, y: 440 }],
  ['LLAVE', 'izq', 'Llave de\ncorte', { x: 378, y: 476 }],
  ['RECIBO0', 'der', 'Recibo de\ncabezas', { x: 495, y: 548 }],
  ['RECIBO1', 'der', 'Recibo del\ncorazón', { x: 405, y: 585 }],
  ['RECIBO2', 'izq', 'Recibo de\ncolas', { x: 378, y: 606 }],
  ['PERSONA', 'der', 'Persona de 1,75 m'],
];

export const ROTULOS_COLUMNA = [
  ['PURGA', 'der', 'Purga', { x: 192 }],
  ['SALE_AGUA', 'der', 'Salida del agua', { x: 192 }],
  ['CONDENSADOR', 'izq', 'Condensador'],
  ['ENTRA_AGUA', 'der', 'Entrada del agua', { x: 192 }],
  ['CABEZA', 'izq', 'Cabeza de vidrio'],
  ['TERMOMETRO_CABEZA', 'der', 'Termómetro\nde la cabeza', { x: 224 }],
  ['EMBUDO_REFLUJO', 'izq', 'Embudo de reflujo'],
  ['ELECTROIMAN', 'izq', 'Electroimán'],
  ['COPA', 'der', 'Copa del\ndestilado', { x: 238, dy: 12 }],
  ['COLUMNA', 'izq', 'Columna'],
  ['PLATO', 'izq', 'Plato'],
  ['BAJANTE', 'izq', 'Bajante'],
  ['REDUCTOR', 'izq', 'Reductor', { dy: -6 }],
  ['CARGA', 'izq', 'Boca de carga', { dy: -20 }],
  ['TERMOMETRO', 'izq', 'Termómetro', { dy: -20 }],
  ['MIRILLA', 'izq', 'Mirilla', { dy: -20 }],
  ['CALDERIN', 'izq', 'Calderín de cobre', { dy: -20 }],
  ['MANOMETRO', 'izq', 'Manómetro del vapor', { my: 8 }],
  ['CAMISA', 'izq', 'Camisa de vapor'],
  ['TRAMPA', 'izq', 'Trampa de vapor'],
  ['VAPOR', 'izq', 'Válvula del vapor'],
  ['BAJADA', 'der', 'Bajada del destilado', { x: 246 }],
  ['VISOR', 'der', 'Visor de\nnivel', { x: 222, y: 645, my: -45 }],
  ['DENSIMETRO', 'der', 'Loro con\ndensímetro', { x: 240, y: 488 }],
  ['EMBUDO', 'der', 'Embudo', { x: 268, y: 522 }],
  ['COLECTOR', 'der', 'Colector', { x: 328, y: 502 }],
  ['LLAVE', 'der', 'Llave de\ncorte', { x: 396, y: 522 }],
  ['RECIBO0', 'der', 'Recibo de\ncabezas', { x: 305, y: 668 }],
  ['RECIBO1', 'der', 'Recibo del\ncorazón', { x: 384, y: 700 }],
  ['RECIBO2', 'der', 'Recibo de\ncolas', { x: 419, y: 668 }],
  ['PERSONA', 'der', 'Persona de 1,75 m'],
];

export const DESCRIPCION = 'Alambique de cobre simple en isométrico: el calderín en su camisa de vapor sobre cuatro patas, con la línea del vapor, ' +
  'el visor de nivel, la mirilla, la boca de carga y el termómetro del capitel; del capitel sale el cuello de cisne, que baja al serpentín ' +
  'sumergido en su tanque de agua, cortado por el plano que mira al lector. El destilado pasa por el loro, donde flota el densímetro, y cae por ' +
  'el embudo al colector, con una llave para cada recipiente: cabezas, corazón y colas. A mitad del lote, el destilado cae al recibo del corazón. ' +
  'Detrás de los recibos, una persona de 1,75 m de pie en el piso da la escala.';
export const DESCRIPCION_COLUMNA = 'Alambique de cobre con columna en isométrico: el mismo calderín con su camisa de vapor, la boca de carga, el termómetro, ' +
  'la mirilla y el visor de nivel, y sobre él una columna de platos abierta con sus bajantes, la cabeza de vidrio con el embudo que reparte el reflujo y ' +
  'su electroimán, el condensador con las líneas del agua y la purga, y la bajada del destilado al loro con su densímetro, el embudo y el colector con ' +
  'la llave de corte, que reparte a los recibos de cabezas, corazón y colas. A la derecha, una persona de 1,75 m de pie da la escala.';

// La lámina de la edición en inglés (node libro.mjs --lamina): cada rótulo es [ancla, texto, x, y, lado], con (x, y) el
// primer renglón en unidades del dibujo; el ancla puede ser también un punto [x, y] del dibujo, donde la del libro web cae
// sobre otra pieza.
export const ROTULOS_EN = [
  ['CUELLO', 'Swan neck', 262, 190, 'der'],
  ['CAPITEL', 'Still head', 205, 336, 'der'],
  ['TERMOMETRO', 'Thermometer', 205, 357, 'der'],
  ['CARGA', 'Charging port', 56, 368, 'izq'],
  ['CALDERIN', 'Copper pot', 44, 391, 'izq'],
  ['MIRILLA', 'Sight glass', 34, 414, 'izq'],
  ['MANOMETRO', 'Steam gauge', 26, 436, 'izq'],
  ['CAMISA', 'Steam jacket', 26, 457, 'izq'],
  ['TRAMPA', 'Steam trap', 26, 478, 'izq'],
  ['VAPOR', 'Steam valve', 14, 499, 'izq'],
  ['VISOR', 'Level\ngauge', 218, 440, 'der'],
  ['TANQUE', 'Water tank', 470, 268, 'der'],
  [[437, 326], 'Cooling\nwater', 470, 304, 'der'],
  ['SERPENTIN', 'Coil', 470, 378, 'der'],
  ['EMBUDO', 'Funnel', 467, 427, 'izq'],
  ['DENSIMETRO', 'Hydrometer', 548, 425, 'der'],
  ['LORO', 'Parrot', 548, 449, 'der'],
  [[327, 526], 'Manifold', 313, 556, 'izq'],
  ['LLAVE', 'Cut\nvalve', 401, 462, 'izq'],
  ['RECIBO0', 'Heads\nreceiver', 495, 548, 'der'],
  ['RECIBO1', 'Hearts\nreceiver', 409, 587, 'der'],
  ['RECIBO2', 'Tails\nreceiver', 376, 608, 'izq'],
  ['PERSONA', '1.75 m\nperson', 528, 118, 'izq'],
];

export const ROTULOS_COLUMNA_EN = [
  ['PURGA', 'Vent', 192, 88, 'der'],
  [[207, 103], 'Water outlet', 232, 106, 'der'],
  [[193, 142], 'Water inlet', 232, 146, 'der'],
  ['CONDENSADOR', 'Condenser', 88, 144, 'izq'],
  [[112, 206], 'Glass head', 82, 195, 'izq'],
  ['EMBUDO_REFLUJO', 'Reflux funnel', 56, 216, 'izq'],
  ['ELECTROIMAN', 'Electromagnet', 52, 238, 'izq'],
  ['TERMOMETRO_CABEZA', 'Head\nthermometer', 243, 190, 'der'],
  ['COPA', 'Distillate cup', 243, 231, 'der'],
  ['COLUMNA', 'Column', 72, 320, 'izq'],
  ['PLATO', 'Tray', 78, 343, 'izq'],
  [[107, 376], 'Downcomer', 76, 367, 'izq'],
  ['CARGA', 'Charging port', 44, 474, 'izq'],
  ['TERMOMETRO', 'Thermometer', 32, 495, 'izq'],
  ['MIRILLA', 'Sight glass', 22, 516, 'izq'],
  ['REDUCTOR', 'Reducer', 243, 431, 'der'],
  [[179, 482], 'Copper pot', 243, 458, 'der'],
  ['MANOMETRO', 'Steam gauge', 14, 549, 'izq'],
  ['CAMISA', 'Steam jacket', 14, 572, 'izq'],
  ['TRAMPA', 'Steam trap', 2, 595, 'izq'],
  ['VAPOR', 'Steam valve', 2, 617, 'izq'],
  ['BAJADA', 'Distillate line', 246, 403, 'der'],
  [[166.7, 594], 'Level\ngauge', 154, 653, 'izq'],
  [[243, 549], 'Parrot with\nhydrometer', 248, 486, 'der'],
  ['EMBUDO', 'Funnel', 270, 530, 'der'],
  ['COLECTOR', 'Manifold', 334, 507, 'der'],
  ['LLAVE', 'Cut\nvalve', 396, 526, 'der'],
  ['RECIBO0', 'Heads\nreceiver', 288, 669, 'der'],
  ['RECIBO1', 'Hearts\nreceiver', 348, 669, 'der'],
  ['RECIBO2', 'Tails\nreceiver', 408, 669, 'der'],
  ['PERSONA', '1.75 m\nperson', 496, 354, 'izq'],
];

export const DESCRIPCION_EN = 'A simple copper pot still, in isometric. On the left, the round copper pot sits in its steam jacket on four legs, with the steam line, its valve, its gauge, and the steam trap; ' +
  'on the pot are the charging port, the sight glass, and the level gauge, which reads about half full, and above it the still head with its thermometer. ' +
  'The swan neck rises from the still head and runs down to a copper coil inside a tank of cooling water, cut open by the plane that faces the reader. ' +
  'The distillate leaves the coil at the bottom and passes through the parrot, a small vessel where the hydrometer floats, and through a funnel to a sloping manifold with one valve for each of three receivers. ' +
  'The heads receiver holds its cut, the hearts receiver is filling, and the tails receiver is empty. ' +
  'Behind the receivers, a 1.75 m person standing on the floor gives the scale: the still is about 1.4 m high.';
export const DESCRIPCION_COLUMNA_EN = 'The same copper pot with a column of trays on top, in isometric. The pot keeps its steam jacket, steam line, gauge, trap, charging port, thermometer, sight glass, and level gauge. ' +
  'The column above it is open toward the reader and shows five trays with their liquid, each with a downcomer on alternate sides. ' +
  'On the column, the glass head holds the reflux funnel, which an electromagnet tilts, the distillate cup, and the head thermometer; above it is the condenser, with its water inlet, its water outlet, and a vent at the top. ' +
  'From the cup, the distillate line runs down to the parrot with its hydrometer and through a funnel to a horizontal manifold with one valve for each receiver: heads, hearts, and tails. ' +
  'The heads receiver holds its cut, the hearts receiver is filling, and the tails receiver is empty. ' +
  'On the right, a 1.75 m person standing on the floor gives the scale: the still with its column is about 2.7 m high.';
