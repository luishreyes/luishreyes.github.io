// La torre de enfriamiento con los nombres de sus piezas, para el capítulo 42 del libro de operaciones unitarias
// (Humidificación y torres de enfriamiento):
//
//   node build.mjs --audit && node build.mjs --detalle --audit
//   node libro.mjs [--salida ../../../../libro-operaciones-unitarias/libro] [--anclas]
//   CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina [salida.svg]
//
// Escribe figuras/humidificacion-y-torres-de-enfriamiento/_torre-enfriamiento.qmd en el libro: la vista, el círculo con
// dos láminas del relleno (out/detalle.svg) unido por una línea al círculo chico que marca de dónde sale, y los rótulos
// (línea y punto, como las demás figuras del libro); y out/libro-preview.html y out/libro-preview-620.html para revisarla.
// Con --anclas, una página que muestra dónde cae cada ancla (para acomodar los rótulos). Con --lamina, la lámina de la
// edición impresa en inglés (../lamina-libro.mjs), 428 pt de ancho: figuras/42/cooling-tower.svg de la carpeta en/ del
// libro, o donde diga la opción.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROTULOS, PIES, DESCRIPCION, ROTULOS_EN, DESCRIPCION_EN } from './rotulos.mjs';
// los colores de las piezas salen de la paleta del libro (estilo/paleta.json), como en todas sus figuras
import { aplicarPaleta, tono } from '../paleta-libro.mjs';
import { lamina } from '../lamina-libro.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const VISTA = 'humidificacion-y-torres-de-enfriamiento/_torre-enfriamiento';
// la carpeta del libro, al lado de este repositorio (con cualquiera de sus dos nombres)
const REPO_LIBRO = ['libro-operaciones-unitarias', 'Libro-operaciones-unitarias'].map((n) => join(AQUI, '../../../..', n)).find((d) => existsSync(d)) || join(AQUI, '../../../../libro-operaciones-unitarias');
const EN_LAMINA = process.argv.includes('--lamina');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const KIT = fileURLToPath(new URL('../../../.claude/skills/anatomy', import.meta.url));
const k = await import(KIT + '/kit/iso-kit.mjs');
for (const f of ['fig.svg', 'fig_data.json', 'detalle.svg', 'detalle_data.json']) if (!existsSync(join(AQUI, 'out', f))) throw new Error(`Falta out/${f}: corra antes node build.mjs y node build.mjs --detalle`);
const r1 = (v) => Math.round(v * 10) / 10;
const leer = (svg, data) => ({ svg: readFileSync(join(AQUI, 'out', svg), 'utf8'), ...JSON.parse(readFileSync(join(AQUI, 'out', data), 'utf8')) });
const FIG = leer('fig.svg', 'fig_data.json');
const DET = leer('detalle.svg', 'detalle_data.json');
// las paradas de los degradados, con los colores de la paleta (la lámina no lleva las clases)
const PARADAS = { s0: 'caliente.medio', s1: 'caliente.relleno', s2: 'agua.relleno', s3: 'agua.oscuro', a0: 'acero.sombras.0', a1: 'acero.sombras.1', a2: 'acero.sombras.2', a3: 'acero.sombras.3', a4: 'acero.tapa' };
const cuerpoDe = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<style>[^<]*<\/style>/, '').replace(/class="te-([sa]\d)" stop-color="[^"]*"/g, (_, c) => `class="te-${c}" stop-color="${tono(PARADAS[c])}"`);
const estiloDe = (svg) => (svg.match(/<style>([^<]*)<\/style>/) || [, ''])[1];

/* la composición: la vista entera, el círculo a la izquierda, por encima de la persona, y la línea que los une */
// el centro del círculo, en las unidades de la vista entera
const POS = [Number(process.env.TE_DX || -6), Number(process.env.TE_DY || 322)], ED = 1, RD = DET.RDET;
// el círculo chico marca el lugar; no va a escala, porque lo que se amplía mide menos de 5 cm
const cm = k.iso(FIG.MARCA, FIG.P), rm = 5;
const TD = [POS[0] - (DET.W * ED) / 2, POS[1] - (DET.H * ED) / 2];
const MARCAS = (() => {
  const dx = POS[0] - cm[0], dy = POS[1] - cm[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  return `<circle class="te-det-marca" cx="${r1(cm[0])}" cy="${r1(cm[1])}" r="${r1(rm)}"/>` +
    `<path class="te-det-linea" d="M${r1(cm[0] + ux * rm)} ${r1(cm[1] + uy * rm)}L${r1(POS[0] - ux * RD)} ${r1(POS[1] - uy * RD)}"/>`;
})();
const CUERPO = cuerpoDe(FIG.svg) + MARCAS + `<g transform="translate(${r1(TD[0])} ${r1(TD[1])})${ED === 1 ? '' : ` scale(${ED})`}">${cuerpoDe(DET.svg)}</g>`;
const CSS_EXTRA = '.te-det-marca{fill:none;stroke:#525c64;stroke-width:1px}.te-det-linea{fill:none;stroke:#525c64;stroke-width:1px}';
const punto = (a, vista = 'fig') => {
  const D = vista === 'fig' ? FIG : DET, p = D.ANCLAS[a];
  if (!p) throw new Error(`Falta el ancla ${a} (${vista})`);
  const q = k.iso(p, D.P);
  return vista === 'fig' ? q : [q[0] * ED + TD[0], q[1] * ED + TD[1]];
};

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
const CAJA = (() => { const [a0, b0, a1, b1] = contorno(cuerpoDe(FIG.svg).replace(/<defs>[\s\S]*?<\/defs>/g, '')); return [Math.min(a0, POS[0] - RD), Math.min(b0, POS[1] - RD), Math.max(a1, POS[0] + RD), Math.max(b1, POS[1] + RD)]; })();

if (process.argv.includes('--anclas')) anclas();
else if (EN_LAMINA) await laminaEn();
else libro();

/* la lámina en inglés de la edición impresa: la misma vista, con los rótulos de ROTULOS_EN */
function laminaEn() {
  return lamina({ k, vista: VISTA, descripcion: DESCRIPCION_EN, cuerpo: CUERPO, estilo: estiloDe(FIG.svg) + CSS_EXTRA, caja: CAJA,
    rotulos: ROTULOS_EN.map(([a, v, ...resto]) => [punto(a, v), ...resto]),
    salida: resolve(arg('--lamina', join(REPO_LIBRO, 'en/figuras/42/cooling-tower.svg'))),
    fuentes: join(REPO_LIBRO, 'en/estilo/fuentes') });
}

/* las anclas, para acomodar los rótulos */
function anclas() {
  let marcas = '';
  const todas = [...Object.keys(FIG.ANCLAS).map((a) => [a, 'fig']), ...Object.keys(DET.ANCLAS).map((a) => [a, 'd'])];
  for (const [a, v] of todas) { const [x, y] = punto(a, v); marcas += `<circle cx="${r1(x)}" cy="${r1(y)}" r="3" fill="#FFF500" stroke="#19222F"/><text x="${r1(x + 5)}" y="${r1(y - 4)}" font-size="9" fill="#B3261E">${a}</text>`; }
  const css = readFileSync(join(AQUI, 'out/fig.css'), 'utf8').replace(/\.iso\[data-theme="light"\]\{/, '.iso,.iso[data-theme="light"]{');
  writeFileSync(join(AQUI, 'out/anclas.html'), `<!doctype html><html><head><meta charset="utf-8"><style>${css}${estiloDe(FIG.svg)}${CSS_EXTRA} body{margin:0;background:#fff} svg{display:block}</style></head><body><div class="iso" data-theme="light"><svg xmlns="http://www.w3.org/2000/svg" viewBox="-300 -20 1600 1700" width="1600" height="1700">${CUERPO}${marcas}</svg></div></body></html>`);
  console.log('out/anclas.html');
}

/* la vista con sus rótulos: [ancla, texto, x, y, lado]; el lado dice por dónde llega la línea al texto */
function rotulado(lista, { letra, anchoMin = 0 }) {
  let [bx0, by0, bx1, by1] = CAJA, trazos = '';
  const ancho = (t) => t.length * letra * 0.6;
  const tspans = (renglones, tx) => (renglones.length === 1 ? renglones[0] : renglones.map((r, i) => `<tspan x="${tx}"${i ? ` dy="${r1(letra * 1.2)}"` : ''}>${r}</tspan>`).join(''));
  for (const [a, vista, t, tx, ty, lado] of lista) {
    if (lado === 'cota') {
      // de canto, sobre la cota, sin línea
      trazos += `<text class="rot-texto" x="${tx}" y="${ty}" text-anchor="middle" font-size="${letra}" transform="rotate(-90 ${tx} ${ty})">${t}</text>`;
      continue;
    }
    const [ax, ay] = punto(a, vista);
    const renglones = t.split('\n'), w = Math.max(...renglones.map(ancho)), der = lado === 'der';
    const ex = der ? tx - 5 : tx + 5, ey = ty - letra * 0.35;
    trazos += `<path class="rot-linea" d="M${r1(ax)} ${r1(ay)}L${r1(ex)} ${r1(ey)}"/><circle class="rot-punto" cx="${r1(ax)}" cy="${r1(ay)}" r="3"/>` +
      `<text class="rot-texto" x="${tx}" y="${ty}" text-anchor="${der ? 'start' : 'end'}" font-size="${letra}">${tspans(renglones, tx)}</text>`;
    bx0 = Math.min(bx0, der ? tx : tx - w); bx1 = Math.max(bx1, der ? tx + w : tx);
    by0 = Math.min(by0, ty - letra); by1 = Math.max(by1, ty + 4 + (renglones.length - 1) * letra * 1.2);
  }
  // el nombre del círculo, debajo, centrado, sin línea
  for (const [t, dx, dy] of PIES) {
    const x = POS[0] + dx, y = POS[1] + RD + letra * 1.25 + dy;
    const renglones = t.split('\n'), w = Math.max(...renglones.map(ancho));
    trazos += `<text class="rot-texto rot-pie" x="${x}" y="${r1(y)}" text-anchor="middle" font-size="${letra}">${tspans(renglones, x)}</text>`;
    bx0 = Math.min(bx0, x - w / 2); bx1 = Math.max(bx1, x + w / 2); by1 = Math.max(by1, y + 4 + (renglones.length - 1) * letra * 1.2);
  }
  if (anchoMin && bx1 - bx0 < anchoMin) { const m = (anchoMin - (bx1 - bx0)) / 2; bx0 -= m; bx1 += m; }
  return { trazos, caja: [Math.floor(bx0 - 10), Math.floor(by0 - 8), Math.ceil(bx1 + 10), Math.ceil(by1 + 10)] };
}
function libro() {
  const LIBRO = resolve(arg('--salida', join(AQUI, '../../../../libro-operaciones-unitarias/libro')));
  const DEST = join(LIBRO, 'figuras/humidificacion-y-torres-de-enfriamiento');
  const LETRA = 17;
  const { trazos, caja } = rotulado(ROTULOS, { letra: LETRA });
  const [vx, vy, x1, y1] = caja, vw = x1 - vx, vh = y1 - vy;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${DESCRIPCION}"><style>${estiloDe(FIG.svg)}${CSS_EXTRA}</style>${CUERPO}<g class="rotulos">${trazos}</g></svg>`;
  const html = aplicarPaleta(svg, VISTA);
  mkdirSync(DEST, { recursive: true });
  writeFileSync(join(DEST, '_torre-enfriamiento.qmd'), '```{=html}\n<div class="iso iso-libro" data-theme="light">' + html + '</div>\n```\n');
  console.log('_torre-enfriamiento.qmd', Math.round(html.length / 1024), 'KB', 'viewBox', vx, vy, vw, vh, '· letra en 620 px:', (LETRA * 620 / vw).toFixed(1), 'px');
  // una página para revisar la figura con los rótulos: el CSS de las piezas del libro (estilo/anatomia.css) y las reglas
  // de .iso-libro de estilo/libro.scss
  const cssLibro = join(LIBRO, 'estilo/anatomia.css');
  const css = existsSync(cssLibro) ? readFileSync(cssLibro, 'utf8') : readFileSync(join(AQUI, 'out/fig.css'), 'utf8').replace(/\.iso\[data-theme="light"\]\{/, '.iso,.iso[data-theme="light"]{');
  const pagina = (anchoP) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Torre de enfriamiento (libro)</title><style>${css}
body{margin:0;background:#fff;font-family:"Archivo Variable",system-ui,sans-serif}.marco{max-width:${anchoP}px;margin:20px auto;padding:0 16px}
.iso-libro{overflow-x:auto;overflow-y:hidden}.iso-libro svg{display:block;width:100%;min-width:${Math.min(640, anchoP)}px;height:auto;overflow:visible}
.iso-libro .rot-linea{fill:none;stroke:#19222F;stroke-width:.8px}.iso-libro .rot-punto{fill:#FFF500;stroke:#19222F;stroke-width:1px}
.iso-libro .rot-texto{fill:#19222F;font-weight:600;paint-order:stroke;stroke:rgba(255,255,255,.9);stroke-width:.28em;stroke-linejoin:round}</style></head>
<body><div class="marco"><div class="iso iso-libro" data-theme="light">${html}</div></div></body></html>`;
  writeFileSync(join(AQUI, 'out/libro-preview.html'), pagina(900));
  writeFileSync(join(AQUI, 'out/libro-preview-620.html'), pagina(620));
  console.log('out/libro-preview.html, out/libro-preview-620.html');
}
