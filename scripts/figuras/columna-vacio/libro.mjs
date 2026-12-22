// La columna empacada de rectificación por lotes al vacío con los nombres de sus piezas, para el capítulo 35 del libro de
// operaciones unitarias (la rectificación del aceite esencial):
//
//   node build.mjs --audit
//   node libro.mjs [--salida ../../../../libro-operaciones-unitarias/libro] [--anclas]
//   node libro.mjs --lamina [ruta.svg]     la lámina de la edición en inglés (con CHROME_PATH)
//
// Escribe figuras/vacio-azeotropos/_columna-isometrica.qmd en el libro: la vista con los rótulos (línea y punto, como las
// demás figuras del libro); y out/libro-preview.html y out/libro-preview-620.html para revisarla. Con --anclas, una página
// que muestra dónde cae cada ancla (para acomodar los rótulos).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROTULOS, DESCRIPCION, ROTULOS_EN, DESCRIPCION_EN } from './rotulos.mjs';
// los colores de las piezas salen de la paleta del libro (estilo/paleta.json), como en todas sus figuras
import { aplicarPaleta, cssAnatomia } from '../paleta-libro.mjs';
import { lamina } from '../lamina-libro.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const VISTA = 'vacio-azeotropos/_columna-isometrica';
// el repositorio del libro, al lado de este (en la nube va con mayúscula)
const REPO_LIBRO = ['../../../../libro-operaciones-unitarias', '../../../../Libro-operaciones-unitarias'].map((r) => join(AQUI, r)).find((r) => existsSync(r)) || join(AQUI, '../../../../libro-operaciones-unitarias');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const KIT = fileURLToPath(new URL('../../../.claude/skills/anatomy', import.meta.url));
const k = await import(KIT + '/kit/iso-kit.mjs');
for (const f of ['fig.svg', 'fig_data.json']) if (!existsSync(join(AQUI, 'out', f))) throw new Error(`Falta out/${f}: corra antes node build.mjs`);
const r1 = (v) => Math.round(v * 10) / 10;
const FIG = { svg: readFileSync(join(AQUI, 'out/fig.svg'), 'utf8'), ...JSON.parse(readFileSync(join(AQUI, 'out/fig_data.json'), 'utf8')) };
const cuerpoDe = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<style>[^<]*<\/style>/, '');
const estiloDe = (svg) => (svg.match(/<style>([^<]*)<\/style>/) || [, ''])[1];
const CUERPO = cuerpoDe(FIG.svg);
const punto = (a) => { const p = FIG.ANCLAS[a]; if (!p) throw new Error(`Falta el ancla ${a}`); return k.iso(p, FIG.P); };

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
const CAJA = contorno(CUERPO.replace(/<defs>[\s\S]*?<\/defs>/g, ''));

// en la lámina, a 428 pt, los trazos entre las facetas del líquido de los visores tapan su color: se quitan
const sinTrazos = (t) => t.replace(/<g class="iso-solid cv-visor-liq"[\s\S]*?<\/g>/g, (g) => g.replace(/<path class="iso-line[^>]*\/>/g, ''));

if (process.argv.includes('--anclas')) anclas();
else if (process.argv.includes('--lamina')) await lamina({
  k, vista: VISTA, cuerpo: sinTrazos(CUERPO), estilo: estiloDe(FIG.svg), caja: CAJA, descripcion: DESCRIPCION_EN,
  rotulos: ROTULOS_EN.map(([a, ...r]) => [punto(a), ...r]), separar: true,
  salida: resolve(arg('--lamina', join(REPO_LIBRO, 'en/figuras/35/vacuum-column.svg'))), fuentes: join(REPO_LIBRO, 'en/estilo/fuentes'),
});
else libro();

/* las anclas, para acomodar los rótulos */
function anclas() {
  let marcas = '';
  for (const a of Object.keys(FIG.ANCLAS)) { const [x, y] = punto(a); marcas += `<circle cx="${r1(x)}" cy="${r1(y)}" r="3" fill="#FFF500" stroke="#19222F"/><text x="${r1(x + 5)}" y="${r1(y - 4)}" font-size="9" fill="#B3261E">${a}</text>`; }
  const css = readFileSync(join(AQUI, 'out/fig.css'), 'utf8').replace(/\.iso\[data-theme="light"\]\{/, '.iso,.iso[data-theme="light"]{');
  writeFileSync(join(AQUI, 'out/anclas.html'), `<!doctype html><html><head><meta charset="utf-8"><style>${css}${estiloDe(FIG.svg)} body{margin:0;background:#fff} svg{display:block}</style></head><body><div class="iso" data-theme="light"><svg xmlns="http://www.w3.org/2000/svg" viewBox="-300 -20 1600 1300" width="1600" height="1300">${CUERPO}${marcas}</svg></div></body></html>`);
  console.log('out/anclas.html');
}

/* la vista con sus rótulos: [ancla, texto, x, y, lado]; el lado dice por dónde llega la línea al texto */
function rotulado(lista, { letra, anchoMin = 0 }) {
  let [bx0, by0, bx1, by1] = CAJA, trazos = '';
  const ancho = (t) => t.length * letra * 0.6;
  const tspans = (renglones, tx) => (renglones.length === 1 ? renglones[0] : renglones.map((r, i) => `<tspan x="${tx}"${i ? ` dy="${r1(letra * 1.2)}"` : ''}>${r}</tspan>`).join(''));
  for (const [a, t, tx, ty, lado] of lista) {
    if (lado === 'cota') {
      // de canto, sobre la cota, sin línea
      trazos += `<text class="rot-texto" x="${tx}" y="${ty}" text-anchor="middle" font-size="${letra}" transform="rotate(-90 ${tx} ${ty})">${t}</text>`;
      continue;
    }
    const [ax, ay] = punto(a);
    const renglones = t.split('\n'), w = Math.max(...renglones.map(ancho)), der = lado === 'der';
    const ex = der ? tx - 5 : tx + 5, ey = ty - letra * 0.35;
    trazos += `<path class="rot-linea" d="M${r1(ax)} ${r1(ay)}L${r1(ex)} ${r1(ey)}"/><circle class="rot-punto" cx="${r1(ax)}" cy="${r1(ay)}" r="3"/>` +
      `<text class="rot-texto" x="${tx}" y="${ty}" text-anchor="${der ? 'start' : 'end'}" font-size="${letra}">${tspans(renglones, tx)}</text>`;
    bx0 = Math.min(bx0, der ? tx : tx - w); bx1 = Math.max(bx1, der ? tx + w : tx);
    by0 = Math.min(by0, ty - letra); by1 = Math.max(by1, ty + 4 + (renglones.length - 1) * letra * 1.2);
  }
  if (anchoMin && bx1 - bx0 < anchoMin) { const m = (anchoMin - (bx1 - bx0)) / 2; bx0 -= m; bx1 += m; }
  return { trazos, caja: [Math.floor(bx0 - 10), Math.floor(by0 - 8), Math.ceil(bx1 + 10), Math.ceil(by1 + 10)] };
}
function libro() {
  const LIBRO = resolve(arg('--salida', join(REPO_LIBRO, 'libro')));
  const DEST = join(LIBRO, 'figuras/vacio-azeotropos');
  const LETRA = 22;
  const { trazos, caja } = rotulado(ROTULOS, { letra: LETRA });
  const [vx, vy, x1, y1] = caja, vw = x1 - vx, vh = y1 - vy;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${DESCRIPCION}"><style>${estiloDe(FIG.svg)}</style>${CUERPO}<g class="rotulos">${trazos}</g></svg>`;
  const html = aplicarPaleta(svg, VISTA);
  mkdirSync(DEST, { recursive: true });
  writeFileSync(join(DEST, '_columna-isometrica.qmd'), '```{=html}\n<div class="iso iso-libro" data-theme="light">' + html + '</div>\n```\n');
  console.log('_columna-isometrica.qmd', Math.round(html.length / 1024), 'KB', 'viewBox', vx, vy, vw, vh, '· letra en 620 px:', (LETRA * 620 / vw).toFixed(1), 'px');
  // una página para revisar la figura con los rótulos: el CSS de las piezas del libro (estilo/anatomia.css) y las reglas
  // de .iso-libro de estilo/libro.scss
  const cssLibro = join(LIBRO, 'estilo/anatomia.css');
  const css = existsSync(cssLibro) ? readFileSync(cssLibro, 'utf8') : readFileSync(join(AQUI, 'out/fig.css'), 'utf8').replace(/\.iso\[data-theme="light"\]\{/, '.iso,.iso[data-theme="light"]{');
  const pagina = (anchoP) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Columna empacada al vacío (libro)</title><style>${css}
body{margin:0;background:#fff;font-family:"Archivo Variable",system-ui,sans-serif}.marco{max-width:${anchoP}px;margin:20px auto;padding:0 16px}
.iso-libro{overflow-x:auto;overflow-y:hidden}.iso-libro svg{display:block;width:100%;min-width:${Math.min(640, anchoP)}px;height:auto;overflow:visible}
.iso-libro .rot-linea{fill:none;stroke:#19222F;stroke-width:.8px}.iso-libro .rot-punto{fill:#FFF500;stroke:#19222F;stroke-width:1px}
.iso-libro .rot-texto{fill:#19222F;font-weight:600;paint-order:stroke;stroke:rgba(255,255,255,.9);stroke-width:.28em;stroke-linejoin:round}</style></head>
<body><div class="marco"><div class="iso iso-libro" data-theme="light">${html}</div></div></body></html>`;
  writeFileSync(join(AQUI, 'out/libro-preview.html'), pagina(900));
  writeFileSync(join(AQUI, 'out/libro-preview-620.html'), pagina(620));
  console.log('out/libro-preview.html, out/libro-preview-620.html');
}
