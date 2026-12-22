// La casa de calderas de la planta de aceite esencial con los nombres de sus piezas, para el capítulo 28 del libro de
// operaciones unitarias (Servicios de planta):
//
//   node build.mjs --audit && node libro.mjs [--salida ../../../../libro-operaciones-unitarias/libro]
//
// Escribe figuras/servicios-de-planta/_casa-calderas.qmd con el SVG del skill anatomy y los rótulos
// (línea y punto, como el filtro de arena y el florentino), y out/libro-preview.html para revisarla en el navegador (con
// estilo/anatomia.css del libro y el ancho mínimo de 640 px del teléfono). Cada rótulo va en su lugar (x, y del texto en
// unidades del dibujo), a la izquierda o a la derecha del dibujo, o en una fila arriba o abajo; un texto con «\n» va
// en dos renglones. La persona de referencia (la que pone build.mjs) lleva su rótulo, «Persona de 1,75 m». Con --anclas imprime
// dónde cae cada ancla, para acomodar los rótulos. Con --lamina [ruta] escribe solo la lámina de la edición impresa en inglés,
// con los rótulos en inglés (ROTULOS_EN) y 428 pt de ancho; por defecto, en/figuras/28/boiler-house.svg del libro.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
// los colores de las piezas salen de la paleta del libro (estilo/paleta.json), como en todas sus figuras
import { aplicarPaleta } from '../paleta-libro.mjs';
import { lamina } from '../lamina-libro.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
// el repositorio del libro, al lado de este (en la nube va con mayúscula)
const REPO_LIBRO = ['../../../../libro-operaciones-unitarias', '../../../../Libro-operaciones-unitarias'].map((r) => join(AQUI, r)).find((r) => existsSync(r)) || join(AQUI, '../../../../libro-operaciones-unitarias');
const LIBRO = resolve(arg('--salida', join(REPO_LIBRO, 'libro')));
const VISTA = 'servicios-de-planta/_casa-calderas';
const DEST = join(LIBRO, 'figuras/servicios-de-planta');
if (!existsSync(join(AQUI, 'out/fig.svg'))) throw new Error('Falta out/: corra antes node build.mjs');
const KIT = fileURLToPath(new URL('../../../.claude/skills/anatomy', import.meta.url));
const k = await import(KIT + '/kit/iso-kit.mjs');
const { P, ANCLAS } = JSON.parse(readFileSync(join(AQUI, 'out/fig_data.json'), 'utf8'));
const r1 = (v) => Math.round(v * 10) / 10;
const svg = readFileSync(join(AQUI, 'out/fig.svg'), 'utf8');

// el contorno del dibujo, de las coordenadas de sus trazos (relativas después del primer punto); sin los patrones
const absol = [];
for (const m of svg.replace(/<defs>[\s\S]*?<\/defs>/, '').matchAll(/ d="M(-?[\d.]+)[ ,]?(-?\.?[\d.]+)((?:[lmz][^"]*)?)"/g)) {
  let x = Number(m[1]), y = Number(m[2]);
  absol.push([x, y]);
  const rest = m[3].match(/[lmz]|-?\d*\.?\d+/g) || [];
  let cmd = '', i = 0, sx = x, sy = y;
  while (i < rest.length) {
    const t = rest[i];
    if (/[lmz]/.test(t)) { cmd = t; if (t === 'z') { x = sx; y = sy; } i++; continue; }
    const dx = Number(t), dy = Number(rest[i + 1]); i += 2;
    x += dx; y += dy; if (cmd === 'm') { sx = x; sy = y; cmd = 'l'; }
    absol.push([x, y]);
  }
}
const minX = Math.min(...absol.map((p) => p[0])), maxX = Math.max(...absol.map((p) => p[0]));
const minY = Math.min(...absol.map((p) => p[1])), maxY = Math.max(...absol.map((p) => p[1]));
if (process.argv.includes('--anclas')) {
  console.log('dibujo', r1(minX), r1(minY), r1(maxX), r1(maxY));
  for (const [a, p] of Object.entries(ANCLAS)) { const [x, y] = k.iso(p, P); console.log(a.padEnd(16), r1(x), r1(y)); }
}

// ── la lámina de la edición en inglés (--lamina): [ancla o punto del dibujo, texto, x, y, lado]. Nombra las mismas piezas que
// la vista en español; los rótulos van en lo que el dibujo deja libre, en la columna de la derecha y debajo de la losa, y un
// punto en vez de un ancla los lleva a la parte de la pieza que mejor se ve ──
const ROTULOS_EN = [
  // arriba a la izquierda: el tanque de alimentación y el ablandador
  ['VENTEO', 'Vent', 262, 16, 'der'],
  ['HIDROLATO', 'Hydrosol', 112, 32, 'izq'],
  ['DA', 'Deaerating head, V-301', 288, 42, 'der'],
  ['REPOSICION', 'Softened makeup', 95, 72, 'izq'],
  ['VISITA', 'Manhole', 268, 90, 'der'],
  [[331, 121], 'Steam to the\nfeed tank', 372, 72, 'der'],
  [[235, 150], 'Feed tank, TK-301', 95, 108, 'izq'],
  ['VISOR_TK', 'Gauge glass', 95, 138, 'izq'],
  ['TERMOMETRO', 'Thermometer', 95, 166, 'izq'],
  ['SUCCION', 'Pump suction', 95, 194, 'izq'],
  [[181.5, 300], 'High support', 95, 222, 'izq'],
  ['VALV_ABL', 'Softener valve', 95, 250, 'izq'],
  ['ABLANDADOR', 'Softener', 60, 275, 'izq'],
  // arriba: la chimenea, el espacio del vapor, lo de encima de la caldera y la línea
  ['CHIMENEA', 'Stack', 398, 190, 'der'],
  ['VAPOR_ESP', 'Steam\nspace', 440, 222, 'izq'],
  ['PURGA_CONT', 'Continuous blowdown', 555, 20, 'der'],
  ['VALV_PRINCIPAL', 'Main stop valve', 580, 48, 'der'],
  ['SEGURIDAD', 'Safety valves', 606, 76, 'der'],
  ['CABEZAL', 'Steam header', 640, 104, 'der'],
  ['VALV_LINEA', 'Line valve', 690, 134, 'der'],
  ['LINEA', '4 in line to\nthe battery', 806, 180, 'izq'],
  ['MANOMETRO', 'Pressure\ngauge', 668, 300, 'der'],
  // a la derecha, de arriba abajo: la bota, la caldera y el quemador
  [[790, 310], 'Drip leg', 862, 306, 'der'],
  ['TRAMPA', 'Steam trap', 862, 329, 'der'],
  [[447, 352], 'Blowdown intake', 862, 352, 'der'],
  [[585, 366], 'H-301, boiler', 862, 375, 'der'],
  ['CAMARA_ADELANTE', 'Front smokebox', 862, 398, 'der'],
  ['PASO3', 'Third-pass tubes', 862, 421, 'der'],
  [[545, 391.5], 'Water level', 862, 444, 'der'],
  [[630, 425], 'Front door', 862, 467, 'der'],
  [[640, 447], 'Burner', 862, 490, 'der'],
  ['EMBUDO', 'To the drain', 862, 545, 'der'],
  ['PERSONA', '1.75 m\nperson', 778, 604, 'der'],
  // abajo a la izquierda: la salmuera, la dosificación, las bombas, el tanque de purga y la parte de atrás de la caldera
  ['REBOSE', 'Overflow', 118, 456, 'izq'],
  ['SALMUERA', 'Brine tank', 20, 482, 'der'],
  ['DOSIFICACION', 'Dosing tank', 125, 512, 'izq'],
  [[192, 400], 'Feed pumps, P-301 A/B', 190, 536, 'izq'],
  ['ENFRIAMIENTO', 'Cooling water', 222, 560, 'izq'],
  ['DRENAJE', 'To the drain', 244, 584, 'izq'],
  ['PURGA_TANQUE', 'Blowoff tank', 264, 608, 'izq'],
  [[300, 510], 'Feedwater line', 288, 632, 'izq'],
  [[318, 408], 'Rear smokebox', 308, 656, 'izq'],
  ['PURGA_FONDO', 'Bottom blowoff valve', 336, 680, 'izq'],
  ['CAMARA', 'Wet-back chamber', 392, 704, 'izq'],
  [[437, 457], 'Water', 440, 728, 'izq'],
  // abajo a la derecha: la base, el tren de gas y lo de adelante de la caldera
  ['BASE', 'Base', 638, 640, 'der'],
  [[686, 514], 'Gas train', 716, 664, 'der'],
  [[541, 408], 'Level column', 626, 688, 'der'],
  [[545, 466], 'Feedwater valve and check valve', 602, 712, 'der'],
  ['VISOR', 'Gauge glass', 580, 736, 'der'],
  [[492, 407], 'Second-pass tubes', 560, 760, 'der'],
  [[459, 441], 'Furnace tube', 538, 784, 'der'],
];
const DESCRIPCION_EN = 'A boiler house in isometric, with a packaged fire-tube boiler of three passes and wet back in the center, on its base and a concrete slab. ' +
  'The half of its shell that faces the reader is removed between the rear plate and the front ring to show the inside: the furnace tube with the flame of the burner, the wet-back chamber where the gases turn around, ' +
  'the tubes of the second and third passes, the water around them with its level, and the steam space above. ' +
  'At the front are the door, the gas burner, and its gas train; at the back, the smokebox and an insulated stack, cut off at the top. ' +
  'On top of the shell are the main stop valve, two safety valves, the pressure gauge, and the sensor of the continuous blowdown; on the front ring, the level column. ' +
  'The steam rises to a header on two posts and leaves through the line valve toward the battery; the line falls to a drip leg, whose steam trap discharges into a funnel. ' +
  'At the left, on a high steel support, stands the feed tank with its deaerating head and vent, which receive the hydrosol, the softened makeup, and the steam that heats the tank; ' +
  'below it are two vertical feed pumps, and the feedwater line runs along the floor to the boiler. ' +
  'Farther left are the softener with its brine tank and the dosing tank with its pump, and between the pumps and the boiler, the blowoff tank that receives the bottom blowoff and the continuous blowdown. ' +
  'White arrows show the gases through the three passes and the stack, the steam to the battery, and the hydrosol. ' +
  'At the right, a 1.75 m person standing on the floor gives the scale: the boiler on its base is slightly taller.';
if (process.argv.includes('--lamina')) {
  await lamina({
    k, vista: VISTA, descripcion: DESCRIPCION_EN, caja: [minX, minY, maxX, maxY],
    cuerpo: svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<style>[^<]*<\/style>/, ''),
    estilo: (svg.match(/<style>([^<]*)<\/style>/) || [, ''])[1],
    rotulos: ROTULOS_EN.map(([a, ...r]) => [Array.isArray(a) ? a : k.iso(ANCLAS[a], P), ...r]), separar: true,
    salida: resolve(arg('--lamina', join(REPO_LIBRO, 'en/figuras/28/boiler-house.svg'))),
    fuentes: join(REPO_LIBRO, 'en/estilo/fuentes'),
  });
  process.exit(0);
}

const letra = 13, renglon = letra * 1.2, ancho = (t) => t.length * letra * 0.58;
/* [ancla, texto, lado]: L, a la izquierda del dibujo; R, a la derecha; T, en la fila de arriba; B, en la de abajo.
   En cada lado los rótulos van en el orden de sus anclas (de arriba abajo en L y R, de izquierda a derecha en T y B),
   así sus líneas no se cruzan entre ellas; un texto con «\n» va en dos renglones. */
const RS = [
  // a la izquierda: el tanque de alimentación, las bombas, el ablandador, la dosificación y el tanque de purga
  ['VENTEO', 'Venteo', 'L'],
  ['HIDROLATO', 'Hidrolato del florentino', 'L'],
  ['DA', 'V-301, cabeza desaireadora', 'L'],
  ['REPOSICION', 'Reposición ablandada,\ncon su válvula\nde nivel', 'L'],
  ['VAPOR_TK', 'Vapor al tanque; su\nválvula autorreguladora,\ndetrás de la chimenea', 'L'],
  ['VISITA', 'Boca de visita', 'L'],
  ['TK', 'TK-301, tanque\nde alimentación', 'L'],
  ['TERMOMETRO', 'Termómetro', 'L'],
  ['VISOR_TK', 'Visor de nivel', 'L'],
  ['SUCCION', 'Succión de las bombas', 'L'],
  ['VALV_ABL', 'Válvula del ablandador', 'L'],
  ['SOPORTE', 'Soporte alto del tanque', 'L'],
  ['ABLANDADOR', 'Ablandador', 'L'],
  ['REBOSE', 'Rebose con sello en U', 'L'],
  ['BOMBAS', 'P-301 A/B, bombas\nmultietapa\nverticales', 'L'],
  ['ENFRIAMIENTO', 'Agua de enfriamiento,\ncon su válvula\nautorreguladora', 'L'],
  ['SALMUERA', 'Tanque de salmuera', 'L'],
  ['PURGA_TANQUE', 'Tanque de purga', 'L'],
  ['DOSIFICACION', 'Tanque y bomba\nde dosificación', 'L'],
  ['DRENAJE', 'Salida al drenaje\n(bajo 40 °C)', 'L'],
  // arriba: la chimenea, el vapor al tanque, lo de encima de la caldera, el cabezal y la línea
  ['CHIMENEA', 'Chimenea', 'T', 0, 348],
  ['PURGA_CONT', 'Purga continua: sensor\ny válvula automática', 'T', 1, 400],
  ['VALV_PRINCIPAL', 'Válvula principal\ndel vapor', 'T', 0, 470],
  ['CABEZAL', 'Cabezal de vapor', 'T', 1, 575],
  ['VALV_LINEA', 'Válvula de la línea', 'T', 0, 640],
  ['LINEA', 'Línea de 4 in a la batería', 'T', 0, 790],
  // a la derecha: la bota, lo de arriba y lo de adentro de la caldera, el frente y el quemador
  ['BOTA', 'Primera bota', 'R'],
  ['TRAMPA', 'Trampa termodinámica,\ncon colador\ny mirilla', 'R'],
  ['SEGURIDAD', 'Válvulas de seguridad', 'R'],
  ['CHAQUETA', 'H-301, caldera\npirotubular de tres\npasos, de espalda\nhúmeda', 'R'],
  ['VAPOR_ESP', 'Espacio del vapor', 'R'],
  ['MANOMETRO', 'Manómetro', 'R'],
  ['TOMA_TDS', 'Toma de la purga\ncontinua, bajo\nel nivel', 'R'],
  ['NIVEL', 'Nivel del agua', 'R'],
  ['PASO3', 'Tubos del\ntercer paso', 'R'],
  ['CAMARA_ADELANTE', 'Cámara de humos\nde adelante', 'R'],
  ['PASO2', 'Tubos del\nsegundo paso', 'R'],
  ['PUERTA', 'Puerta delantera', 'R'],
  ['COLUMNA', 'Columna de nivel\ncon sus electrodos', 'R'],
  ['VISOR', 'Visor de nivel', 'R'],
  ['VALV_ALIM', 'Válvula y retención\nde la alimentación', 'R'],
  ['QUEMADOR', 'Quemador de gas', 'R'],
  ['REGULADOR', 'Tren de gas: válvula\ndoble, regulador\ny filtro', 'R'],
  ['PERSONA', 'Persona\nde 1,75 m', 'R'],
  ['EMBUDO', 'Descarga al drenaje', 'R'],
  ['BASE', 'Base y sillas', 'R'],
  // abajo: la caja de humos y lo de adentro de atrás, las purgas, la base y la alimentación
  ['CAJA_HUMOS', 'Caja de humos de atrás', 'B', 0, 164],
  ['PURGA_FONDO', 'Válvula de purga rápida\n(purga de fondo)', 'B', 1, 182],
  ['ALIMENTACION', 'Línea de alimentación', 'B', 3, 244],
  ['CAMARA', 'Cámara de inversión\nde espalda húmeda', 'B', 2, 426],
  ['AGUA', 'Agua (cortada en\nel plano del eje)', 'B', 1, 443],
  ['HOGAR', 'Hogar con la llama\n(primer paso)', 'B', 0, 528],
];
const AT = Object.fromEntries(Object.entries(ANCLAS).map(([a, p]) => [a, k.iso(p, P)]));
// tres rótulos no van en el ancla de build.mjs sino en la parte de la pieza que mejor se ve, en unidades del dibujo (como en
// ROTULOS_EN): el agua, debajo del hogar, porque su ancla cae dentro de la cámara; el vapor al tanque, en su bajada a la
// boquilla, porque la chimenea tapa la válvula; y el soporte, en la columna de la izquierda, que no tiene tubos delante
Object.assign(AT, { AGUA: [437, 452], VAPOR_TK: [331, 120], SOPORTE: [181.5, 300] });
for (const [a] of RS) if (!AT[a]) throw new Error(`Falta el ancla ${a}`);
const pos = [];
const lin = (t) => t.split('\n');
const altoDe = (t) => lin(t).length * renglon;
// las columnas: los textos en el orden de sus anclas, lo más cerca de su altura, sin montarse; si dos líneas vecinas se
// cruzan, los dos rótulos cambian de lugar en la columna
const cruzan = (p1, p2, p3, p4) => {
  const d = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  return d(p1, p2, p3) * d(p1, p2, p4) < 0 && d(p3, p4, p1) * d(p3, p4, p2) < 0;
};
for (const lado of ['L', 'R']) {
  const items = RS.filter((r) => r[2] === lado).sort((p, q) => AT[p[0]][1] - AT[q[0]][1]);
  const y0 = minY + 4, y1 = maxY + 30, gap = 3, tx = lado === 'L' ? minX - 14 : maxX + 14, ex = lado === 'L' ? tx + 5 : tx - 5;
  const colocar = () => {
    const ys = [];
    let cur = y0;
    for (const it of items) { const y = Math.max(AT[it[0]][1] + letra * 0.35, cur); ys.push(y); cur = y + altoDe(it[1]) + gap; }
    let lim = y1;
    for (let i = items.length - 1; i >= 0; i--) { const h = altoDe(items[i][1]); if (ys[i] + h - renglon > lim) ys[i] = lim - h + renglon; lim = ys[i] - renglon - gap; }
    return ys;
  };
  let ys = colocar();
  for (let vuelta = 0; vuelta < 60; vuelta++) {
    let cambio = false;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < Math.min(items.length, i + 4); j++) {
      const a1 = AT[items[i][0]], a2 = AT[items[j][0]];
      if (cruzan(a1, [ex, ys[i] - letra * 0.35], a2, [ex, ys[j] - letra * 0.35])) { [items[i], items[j]] = [items[j], items[i]]; ys = colocar(); cambio = true; }
    }
    if (!cambio) break;
  }
  items.forEach((it, i) => pos.push({ a: it[0], t: it[1], lado, tx, ty: ys[i] }));
}
// las filas: cada texto en su nivel (0, el más cerca del dibujo) y desde su x, escogidos para que ninguna línea cruce un
// texto de un nivel más cercano
for (const it of RS.filter((r) => r[2] === 'T' || r[2] === 'B')) {
  const [a, t, lado, nivel, x0] = it, h = altoDe(t), paso = renglon * 2 + 10;
  const ty = lado === 'T' ? minY - 12 - nivel * paso - h + letra : maxY + 20 + nivel * paso;
  pos.push({ a, t, lado, tx: x0, ty });
}
let trazos = '', bx0 = minX, bx1 = maxX, by0 = minY, by1 = maxY;
for (const { a, t, lado, tx, ty, w: w0 } of pos) {
  const [ax, ay] = AT[a];
  const lineas = lin(t), w = Math.max(...lineas.map(ancho));
  let ex, ey, anchor, x;
  if (lado === 'L') { anchor = 'end'; x = tx; ex = tx + 5; ey = ty - letra * 0.35; bx0 = Math.min(bx0, tx - w); }
  else if (lado === 'R') { anchor = 'start'; x = tx; ex = tx - 5; ey = ty - letra * 0.35; bx1 = Math.max(bx1, tx + w); }
  else { anchor = 'start'; x = r1(tx); ex = ax; ey = lado === 'T' ? ty + (lineas.length - 1) * renglon + 5 : ty - letra - 1; bx0 = Math.min(bx0, tx); bx1 = Math.max(bx1, tx + w); }
  const tspans = lineas.map((l, i) => `<tspan x="${x}" dy="${i ? renglon : 0}">${l}</tspan>`).join('');
  trazos += `<path class="rot-linea" d="M${r1(ax)} ${r1(ay)}L${r1(ex)} ${r1(ey)}"/><circle class="rot-punto" cx="${r1(ax)}" cy="${r1(ay)}" r="3"/>` +
    `<text class="rot-texto" x="${x}" y="${r1(ty)}" text-anchor="${anchor}" font-size="${letra}">${tspans}</text>`;
  by0 = Math.min(by0, ty - letra); by1 = Math.max(by1, ty + (lineas.length - 1) * renglon + 4);
}
const vx = Math.floor(bx0 - 10), vw = Math.ceil(bx1 + 10 - vx), vy = Math.floor(by0 - 8), vh = Math.ceil(by1 + 10 - vy);
const etiqueta = 'La casa de calderas de la planta de aceite esencial en isométrico. En el centro, la caldera pirotubular H-301, de paquete, de tres pasos y de espalda húmeda, a gas natural: una carcasa horizontal de 1,7 m de diámetro y 3,2 m de largo, aislada y forrada, sobre dos sillas y una base de perfiles en C, en una losa de concreto. ' +
  'Se le quitó la mitad que mira al lector entre la placa de atrás y el anillo de adelante, y por ahí se ve adentro: abajo, el hogar, un tubo de 600 mm cortado por el plano del eje, con la llama naranja del quemador; atrás, la cámara de inversión, sumergida en el agua, también cortada; encima y a los lados, los tubos del segundo y del tercer paso de la mitad de atrás; el agua, translúcida, cortada en el plano del eje, con su nivel, y arriba el espacio del vapor con dos tirantes. Flechas blancas siguen los humos: por el hogar hacia atrás, la vuelta en la cámara, el segundo paso hacia adelante y el tercero hacia atrás, y la salida por la chimenea. ' +
  'Adelante, la cámara de humos y la puerta con el quemador de gas, su motor y su tren de válvulas; atrás, la caja de humos con la chimenea aislada, cortada arriba. Encima de la carcasa, la válvula principal del vapor, dos válvulas de seguridad, el manómetro y la toma de la purga continua, con su tubo de inmersión bajo el nivel; en el anillo de adelante, la columna de nivel con sus electrodos, el visor de nivel y la válvula y la retención de la alimentación. ' +
  'El vapor sube de la válvula principal al cabezal de 6 in, detrás de la caldera, y de ahí, por la válvula de la línea, a la línea de 4 in que va a la batería de arrastre, con una caída de 1 en 100 hacia la primera bota, del mismo diámetro del tubo, de la que sale la trampa termodinámica con su colador y su mirilla, que descarga en un embudo sobre el desagüe. ' +
  'A la izquierda, sobre un soporte alto, el tanque de alimentación TK-301, horizontal y aislado, con la cabeza desaireadora V-301 encima y su venteo; a ella llegan el hidrolato del florentino y la reposición del ablandador, y al tanque, el vapor por su válvula autorreguladora. Bajo el tanque, las dos bombas multietapa verticales P-301 A y B, con su succión, sus retenciones y sus válvulas, y la línea de alimentación que corre por el piso hasta la caldera. ' +
  'Más a la izquierda, el ablandador con su tanque de salmuera y el tanque de dosificación con su bomba; adelante del tanque alto, el tanque de purga, que recibe la purga de fondo, con su válvula de purga rápida, y la purga continua, con su sensor y su válvula automática, y la enfría con agua antes del drenaje. ' +
  'A la derecha, de pie junto al quemador, una persona de 1,75 m da la escala.';
const cuerpo = aplicarPaleta(svg
  .replace(/<svg([^>]*)>/, (_, at) => `<svg${at.replace(/\s(id|viewBox|aria-label|role|width|height)="[^"]*"/g, '')} viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${etiqueta}">`)
  .replace(/<\/svg>\s*$/, `<g class="rotulos">${trazos}</g></svg>`), VISTA);
mkdirSync(DEST, { recursive: true });
writeFileSync(join(DEST, '_casa-calderas.qmd'), '```{=html}\n<div class="iso iso-libro" data-theme="light">' + cuerpo + '</div>\n```\n');
console.log('_casa-calderas.qmd', Math.round(cuerpo.length / 1024), 'KB', 'viewBox', vx, vy, vw, vh);

// una página para revisar la figura con los rótulos: el CSS de las piezas del libro (estilo/anatomia.css) y las reglas
// de .iso-libro de estilo/libro.scss (en el teléfono la figura no baja de 640 px: se desliza de lado)
const cssLibro = join(LIBRO, 'estilo/anatomia.css');
const css = existsSync(cssLibro) ? readFileSync(cssLibro, 'utf8') : readFileSync(join(AQUI, 'out/fig.css'), 'utf8').replace(/\.iso\[data-theme="light"\]\{/, '.iso,.iso[data-theme="light"]{');
const pagina = (ancho) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Casa de calderas (libro)</title><style>${css}
body{margin:0;background:#fff;font-family:"Archivo Variable",system-ui,sans-serif}.marco{max-width:${ancho}px;margin:20px auto;padding:0 16px}
.iso-libro{overflow-x:auto;overflow-y:hidden}.iso-libro svg{display:block;width:100%;min-width:640px;height:auto;overflow:visible}
.iso-libro .rot-linea{fill:none;stroke:#19222F;stroke-width:.8px}.iso-libro .rot-punto{fill:#FFF500;stroke:#19222F;stroke-width:1px}
.iso-libro .rot-texto{fill:#19222F;font-weight:600;paint-order:stroke;stroke:rgba(255,255,255,.9);stroke-width:.28em;stroke-linejoin:round}</style></head>
<body><div class="marco"><div class="iso iso-libro" data-theme="light">${cuerpo}</div></div></body></html>`;
writeFileSync(join(AQUI, 'out/libro-preview.html'), pagina(900));
writeFileSync(join(AQUI, 'out/libro-preview-620.html'), pagina(652));
console.log('out/libro-preview.html');
