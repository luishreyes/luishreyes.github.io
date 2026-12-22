// Las dos vistas del alambique de cobre con los nombres de sus piezas, para el capítulo 31 del libro de operaciones
// unitarias (destilación por lotes):
//
//   node columna.mjs --audit && node columna.mjs --libro --audit        (la columna va primero: fig.js lleva sus datos)
//   node build.mjs --audit && node build.mjs --libro --audit
//   node libro.mjs [--salida ../../../../libro-operaciones-unitarias/libro] [--anclas]
//   node libro.mjs --lamina [carpeta]      las dos láminas de la edición en inglés (con CHROME_PATH)
//
// Toma las figuras del explorador con la persona de referencia (out/alambique-libro.svg y out-col/fig-libro.svg, de
// build.mjs --libro y columna.mjs --libro), las abre en Chromium con el código vivo del explorador (out/fig.js: corra antes
// node build.mjs, sin --libro) y un estado quieto a mitad del lote: el calderín a media carga hirviendo, el destilado
// cayendo al recibo del corazón, el recibo de las cabezas ya con su corte, el termómetro, el manómetro y el densímetro en un
// valor cualquiera (ninguno se imprime como cifra); en la columna, cinco platos con su líquido, del más rico en el volátil
// (arriba) al más pobre, y el embudo de la cabeza devolviendo el reflujo. Los colores del líquido salen de la paleta del
// libro (una rampa del agua al aceite; el cobre, el vidrio y el acero, de sus materiales). Escribe en el libro
// figuras/destilacion-por-lotes/_alambique.qmd y _alambique-columna.qmd, y out/libro-preview*.html para revisarlas.
// Con --anclas, una página que marca dónde cae cada ancla (para acomodar los rótulos).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSS_PERSONA } from '../persona.mjs';
import { capturar, cuerpoDe, puntos, rotulado, conLetra, k, r1, arg, REPO_LIBRO } from '../intercambiador/libro-comun.mjs';
import { aplicarPaleta, cssAnatomia, revisar, tono } from '../paleta-libro.mjs';
import { lamina } from '../lamina-libro.mjs';
import { ROTULOS, ROTULOS_COLUMNA, DESCRIPCION, DESCRIPCION_COLUMNA, ROTULOS_EN, ROTULOS_COLUMNA_EN, DESCRIPCION_EN, DESCRIPCION_COLUMNA_EN } from './rotulos.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const LIBRO = resolve(arg('--salida', join(REPO_LIBRO, 'libro')));
const FIGJS = join(AQUI, 'out/fig.js');
const VISTAS = {
  alambique: { svg: 'out/alambique-libro.svg', json: 'out/alambique-libro.json', rotulos: ROTULOS, descripcion: DESCRIPCION, titulo: 'Alambique simple', columna: false, en: { archivo: 'pot-still', rotulos: ROTULOS_EN, descripcion: DESCRIPCION_EN } },
  'alambique-columna': { svg: 'out-col/fig-libro.svg', json: 'out-col/data-libro.json', rotulos: ROTULOS_COLUMNA, descripcion: DESCRIPCION_COLUMNA, titulo: 'Alambique con columna', columna: true, en: { archivo: 'column-still', rotulos: ROTULOS_COLUMNA_EN, descripcion: DESCRIPCION_COLUMNA_EN } },
};
for (const f of [FIGJS, ...Object.values(VISTAS).flatMap((v) => [join(AQUI, v.svg), join(AQUI, v.json)])]) if (!existsSync(f)) throw new Error(`Falta ${f}: corra antes node build.mjs y node columna.mjs (con y sin --libro)`);

/* ── el estado quieto: a mitad del lote ──────────────────────────────────────────────────────────────────── */
// La rampa del líquido, de lo más pobre en el volátil (el tono del agua) a lo más rico (el del aceite). Cada paso: [relleno,
// lado]; el borde es la tinta. Los vasos y los platos toman uno de ellos; sus variables --st-* se ponen en la raíz del SVG.
const RAMPA = [['agua.oscuro', 'azul'], ['agua.medio', 'agua.oscuro'], ['aceite.relleno', 'aceite.medio'], ['aceite.medio', 'aceite.oscuro'], ['cascara.medio', 'cascara.oscuro']];
const BORDE = 'tinta-2';
const vars = {};
const pon = (n, paso) => { vars[`--${n}`] = tono(paso[0]); vars[`--${n}-0`] = tono(paso[1]); vars[`--${n}-${n.startsWith('st-t') ? 'e' : 'edge'}`] = tono(BORDE); };
pon('st-w', RAMPA[0]); vars['--st-w-edge'] = tono('azul');       // lo que hierve en el calderín, ya pobre en el volátil
pon('st-d', RAMPA[3]);                                            // el destilado del corazón, en el loro
pon('st-j0', RAMPA[4]); pon('st-j1', RAMPA[3]); pon('st-j2', RAMPA[0]); // cabezas, corazón y colas
['st-t0', 'st-t1', 'st-t2', 'st-t3', 'st-t4'].forEach((n, i) => pon(n, RAMPA[4 - i]));
const antes = Object.entries(vars).map(([n, v]) => `f.svg.style.setProperty(${JSON.stringify(n)}, ${JSON.stringify(v)});`).join('\n');
// el calderín a media carga, hirviendo (3 barg de vapor a la camisa); el densímetro, el termómetro y el manómetro en un
// valor verosímil; el recibo de las cabezas con su corte, el del corazón recibiendo y el de las colas vacío
const ESTADO = { wr: 0.5, T: 82, Pst: 3, run: true, xd: 0.8, jars: [{ fill: 0.34, on: false }, { fill: 0.5, on: true }, { fill: 0, on: false }] };
const COLUMNA = { n: 5, xs: [], R: 3, Ttop: 78, run: true };

/* ── la figura: el CSS, el cuerpo y el estilo de la raíz ─────────────────────────────────────────────── */
// st.css sin lo del puntero (resaltar un equipo al pasarlo por encima solo tiene sentido en el explorador)
const stCss = readFileSync(join(AQUI, 'st.css'), 'utf8').split('\n').filter((l) => !/\.st-items/.test(l)).join('\n');
const CSS = stCss + '\n' + CSS_PERSONA;
const estiloDe = (svg) => (/^<svg[^>]*\sstyle="([^"]*)"/.exec(svg) || [, ''])[1];

async function figura(v) {
  const SVG = readFileSync(join(AQUI, v.svg), 'utf8'), DATA = JSON.parse(readFileSync(join(AQUI, v.json), 'utf8'));
  const svg = await capturar({
    svg: SVG, data: DATA, figJs: readFileSync(FIGJS, 'utf8'), clase: 'FStill', estado: ESTADO,
    antes: antes + (v.columna ? '\nf.ph = 0.5;' : ''),                       // el embudo colgado derecho, devolviendo el reflujo
    despues: v.columna ? `f.updateCol(${JSON.stringify({ dt: 0, snap: true, ...COLUMNA })});` : '',
  });
  return { svg, data: DATA, cuerpo: cuerpoDe(svg), estilo: estiloDe(svg) };
}

/* ── la salida ───────────────────────────────────────────────────────────────────────────────────────── */
function escribir(nombre, v, fig, R) {
  const [vx, vy, x1, y1] = R.caja, vw = x1 - vx, vh = y1 - vy;
  const vista = `destilacion-por-lotes/_${nombre}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${v.descripcion}" style="${fig.estilo}"><style>${CSS}</style>${fig.cuerpo}<g class="rotulos">${R.trazos}</g></svg>`;
  const html = aplicarPaleta(svg, vista);
  const fuera = revisar(html);
  if (fuera.size) console.warn('¡Ojo! colores fuera de la paleta:', [...fuera].map(([c, n]) => `${c}×${n}`).join(' '));
  const DEST = join(LIBRO, 'figuras/destilacion-por-lotes');
  mkdirSync(DEST, { recursive: true });
  writeFileSync(join(DEST, `_${nombre}.qmd`), '```{=html}\n<div class="iso iso-libro" data-theme="light">' + html + '</div>\n```\n');
  console.log(`figuras/destilacion-por-lotes/_${nombre}.qmd`, Math.round(html.length / 1024), 'KB', 'viewBox', vx, vy, vw, vh, '· letra en 640 px:', ((R.letra * 640) / vw).toFixed(1), 'px');
  // una página para revisarla: el CSS de las piezas del libro y las reglas de .iso-libro de estilo/libro.scss
  const cssLibro = join(LIBRO, 'estilo/anatomia.css');
  const kit = existsSync(cssLibro) ? readFileSync(cssLibro, 'utf8') : cssAnatomia(k.ISO_CSS, '');
  const pagina = (ancho) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${v.titulo} (libro)</title><style>${kit}
body{margin:0;background:#fff;font-family:"Archivo Variable",Archivo,system-ui,sans-serif}.marco{max-width:${ancho}px;margin:20px auto;padding:0 16px}
.iso-libro{overflow-x:auto;overflow-y:hidden}.iso-libro svg{display:block;width:100%;min-width:${Math.min(640, ancho)}px;height:auto;overflow:visible}
.iso-libro .rot-linea{fill:none;stroke:#19222F;stroke-width:.8px}.iso-libro .rot-punto{fill:#FFF500;stroke:#19222F;stroke-width:1px}
.iso-libro .rot-texto{fill:#19222F;font-weight:600;paint-order:stroke;stroke:rgba(255,255,255,.9);stroke-width:.28em;stroke-linejoin:round}</style></head>
<body><div class="marco"><div class="iso iso-libro" data-theme="light">${html}</div></div></body></html>`;
  mkdirSync(join(AQUI, 'out'), { recursive: true });
  const base = nombre === 'alambique' ? 'libro-preview' : 'libro-preview-columna';
  writeFileSync(join(AQUI, `out/${base}.html`), pagina(900));
  writeFileSync(join(AQUI, `out/${base}-620.html`), pagina(620));
}

for (const [nombre, v] of Object.entries(VISTAS)) {
  if (arg('--solo', nombre) !== nombre) continue;
  const fig = await figura(v);
  const ANCLAS = fig.data.anclas, P = fig.data.P;
  if (process.argv.includes('--anclas')) {
    const pts = Object.entries(ANCLAS).map(([a, p]) => { const [x, y] = k.iso(p, P); return `<circle cx="${r1(x)}" cy="${r1(y)}" r="2.5" fill="red"/><text x="${r1(x) + 3}" y="${r1(y) - 3}" font-size="9" fill="red">${a}</text>`; }).join('');
    writeFileSync(join(AQUI, `out/anclas-${nombre}.html`), `<!doctype html><meta charset=utf-8><style>${cssAnatomia(k.ISO_CSS, '')}${CSS}body{margin:0}svg{width:1200px}</style><div class="iso" data-theme="light">${fig.svg.replace(/<\/svg>\s*$/, pts + '</svg>')}</div>`);
    console.log(`out/anclas-${nombre}.html`);
    for (const [a, p] of Object.entries(ANCLAS)) { const [x, y] = k.iso(p, P); console.log(a.padEnd(18), r1(x), r1(y)); }
    continue;
  }
  // la lámina en inglés: la misma vista, con los colores de lo vivo (las variables de la raíz) y los mismos rótulos en inglés
  if (process.argv.includes('--lamina')) {
    // el contorno del dibujo, sin las marcas ni las agujas de los diales, que van en su propio marco
    const pts = puntos(fig.cuerpo.replace(/<defs>[\s\S]*?<\/defs>|<path class="st-(?:tick|needle)"[^>]*>/g, '')), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    await lamina({
      k, vista: `destilacion-por-lotes/_${nombre}`, descripcion: v.en.descripcion,
      cuerpo: `<g style="${fig.estilo}">${fig.cuerpo}</g>`, estilo: CSS,
      caja: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      rotulos: v.en.rotulos.map(([a, ...r]) => [Array.isArray(a) ? a : k.iso(ANCLAS[a], P), ...r]),
      salida: join(resolve(arg('--lamina', join(REPO_LIBRO, 'en/figuras/31'))), `${v.en.archivo}.svg`),
      fuentes: join(REPO_LIBRO, 'en/estilo/fuentes'),
    });
    continue;
  }
  const R = conLetra((letra) => rotulado(fig.svg, P, ANCLAS, v.rotulos, { letra }));
  escribir(nombre, v, fig, R);
}
