// Los nombres de las piezas del sistema flash, en español, para la vista del libro (capítulo 30, destilación flash). Cada
// rótulo es [ancla, lado, texto, opciones]: el ancla es un punto de build.mjs --libro (en out/flash-libro.json, en cm), el lado
// dice dónde va el texto ('izq' o 'der' del dibujo) y las opciones corren el texto ({ dy }) o lo fijan ({ x, y }, en las
// unidades de la vista). ../intercambiador/libro-comun.mjs los acomoda a la altura de su pieza, sin encimarse.
export const ROTULOS = [
  // el tambor, por la derecha: lo que se ve en el corte y lo que sale por arriba y por abajo
  ['SALE_VAPOR', 'der', 'Salida de vapor'],
  ['PCV', 'der', 'Válvula de control\nde presión'],
  ['MANOMETRO', 'der', 'Manómetro del tambor'],
  ['SEGURIDAD', 'izq', 'Válvula de alivio'],
  ['MALLA', 'der', 'Malla eliminadora\nde niebla', { dy: -8 }],
  ['DEFLECTOR', 'der', 'Placa desviadora', { dy: -26 }],
  ['VISOR', 'der', 'Visor de nivel', { dy: -30 }],
  ['LCV', 'der', 'Válvula\nde control\nde nivel', { x: 505, y: 448 }],
  ['SALE_LIQUIDO', 'izq', 'Salida de líquido', { x: 490, y: 532 }],
  ['PERSONA', 'der', 'Persona\nde 1,75 m'],
  // la alimentación, por la izquierda: bomba, intercambiador, válvula de expansión y entrada
  ['TERMOMETRO', 'izq', 'Termómetro del tambor'],
  ['ROMPEVORTICE', 'izq', 'Rompevórtice'],
  ['ENTRADA', 'izq', 'Boquilla de entrada'],
  ['MIRILLA', 'izq', 'Mirilla de flujo'],
  ['FCV', 'izq', 'Válvula de expansión'],
  ['VAPOR', 'izq', 'Válvula del vapor\nde servicio'],
  ['INTERCAMBIADOR', 'izq', 'Intercambiador de\ntubos y coraza'],
  ['TRAMPA', 'izq', 'Trampa de condensado'],
  ['ESTRUCTURA', 'izq', 'Estructura'],
  ['MOTOR', 'izq', 'Motor'],
  ['BOMBA', 'izq', 'Bomba centrífuga'],
  ['VSUCC', 'izq', 'Válvula de succión'],
];

export const DESCRIPCION = 'Sistema flash en isométrico: una bomba centrífuga con su motor sobre la bancada, con una válvula de compuerta en la succión; un intercambiador de tubos y coraza calentado con vapor de servicio, con su trampa de condensado, sobre su estructura; la válvula de expansión con su mirilla de flujo y, al final de la línea, un tambor vertical en corte, con la placa desviadora contra la que choca la entrada, la malla eliminadora de niebla, el rompevórtice de la salida de líquido, el termómetro, el manómetro, la válvula de alivio y el visor de nivel. El vapor sale por arriba, por una válvula de control de presión, y el líquido por abajo, por una válvula de control de nivel. A la derecha, una persona de 1,75 m de pie en el piso da la escala.';
