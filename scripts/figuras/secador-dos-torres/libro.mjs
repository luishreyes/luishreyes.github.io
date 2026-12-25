// El secador de aire sin calor de dos torres V-401 A/B con los nombres de sus piezas, para el capítulo 45 del libro de
// operaciones unitarias (Adsorción e intercambio iónico):
//
//   node build.mjs --audit && node build.mjs --detalle --audit
//   node libro.mjs [--salida ../../../../libro-operaciones-unitarias/libro]
//   node libro.mjs --lamina [ruta.svg]     la lámina de la edición en inglés (con CHROME_PATH)
//
// Escribe figuras/adsorcion-e-intercambio-ionico/_secador-dos-torres.qmd en el libro: la vista entera, el círculo con el
// pie del lecho de la torre A (out/detalle.svg), unido por una línea al círculo chico que marca de dónde sale, y los
// rótulos (línea y punto, como las demás isométricas); y out/libro-preview.html y out/libro-preview-620.html para
// revisarla (con estilo/anatomia.css del libro y el ancho mínimo de 640 px del teléfono). Los rótulos y las
// descripciones están en rotulos.mjs. Con --anclas escribe out/anclas.html, que muestra dónde cae cada ancla.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
// los colores de las piezas salen de la paleta del libro (estilo/paleta.json), como en todas sus figuras
import { aplicarPaleta } from '../paleta-libro.mjs';
import { lamina } from '../lamina-libro.mjs';
import { ROTULOS, ROTULOS_EN, DESCRIPCION, DESCRIPCION_EN } from './rotulos.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
// el repositorio del libro, al lado de este (en la nube va con mayúscula)
const REPO_LIBRO = ['../../../../libro-operaciones-unitarias', '../../../../Libro-operaciones-unitarias'].map((r) => join(AQUI, r)).find((r) => existsSync(r)) || join(AQUI, '../../../../libro-operaciones-unitarias');
const LIBRO = resolve(arg('--salida', join(REPO_LIBRO, 'libro')));
const VISTA = 'adsorcion-e-intercambio-ionico/_secador-dos-torres';
const DEST = join(LIBRO, 'figuras/adsorcion-e-intercambio-ionico');
const KIT = fileURLToPath(new URL('../../../.claude/skills/anatomy', import.meta.url));
const k = await import(KIT + '/kit/iso-kit.mjs');
for (const f of ['fig.svg', 'detalle.svg', 'fig_data.json', 'detalle_data.json']) if (!existsSync(join(AQUI, 'out', f))) throw new Error(`Falta out/${f}: corra antes node build.mjs y node build.mjs --detalle`);
const r1 = (v) => Math.round(v * 10) / 10;
const leer = (svg, data) => ({ svg: readFileSync(join(AQUI, 'out', svg), 'utf8'), ...JSON.parse(readFileSync(join(AQUI, 'out', data), 'utf8')) });
const FIG = leer('fig.svg', 'fig_data.json');
const DET = leer('detalle.svg', 'detalle_data.json');

/* ---------- la composición: la vista entera, el detalle y la línea que los une ---------- */
// el centro del círculo, en unidades de la vista entera: a la izquierda de la torre A, sobre la línea del aire húmedo
const POS = [Number(process.env.SD_DX || 52), Number(process.env.SD_DY || 300)];
const RD = Number(process.env.SD_RD || DET.RDET), ESC = RD / DET.RDET;
const cuerpoDe = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<style>[^<]*<\/style>/, '');
const estiloDe = (svg) => (svg.match(/<style>([^<]*)<\/style>/) || [, ''])[1];
const CSS_EXTRA = '.sd2-det-marca{fill:none;stroke:#525c64;stroke-width:1px}.sd2-det-linea{fill:none;stroke:#525c64;stroke-width:1px}';
const tx = POS[0] - (DET.W / 2) * ESC, ty = POS[1] - (DET.H / 2) * ESC;
function punto(a, vista) {
  const D = vista === 'fig' ? FIG : DET, p = D.ANCLAS[a];
  if (!p) throw new Error(`Falta el ancla ${a} (${vista})`);
  const q = k.iso(p, D.P);
  return vista === 'fig' ? q : [tx + q[0] * ESC, ty + q[1] * ESC];
}
// el círculo chico en el pie de la torre A, y la línea al detalle
const cm = k.iso(FIG.CDET, FIG.P), rm = DET.RDET / DET.MDET;
const dx = POS[0] - cm[0], dy = POS[1] - cm[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
const marcas = `<circle class="sd2-det-marca" cx="${r1(cm[0])}" cy="${r1(cm[1])}" r="${r1(rm)}"/>` +
  `<path class="sd2-det-linea" d="M${r1(cm[0] + ux * rm)} ${r1(cm[1] + uy * rm)}L${r1(POS[0] - ux * RD)} ${r1(POS[1] - uy * RD)}"/>`;
// el detalle lleva su propio clipPath (sd2Det): en la página no puede repetirse el de otra figura
const detalle = `<g transform="translate(${r1(tx)} ${r1(ty)}) scale(${ESC.toFixed(4)})">${cuerpoDe(DET.svg)}</g>`;
const cuerpo = cuerpoDe(FIG.svg) + marcas + detalle;

// el contorno de un dibujo, de las coordenadas de sus trazos (relativas después del primer punto); sin los patrones
function contorno(svg) {
  const absol = [];
  for (const m of svg.replace(/<defs>[\s\S]*?<\/defs>/g, '').matchAll(/ d="M(-?[\d.]+)[ ,]?(-?\.?[\d.]+)((?:[lmz][^"]*)?)"/g)) {
    let x = Number(m[1]), y = Number(m[2]);
    absol.push([x, y]);
    const rest = m[3].match(/[lmz]|-?\d*\.?\d+/g) || [];
    let cmd = '', i = 0, sx = x, sy = y;
    while (i < rest.length) {
      const t = rest[i];
      if (/[lmz]/.test(t)) { cmd = t; if (t === 'z') { x = sx; y = sy; } i++; continue; }
      const ddx = Number(t), ddy = Number(rest[i + 1]); i += 2;
      x += ddx; y += ddy; if (cmd === 'm') { sx = x; sy = y; cmd = 'l'; }
      absol.push([x, y]);
    }
  }
  return [Math.min(...absol.map((p) => p[0])), Math.min(...absol.map((p) => p[1])), Math.max(...absol.map((p) => p[0])), Math.max(...absol.map((p) => p[1]))];
}

/* un rótulo que nombra dos piezas iguales (las válvulas de entrada, las de escape, las retenciones) lleva una línea a
   cada una: la segunda sale del otro extremo del texto. En rotulos.mjs, el séptimo dato: [ancla, vista, x de donde sale] */
const segundas = (lista, letra) => lista.filter((r) => r[6]).map(([, , , , y, , [a, v, x]]) => { const [ax, ay] = punto(a, v); return `<path class="rot-linea" d="M${r1(ax)} ${r1(ay)}L${r1(x)} ${r1(y - letra * 0.35)}"/><circle class="rot-punto" cx="${r1(ax)}" cy="${r1(ay)}" r="${r1(Math.max(2.5, letra * 0.2 + (letra === 13 ? 0.4 : 0)))}"/>`; }).join('');
if (process.argv.includes('--anclas')) anclas();
else if (process.argv.includes('--lamina')) await laminaEn();
else libro();

function laminaEn() {
  const [a0, b0, a1, b1] = contorno(cuerpoDe(FIG.svg));
  return lamina({
    k, vista: VISTA, descripcion: DESCRIPCION_EN, cuerpo: cuerpo + segundas(ROTULOS_EN, 12.3), estilo: estiloDe(FIG.svg) + CSS_EXTRA,
    caja: [Math.min(a0, POS[0] - RD), Math.min(b0, POS[1] - RD), Math.max(a1, POS[0] + RD), Math.max(b1, POS[1] + RD)],
    rotulos: ROTULOS_EN.map(([a, v, t, x, y, lado]) => [punto(a, v), t, x, y, lado]),
    salida: resolve(arg('--lamina', join(REPO_LIBRO, 'en/figuras/45/twin-tower-dryer.svg'))),
    fuentes: join(REPO_LIBRO, 'en/estilo/fuentes'),
  });
}

function anclas() {
  const [a0, b0, a1, b1] = contorno(cuerpoDe(FIG.svg));
  console.log('dibujo', r1(a0), r1(b0), r1(a1), r1(b1), '· detalle', POS, RD);
  let m = '';
  const todas = [...Object.keys(FIG.ANCLAS).map((a) => [a, 'fig']), ...Object.keys(DET.ANCLAS).map((a) => [a, 'det'])];
  for (const [a, vista] of todas) {
    const [x, y] = punto(a, vista);
    if (vista === 'det' && Math.hypot(x - POS[0], y - POS[1]) > RD) continue;
    m += `<circle cx="${r1(x)}" cy="${r1(y)}" r="3" fill="#FFF500" stroke="#19222F"/><text x="${r1(x + 5)}" y="${r1(y - 4)}" font-size="8" fill="#B3261E">${a}${vista === 'fig' ? '' : '·d'}</text>`;
    console.log(a.padEnd(18), vista, r1(x), r1(y));
  }
  const css = readFileSync(join(AQUI, 'out/fig.css'), 'utf8').replace(/\.iso\[data-theme="light"\]\{/, '.iso,.iso[data-theme="light"]{');
  writeFileSync(join(AQUI, 'out/anclas.html'), `<!doctype html><html><head><meta charset="utf-8"><style>${css}${estiloDe(FIG.svg)}${CSS_EXTRA} body{margin:0;background:#fff} svg{display:block}</style></head><body><div class="iso" data-theme="light"><svg xmlns="http://www.w3.org/2000/svg" viewBox="-160 -40 860 960" width="1290" height="1440">${cuerpo}${m}</svg></div></body></html>`);
  console.log('out/anclas.html');
}

function libro() {
  const letra = 13, renglon = letra * 1.2, ancho = (t) => t.length * letra * 0.55;
  let trazos = segundas(ROTULOS, letra);
  let [bx0, by0, bx1, by1] = contorno(cuerpoDe(FIG.svg));
  bx0 = Math.min(bx0, POS[0] - RD); by0 = Math.min(by0, POS[1] - RD); bx1 = Math.max(bx1, POS[0] + RD); by1 = Math.max(by1, POS[1] + RD);
  for (const [a, vista, t, x, y, lado] of ROTULOS) {
    const [ax, ay] = punto(a, vista);
    const lineas = t.split('\n'), w = Math.max(...lineas.map(ancho)), der = lado === 'der';
    const ex = der ? x - 5 : x + 5, ey = y - letra * 0.35;
    const tspans = lineas.map((l, i) => `<tspan x="${x}" dy="${i ? renglon : 0}">${l}</tspan>`).join('');
    trazos += `<path class="rot-linea" d="M${r1(ax)} ${r1(ay)}L${r1(ex)} ${r1(ey)}"/><circle class="rot-punto" cx="${r1(ax)}" cy="${r1(ay)}" r="3"/>` +
      `<text class="rot-texto" x="${x}" y="${y}" text-anchor="${der ? 'start' : 'end'}" font-size="${letra}">${tspans}</text>`;
    bx0 = Math.min(bx0, der ? x : x - w); bx1 = Math.max(bx1, der ? x + w : x);
    by0 = Math.min(by0, y - letra); by1 = Math.max(by1, y + (lineas.length - 1) * renglon + 4);
  }
  const vx = Math.floor(bx0 - 10), vw = Math.ceil(bx1 + 10 - vx), vy = Math.floor(by0 - 8), vh = Math.ceil(by1 + 10 - vy);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${DESCRIPCION}"><style>${estiloDe(FIG.svg)}${CSS_EXTRA}</style>${cuerpo}<g class="rotulos">${trazos}</g></svg>`;
  const html = aplicarPaleta(svg, VISTA);
  mkdirSync(DEST, { recursive: true });
  writeFileSync(join(DEST, '_secador-dos-torres.qmd'), '```{=html}\n<div class="iso iso-libro" data-theme="light">' + html + '</div>\n```\n');
  console.log('_secador-dos-torres.qmd', Math.round(html.length / 1024), 'KB', 'viewBox', vx, vy, vw, vh, '· letra en 620 px:', ((letra * 620) / vw).toFixed(1), 'px');
  // una página para revisar la figura con los rótulos: el CSS de las piezas del libro (estilo/anatomia.css) y las
  // reglas de .iso-libro de estilo/libro.scss (en el teléfono la figura no baja de 640 px: se desliza de lado)
  const cssLibro = join(LIBRO, 'estilo/anatomia.css');
  const css = existsSync(cssLibro) ? readFileSync(cssLibro, 'utf8') : readFileSync(join(AQUI, 'out/fig.css'), 'utf8').replace(/\.iso\[data-theme="light"\]\{/, '.iso,.iso[data-theme="light"]{');
  const pagina = (anchoMax) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Secador de dos torres (libro)</title><style>${css}
body{margin:0;background:#fff;font-family:"Archivo Variable",system-ui,sans-serif}.marco{max-width:${anchoMax}px;margin:20px auto;padding:0 16px}
.iso-libro{overflow-x:auto;overflow-y:hidden}.iso-libro svg{display:block;width:100%;min-width:640px;height:auto;overflow:visible}
.iso-libro .rot-linea{fill:none;stroke:#19222F;stroke-width:.8px}.iso-libro .rot-punto{fill:#FFF500;stroke:#19222F;stroke-width:1px}
.iso-libro .rot-texto{fill:#19222F;font-weight:600;paint-order:stroke;stroke:rgba(255,255,255,.9);stroke-width:.28em;stroke-linejoin:round}</style></head>
<body><div class="marco"><div class="iso iso-libro" data-theme="light">${html}</div></div></body></html>`;
  writeFileSync(join(AQUI, 'out/libro-preview.html'), pagina(900));
  writeFileSync(join(AQUI, 'out/libro-preview-620.html'), pagina(652));
  console.log('out/libro-preview.html, out/libro-preview-620.html');
}
