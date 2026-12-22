// Los nombres de las piezas del sistema flash, en español, para la vista del libro (capítulo 30, destilación flash), y en
// inglés (ROTULOS_EN), para la lámina de la edición impresa. Cada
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

// la lámina: [ancla, texto, x, y, lado, cuánto baja el punto], con la posición del texto en las unidades del dibujo
export const ROTULOS_EN = [
  ['VAPOR', 'Steam valve', 173, 239, 'izq'],
  ['FCV', 'Expansion valve', 158, 216, 'izq'],
  ['MIRILLA', 'Sight glass', 185, 268, 'izq'],
  ['INTERCAMBIADOR', 'Shell-and-tube\nheat exchanger', 84, 290, 'izq'],
  ['TRAMPA', 'Steam trap', 49, 400, 'izq'],
  ['ESTRUCTURA', 'Structure', 49, 450, 'izq'],
  ['MOTOR', 'Motor', 49, 497, 'izq'],
  ['BOMBA', 'Centrifugal pump', 35, 531, 'izq'],
  ['VSUCC', 'Suction valve', 15, 555, 'izq'],
  ['ENTRADA', 'Feed nozzle', 320, 309, 'izq'],
  ['TERMOMETRO', 'Thermometer', 321, 405, 'izq'],
  ['ROMPEVORTICE', 'Vortex breaker', 332, 458, 'izq'],
  ['SEGURIDAD', 'Relief valve', 335, 151, 'izq'],
  ['PCV', 'Pressure control\nvalve', 494, 63, 'der'],
  ['SALE_VAPOR', 'Vapor outlet', 438, 149, 'der'],
  ['MANOMETRO', 'Pressure gauge', 443, 171, 'der'],
  ['MALLA', 'Mesh pad', 463, 219, 'der'],
  ['DEFLECTOR', 'Diverter plate', 448, 274, 'der'],
  ['VISOR', 'Gauge glass', 466, 326, 'der', 45],
  ['LCV', 'Level\ncontrol\nvalve', 505, 448, 'der'],
  ['SALE_LIQUIDO', 'Liquid outlet', 490, 532, 'izq'],
  ['PERSONA', '1.75 m\nperson', 638, 344, 'der'],
];

export const DESCRIPCION = 'Sistema flash en isométrico: una bomba centrífuga con su motor sobre la bancada, con una válvula de compuerta en la succión; un intercambiador de tubos y coraza calentado con vapor de servicio, con su trampa de condensado, sobre su estructura; la válvula de expansión con su mirilla de flujo y, al final de la línea, un tambor vertical en corte, con la placa desviadora contra la que choca la entrada, la malla eliminadora de niebla, el rompevórtice de la salida de líquido, el termómetro, el manómetro, la válvula de alivio y el visor de nivel. El vapor sale por arriba, por una válvula de control de presión, y el líquido por abajo, por una válvula de control de nivel. A la derecha, una persona de 1,75 m de pie en el piso da la escala.';

export const DESCRIPCION_EN = 'Flash system in isometric: a centrifugal pump and its motor on a baseplate, with a gate valve on the suction; a shell-and-tube heat exchanger heated with steam, with its steam trap, on its frame; the expansion valve with its sight glass and, at the end of the line, a vertical drum in section, with the diverter plate that the feed strikes, the mesh pad, the vortex breaker at the liquid outlet, the thermometer, the pressure gauge, the relief valve, and the gauge glass. The vapor leaves at the top through a pressure control valve and the liquid at the bottom through a level control valve. On the right, a person 1.75 m tall standing on the floor gives the scale.';
