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
  ['REDUCTOR', 'izq', 'Reductor'],
  ['CARGA', 'izq', 'Boca de carga'],
  ['TERMOMETRO', 'izq', 'Termómetro'],
  ['MIRILLA', 'izq', 'Mirilla', { dy: -4 }],
  ['CALDERIN', 'izq', 'Calderín de cobre', { dy: 4 }],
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
