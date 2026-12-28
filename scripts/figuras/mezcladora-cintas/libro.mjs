// La mezcladora de cintas de la premezcla con los nombres de sus piezas, para el capítulo 9 del libro de operaciones
// unitarias (transporte y mezclado de sólidos):
//
//   node build.mjs --audit && node build.mjs --detalle --audit
//   node libro.mjs [--salida ../../../../libro-operaciones-unitarias/libro] [--anclas]
//   CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina [salida.svg]
//
// Escribe figuras/transporte-y-mezclado-de-solidos/_mezcladora-isometrica.qmd en el libro: la vista entera, el círculo con
// el extremo del eje en corte (out/detalle.svg, con su propia cámara), unido por una línea al círculo chico que marca de
// dónde sale, y los rótulos de rotulos.mjs (línea y punto, como las demás figuras del libro); y out/libro-preview.html y
// out/libro-preview-390.html para revisarla. Con --anclas, una página que muestra dónde cae cada ancla. Con --lamina, la
// lámina de la edición impresa en inglés (../lamina-libro.mjs), 428 pt de ancho: figuras/09/ribbon-blender.svg de la carpeta
// en/ del libro, o donde diga la opción.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROTULOS, DESCRIPCION, ROTULOS_EN, DESCRIPCION_EN, POS, RD, LETRA } from './rotulos.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const VISTA = 'transporte-y-mezclado-de-solidos/_mezcladora-isometrica';
// la carpeta del libro, al lado de este repositorio (con cualquiera de sus dos nombres)
const REPO_LIBRO = ['libro-operaciones-unitarias', 'Libro-operaciones-unitarias'].map((n) => join(AQUI, '../../../..', n)).find((d) => existsSync(d)) || join(AQUI, '../../../../libro-operaciones-unitarias');
process.env.LIBRO_OU ||= join(REPO_LIBRO, 'libro');
// los colores de las piezas salen de la paleta del libro (estilo/paleta.json), como en todas sus figuras
const { aplicarPaleta } = await import('../paleta-libro.mjs');
const { lamina } = await import('../lamina-libro.mjs');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const LIBRO = resolve(arg('--salida', join(REPO_LIBRO, 'libro')));
const KIT = fileURLToPath(new URL('../../../.claude/skills/anatomy', import.meta.url));
const k = await import(KIT + '/kit/iso-kit.mjs');
for (const f of ['fig.svg', 'fig_data.json', 'detalle.svg', 'detalle_data.json']) if (!existsSync(join(AQUI, 'out', f))) throw new Error(`Falta out/${f}: corra antes node build.mjs y node build.mjs --detalle`);
const r1 = (v) => Math.round(v * 10) / 10;
const leer = (svg, data) => ({ svg: readFileSync(join(AQUI, 'out', svg), 'utf8'), ...JSON.parse(readFileSync(join(AQUI, 'out', data), 'utf8')) });
const FIG = leer('fig.svg', 'fig_data.json');
const DET = leer('detalle.svg', 'detalle_data.json');
const cuerpoDe = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<style>[^<]*<\/style>/, '');
const ESTILO = (FIG.svg.match(/<style>([^<]*)<\/style>/) || [, ''])[1];

/* la composición: la vista entera, el detalle arriba a la derecha, sobre el motor, y la línea que los une */
const ESC = RD / DET.RDET, TD = [POS[0] - (DET.W / 2) * ESC, POS[1] - (DET.H / 2) * ESC];
const punto = (a, vista = 'fig') => {
  const D = vista === 'fig' ? FIG : DET, p = D.ANCLAS[a];
  if (!p) throw new Error(`Falta el ancla ${a} (${vista})`);
  const q = k.iso(p, D.P);
  return vista === 'fig' ? q : [TD[0] + q[0] * ESC, TD[1] + q[1] * ESC];
};
const cm = k.iso(FIG.CDET, FIG.P), rm = DET.RMM * FIG.P.scale;
const MARCAS = (() => {
  const dx = POS[0] - cm[0], dy = POS[1] - cm[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  return `<circle class="mzc-det-marca" cx="${r1(cm[0])}" cy="${r1(cm[1])}" r="${r1(rm)}"/>` +
    `<path class="mzc-det-linea" d="M${r1(cm[0] + ux * rm)} ${r1(cm[1] + uy * rm)}L${r1(POS[0] - ux * RD)} ${r1(POS[1] - uy * RD)}"/>`;
})();
// el detalle lleva su propio clipPath (mzcDet): en la página no puede repetirse el de otra figura
const CUERPO = cuerpoDe(FIG.svg) + MARCAS + `<g transform="translate(${r1(TD[0])} ${r1(TD[1])}) scale(${ESC.toFixed(4)})">${cuerpoDe(DET.svg)}</g>`;

// el contorno de un dibujo, de las coordenadas de sus trazos (relativas después del primer punto)
function contorno(svg) {
  const absol = [];
  for (const m of svg.matchAll(/ d="M(-?[\d.]+)[ ,]?(-?\.?[\d.]+)((?:[lmz][^"]*)?)"/g)) {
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
  return [Math.min(...absol.map((p) => p[0])), Math.min(...absol.map((p) => p[1])), Math.max(...absol.map((p) => p[0])), Math.max(...absol.map((p) => p[1]))];
}
const CAJA = (() => { const [a0, b0, a1, b1] = contorno(cuerpoDe(FIG.svg)); return [Math.min(a0, POS[0] - RD), Math.min(b0, POS[1] - RD), Math.max(a1, POS[0] + RD), Math.max(b1, POS[1] + RD)]; })();

if (process.argv.includes('--anclas')) anclas();
else if (process.argv.includes('--lamina')) await laminaEn();
else libro();

/* la lámina en inglés de la edición impresa: la misma vista, con los rótulos de ROTULOS_EN */
function laminaEn() {
  return lamina({ k, vista: VISTA, descripcion: DESCRIPCION_EN, cuerpo: CUERPO, estilo: ESTILO, caja: CAJA,
    rotulos: ROTULOS_EN.map(([a, v, ...resto]) => [punto(a, v), ...resto]),
    salida: resolve(arg('--lamina', join(REPO_LIBRO, 'en/figuras/09/ribbon-blender.svg'))),
    fuentes: join(REPO_LIBRO, 'en/estilo/fuentes') });
}

/* las anclas, para acomodar los rótulos */
function anclas() {
  let marcas = '';
  const todas = [...Object.keys(FIG.ANCLAS).map((a) => [a, 'fig']), ...Object.keys(DET.ANCLAS).map((a) => [a, 'det'])];
  for (const [a, v] of todas) { const [x, y] = punto(a, v); console.log(a.padEnd(14), v, r1(x), r1(y)); marcas += `<circle cx="${r1(x)}" cy="${r1(y)}" r="3" fill="#FFF500" stroke="#19222F"/><text x="${r1(x + 5)}" y="${r1(y - 4)}" font-size="10" fill="#B3261E">${a}</text>`; }
  for (let x = 0; x <= 1050; x += 50) marcas += `<path d="M${x} -60V900" stroke="#2E5E9E" stroke-width="${x % 100 ? 0.3 : 0.8}" opacity=".4"/><text x="${x + 1}" y="-50" font-size="9">${x}</text>`;
  for (let y = -50; y <= 900; y += 50) marcas += `<path d="M0 ${y}H1050" stroke="#2E5E9E" stroke-width="${y % 100 ? 0.3 : 0.8}" opacity=".4"/><text x="-10" y="${y - 1}" font-size="9">${y}</text>`;
  const css = readFileSync(join(AQUI, 'out/fig.css'), 'utf8').replace(/\.iso\[data-theme="light"\]\{/, '.iso,.iso[data-theme="light"]{');
  writeFileSync(join(AQUI, 'out/anclas.html'), `<!doctype html><html><head><meta charset="utf-8"><style>${css}${ESTILO} body{margin:0;background:#fff} svg{display:block}</style></head><body><div class="iso" data-theme="light"><svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -70 1090 990" width="1417" height="1287">${CUERPO}${marcas}</svg></div></body></html>`);
  console.log('dibujo', CAJA.map(r1).join(' '), '· out/anclas.html');
}

/* la vista con sus rótulos: [ancla, vista, texto, x, y, lado]; el lado dice por dónde llega la línea al texto */
function libro() {
  let [bx0, by0, bx1, by1] = CAJA, trazos = '';
  const ancho = (t) => t.length * LETRA * 0.56;
  for (const [a, vista, t, tx, ty, lado] of ROTULOS) {
    const [ax, ay] = punto(a, vista), lineas = t.split('\n'), w = Math.max(...lineas.map(ancho)), der = lado === 'der';
    const ex = der ? tx - 5 : tx + 5, ey = ty - LETRA * 0.35;
    trazos += `<path class="rot-linea" d="M${r1(ax)} ${r1(ay)}L${r1(ex)} ${r1(ey)}"/><circle class="rot-punto" cx="${r1(ax)}" cy="${r1(ay)}" r="3.6"/>` +
      `<text class="rot-texto" x="${tx}" y="${ty}" text-anchor="${der ? 'start' : 'end'}" font-size="${LETRA}">${lineas.length === 1 ? t : lineas.map((l, i) => `<tspan x="${tx}"${i ? ` dy="${r1(LETRA * 1.15)}"` : ''}>${l}</tspan>`).join('')}</text>`;
    bx0 = Math.min(bx0, der ? tx : tx - w); bx1 = Math.max(bx1, der ? tx + w : tx);
    by0 = Math.min(by0, ty - LETRA); by1 = Math.max(by1, ty + 5 + (lineas.length - 1) * LETRA * 1.15);
  }
  const vx = Math.floor(bx0 - 8), vy = Math.floor(by0 - 8), vw = Math.ceil(bx1 + 8 - vx), vh = Math.ceil(by1 + 8 - vy);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${DESCRIPCION}"><style>${ESTILO}</style>${CUERPO}<g class="rotulos">${trazos}</g></svg>`;
  const html = aplicarPaleta(svg, VISTA), DEST = join(LIBRO, 'figuras/transporte-y-mezclado-de-solidos');
  mkdirSync(DEST, { recursive: true });
  writeFileSync(join(DEST, '_mezcladora-isometrica.qmd'), '```{=html}\n<div class="iso iso-libro" data-theme="light">' + html + '</div>\n```\n');
  console.log('_mezcladora-isometrica.qmd', Math.round(html.length / 1024), 'KB', 'viewBox', vx, vy, vw, vh, '· letra en 640 px:', ((LETRA * 640) / vw).toFixed(1), 'px');
  // una página para revisar la figura con los rótulos: el CSS de las piezas del libro (estilo/anatomia.css) y las reglas
  // de .iso-libro de estilo/libro.scss (en el teléfono la figura no baja de 640 px: se desliza de lado)
  const css = readFileSync(join(LIBRO, 'estilo/anatomia.css'), 'utf8');
  const pagina = (anchoMax) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mezcladora de cintas (libro)</title><style>${css}
body{margin:0;background:#fff;font-family:"Archivo Variable",Archivo,system-ui,sans-serif}.marco{max-width:${anchoMax}px;margin:20px auto;padding:0 16px}
.iso-libro{overflow-x:auto;overflow-y:hidden}.iso-libro svg{display:block;width:100%;min-width:640px;height:auto;overflow:visible}
.iso-libro .rot-linea{fill:none;stroke:#19222F;stroke-width:.8px}.iso-libro .rot-punto{fill:#FFF500;stroke:#19222F;stroke-width:1px}
.iso-libro .rot-texto{fill:#19222F;font-weight:600;paint-order:stroke;stroke:rgba(255,255,255,.9);stroke-width:.28em;stroke-linejoin:round}</style></head>
<body><div class="marco"><div class="iso iso-libro" data-theme="light">${html}</div></div></body></html>`;
  writeFileSync(join(AQUI, 'out/libro-preview.html'), pagina(700));
  writeFileSync(join(AQUI, 'out/libro-preview-390.html'), pagina(390));
  console.log('out/libro-preview.html, out/libro-preview-390.html');
}
