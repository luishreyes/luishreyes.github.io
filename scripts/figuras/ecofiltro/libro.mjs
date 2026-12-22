// El ecofiltro con los nombres de sus piezas, para el capítulo 39 del libro de operaciones unitarias (absorción, desorción
// y biofiltración de gases):
//
//   node build.mjs --audit && node build.mjs --libro --audit && node build.mjs --detalle --audit
//                                         (la primera, sin --libro: fig.js lleva el código vivo)
//   node libro.mjs [--salida ../../../../libro-operaciones-unitarias/libro] [--anclas]
//
// Toma la figura del explorador con la persona de referencia (out/eco-libro.svg y .json, de build.mjs --libro), la abre
// en Chromium con el código vivo del explorador (out/fig.js) y el caso base quieto (450 ppm a la entrada, el ventilador a
// 45 Hz, el riego y la reposición de la operación de referencia, todo el empaque mojado): el agua del fondo, los conos de
// los aspersores y las gotas que caen quedan quietos; las moléculas de H₂S, que solo se leen en movimiento, se quitan, y
// las pantallas de los analizadores y del pH quedan sin cifras. El verde de la biopelícula por capa es BIO (abajo): el
// consumo de H₂S de cada capa que da el modelo del capítulo. Le pone el círculo de la pared de un canal (out/detalle.svg, de build.mjs --detalle) unido
// por una línea al círculo chico que marca de dónde sale, los nombres en español (rotulos.mjs) y los colores de
// ../paleta-libro.mjs (las clases ec-* pasan a ef-*), y escribe en el libro
// figuras/absorcion-desorcion-y-biofiltracion-de-gases/_ecofiltro.qmd, y out/libro-preview*.html para revisarla.
// Con --anclas, una página que marca dónde cae cada ancla. Con --lamina, la lámina en inglés de la edición impresa,
// en/figuras/39/biotrickling-filter.svg (../lamina-libro.mjs), sin tocar la vista del libro web.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSS_PERSONA } from '../persona.mjs';
import { capturar, cuerpoDe, rotulado, conLetra, k, r1, arg, REPO_LIBRO } from '../intercambiador/libro-comun.mjs';
import { aplicarPaleta, cssAnatomia, revisar } from '../paleta-libro.mjs';
import { lamina } from '../lamina-libro.mjs';
import { ROTULOS, ROTULOS_DETALLE, PIE_DETALLE, DESCRIPCION, ROTULOS_EN, DESCRIPCION_EN } from './rotulos.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url)), EN = process.argv.includes('--lamina');
const LIBRO = resolve(arg('--salida', join(REPO_LIBRO, 'libro')));
const o = (n) => join(AQUI, 'out', n);
for (const f of ['fig.js', 'eco-libro.svg', 'eco-libro.json', 'detalle.svg', 'detalle.json']) if (!existsSync(o(f))) throw new Error(`Falta out/${f}: corra antes node build.mjs, node build.mjs --libro y node build.mjs --detalle`);

// el consumo de cada capa: la parte del H₂S que quita cada una en el modo libro del modelo del capítulo
// (figuras/absorcion-desorcion-y-biofiltracion-de-gases/caso.json del libro, consumo_capas.libro.capas[].parte, de abajo
// arriba), dividida por la de la capa de abajo, que es la que más consume. live.js la pasa a la opacidad del velo oliva
// (0,05 + 0,4·BIO): 0,45 abajo y unos 0,29 arriba.
const CASO = join(LIBRO, 'figuras', 'absorcion-desorcion-y-biofiltracion-de-gases', 'caso.json');
if (!existsSync(CASO)) throw new Error(`Falta ${CASO}: el consumo de cada capa sale del modelo del capítulo`);
const PARTES = JSON.parse(readFileSync(CASO, 'utf8')).consumo_capas.libro.capas.sort((a, b) => a.capa - b.capa).map((c) => c.parte);
if (PARTES.length !== 12) throw new Error(`caso.json trae ${PARTES.length} capas, no 12`);
const BIO = PARTES.map((p) => p / Math.max(...PARTES));
// el caso base: lo que la página le pasa a FEco.update (prof solo mueve las moléculas, que se quitan)
const ESTADO = { f: 45, Q: 1.21, cin: 450, cout: 182, prof: Array.from({ length: 24 }, (_, i) => Math.exp((-0.9 * (i + 0.5)) / 24)), bio: BIO, wet: 1, qrec: 170.7, qmu: 240, pH: 2.5 };

// ec.css sin lo del puntero, sin las pantallas con cifras ni las moléculas, y con el agua del fondo sin el color del pH
const ecCss = readFileSync(join(AQUI, 'ec.css'), 'utf8').split('\n')
  .filter((l) => !/\.ec-items|\.ec-scrtxt|\.ec-scrlbl|\.ec-molx?\{|\.ec-drop\{|^\/\* solo/.test(l))
  .map((l) => l.replace(/^\.ec-bio\{.*$/, '.ec-bio{fill:#2F7D5B;pointer-events:none}').replace(/^\.ec-liqface\{.*$/, '.ec-liqface{fill:#7aa0b8}').replace(/^\.ec-liqtop\{.*$/, '.ec-liqtop{fill:#a9c3d3}'))
  .join('\n');
const ef = (t) => t.replace(/(?<![\w-])ec-/g, 'ef-');
const DATA = JSON.parse(readFileSync(o('eco-libro.json'), 'utf8'));
// en la lámina, las gotas y los conos caen siempre en el mismo sitio, para que volver a hacerla no la cambie
const FIJO = EN ? 'var fijo = 7; Math.random = function () { fijo = (fijo * 16807) % 2147483647; return (fijo - 1) / 2147483646; };\n' : '';
const crudo = await capturar({ svg: readFileSync(o('eco-libro.svg'), 'utf8'), data: DATA, figJs: FIJO + readFileSync(o('fig.js'), 'utf8'), clase: 'FEco', estado: ESTADO,
  quitar: ['.ec-mol', '.ec-molx', '.ec-drop', '.ec-scrtxt', '.ec-scrlbl'] });
// el color del pH que la página pone en la raíz (--ec-liq) se va: el agua lleva el de la paleta
const svg = ef(crudo).replace(/^(<svg[^>]*?)\sstyle="[^"]*"/, '$1');
const P = DATA.P, ANCLAS = DATA.anclas;

/* el círculo: a la derecha de la torre, entre la salida y el lazo de riego, unido al círculo chico de la cara del lecho */
const DET = JSON.parse(readFileSync(o('detalle.json'), 'utf8'));
const detSvg = readFileSync(o('detalle.svg'), 'utf8');
const POS = [Number(process.env.EF_DX || (EN ? 738 : 760)), Number(process.env.EF_DY || 370)];   // en la lámina, un poco más cerca de la torre
const TD = [POS[0] - DET.W / 2, POS[1] - DET.H / 2];
const cm = k.iso(DATA.CDET, P), rm = 9;
const MARCAS = (() => {
  const dx = POS[0] - cm[0], dy = POS[1] - cm[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  return `<circle class="ef-det-marca" cx="${r1(cm[0])}" cy="${r1(cm[1])}" r="${rm}"/>` +
    `<path class="ef-det-linea" d="M${r1(cm[0] + ux * rm)} ${r1(cm[1] + uy * rm)}L${r1(POS[0] - ux * DET.RDET)} ${r1(POS[1] - uy * DET.RDET)}"/>`;
})();
const estiloDet = (detSvg.match(/<style>([^<]*)<\/style>/) || [, ''])[1];
const CUERPO = cuerpoDe(svg) + MARCAS + `<g transform="translate(${r1(TD[0])} ${r1(TD[1])})">${cuerpoDe(detSvg).replace(/<style>[^<]*<\/style>/, '')}</g>`;
const CSS = ef(ecCss) + '\n' + CSS_PERSONA + '\n' + estiloDet + '\n.ef-det-marca{fill:none;stroke:#525C64;stroke-width:1px}.ef-det-linea{fill:none;stroke:#525C64;stroke-width:1px}';
const enDet = (a) => { const p = DET.ANCLAS[a]; if (!p) throw new Error('Falta el ancla ' + a); return [p[0] + TD[0], p[1] + TD[1]]; };

if (process.argv.includes('--anclas')) {
  const pts = Object.entries(ANCLAS).map(([a, p]) => { const [x, y] = k.iso(p, P); return `<circle cx="${r1(x)}" cy="${r1(y)}" r="2.5" fill="red"/><text x="${r1(x) + 3}" y="${r1(y) - 3}" font-size="9" fill="red">${a}</text>`; }).join('')
    + Object.keys(DET.ANCLAS).map((a) => { const [x, y] = enDet(a); return `<circle cx="${r1(x)}" cy="${r1(y)}" r="2.5" fill="red"/><text x="${r1(x) + 3}" y="${r1(y) - 3}" font-size="9" fill="red">${a}</text>`; }).join('');
  writeFileSync(o('anclas.html'), `<!doctype html><meta charset=utf-8><style>${cssAnatomia(k.ISO_CSS, '')}${CSS}body{margin:0}svg{width:1400px}</style><div class="iso" data-theme="light"><svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -50 1100 920">${CUERPO}${pts}</svg></div>`);
  console.log('out/anclas.html');
  process.exit(0);
}

const vista = 'absorcion-desorcion-y-biofiltracion-de-gases/_ecofiltro';
if (EN) {
  // la caja del dibujo: lo que se ve (los recortes del vapor y del agua pasan de él)
  const caja = [3, 43, POS[0] + DET.RDET, 797];
  await lamina({
    k, vista, descripcion: DESCRIPCION_EN, cuerpo: CUERPO, estilo: CSS, caja,
    rotulos: ROTULOS_EN.map(([a, t, x, y, lado]) => [Array.isArray(a) ? a : a.startsWith('D_') ? enDet(a) : k.iso(ANCLAS[a], P), t, x, y, lado]),
    salida: resolve(arg('--lamina', join(REPO_LIBRO, 'en/figuras/39/biotrickling-filter.svg'))), fuentes: join(REPO_LIBRO, 'en/estilo/fuentes'),
  });
  process.exit(0);
}

/* los rótulos del círculo, a sus dos lados, a la altura de su ancla y sin encimarse */
function rotulosDetalle(letra) {
  let trazos = '';
  const ext = [];
  const lados = { izq: [], der: [] };
  for (const [a, lado, t] of ROTULOS_DETALLE) { const [ax, ay] = enDet(a); lados[lado].push({ t, ax, ay, y: ay, n: t.split('\n').length }); }
  for (const [lado, lista] of Object.entries(lados)) {
    lista.sort((p, q) => p.y - q.y);
    for (let i = 1; i < lista.length; i++) lista[i].y = Math.max(lista[i].y, lista[i - 1].y + letra * 1.6 + (lista[i - 1].n - 1) * letra * 1.2);
    for (const r of lista) {
      const izq = lado === 'izq', dyc = r.y - POS[1], half = Math.sqrt(Math.max(0, DET.RDET ** 2 - dyc ** 2));
      const x = izq ? Math.min(POS[0] - half - 22, r.ax - 30) : Math.max(POS[0] + half + 22, r.ax + 30), ex = izq ? x + 5 : x - 5, ey = r.y - letra * 0.35;
      const rs = r.t.split('\n'), tsp = rs.length === 1 ? rs[0] : rs.map((s, i) => `<tspan x="${r1(x)}"${i ? ` dy="${r1(letra * 1.2)}"` : ''}>${s}</tspan>`).join('');
      trazos += `<path class="rot-linea" d="M${r1(r.ax)} ${r1(r.ay)}L${r1(ex)} ${r1(ey)}"/><circle class="rot-punto" cx="${r1(r.ax)}" cy="${r1(r.ay)}" r="${r1(letra * 0.14)}"/>` +
        `<text class="rot-texto" x="${r1(x)}" y="${r1(r.y)}" text-anchor="${izq ? 'end' : 'start'}" font-size="${r1(letra)}">${tsp}</text>`;
      const w = Math.max(...rs.map((s) => s.length)) * letra * 0.53;
      ext.push([izq ? x - w : x + w, r.y - letra], [izq ? x - w : x + w, r.y + (r.n - 1) * letra * 1.2 + 4]);
    }
  }
  const yp = POS[1] - DET.RDET - letra * 0.7;   // el nombre del círculo va encima
  trazos += `<text class="rot-texto rot-pie" x="${r1(POS[0])}" y="${r1(yp)}" text-anchor="middle" font-size="${r1(letra)}">${PIE_DETALLE}</text>`;
  const wp = PIE_DETALLE.length * letra * 0.53;
  ext.push([POS[0] - wp / 2, yp - letra], [POS[0] + wp / 2, yp - letra], [POS[0] - DET.RDET, POS[1] - DET.RDET], [POS[0] + DET.RDET, POS[1] + DET.RDET]);
  return { trazos, ext };
}
// { rel: [dx, dy] }: el texto se fija a esa distancia de su ancla (en las unidades de la vista)
const LISTA = ROTULOS.map(([a, lado, t, op = {}]) => {
  if (!op.rel) return [a, lado, t, op];
  const [ax, ay] = k.iso(ANCLAS[a], P);
  return [a, lado, t, { x: r1(ax + op.rel[0]), y: r1(ay + op.rel[1]) }];
});
const R = conLetra((letra) => {
  const D = rotulosDetalle(letra), M = rotulado(svg, P, ANCLAS, LISTA, { letra, extra: D.ext });
  return { ...M, trazos: M.trazos + D.trazos };
});
const [vx, vy, x1, y1] = R.caja, vw = x1 - vx, vh = y1 - vy;
const salida = `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${DESCRIPCION}"><style>${CSS}</style>${CUERPO}<g class="rotulos">${R.trazos}</g></svg>`;
const html = aplicarPaleta(salida, vista);
const fuera = revisar(html);
if (fuera.size) console.warn('¡Ojo! colores fuera de la paleta:', [...fuera].map(([c, n]) => `${c}×${n}`).join(' '));
const DEST = join(LIBRO, 'figuras/absorcion-desorcion-y-biofiltracion-de-gases');
mkdirSync(DEST, { recursive: true });
writeFileSync(join(DEST, '_ecofiltro.qmd'), '```{=html}\n<div class="iso iso-libro" data-theme="light">' + html + '</div>\n```\n');
console.log('figuras/absorcion-desorcion-y-biofiltracion-de-gases/_ecofiltro.qmd', Math.round(html.length / 1024), 'KB', 'viewBox', vx, vy, vw, vh, '· letra en 640 px:', ((R.letra * 640) / vw).toFixed(1), 'px');

// una página para revisarla: el CSS de las piezas del libro y las reglas de .iso-libro de estilo/libro.scss
const cssLibro = join(LIBRO, 'estilo/anatomia.css');
const kit = existsSync(cssLibro) ? readFileSync(cssLibro, 'utf8') : cssAnatomia(k.ISO_CSS, '');
const pagina = (ancho) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ecofiltro (libro)</title><style>${kit}
body{margin:0;background:#fff;font-family:"Archivo Variable",Archivo,system-ui,sans-serif}.marco{max-width:${ancho}px;margin:20px auto;padding:0 16px}
.iso-libro{overflow-x:auto;overflow-y:hidden}.iso-libro svg{display:block;width:100%;min-width:${Math.min(640, ancho)}px;height:auto;overflow:visible}
.iso-libro .rot-linea{fill:none;stroke:#19222F;stroke-width:.8px}.iso-libro .rot-punto{fill:#FFF500;stroke:#19222F;stroke-width:1px}
.iso-libro .rot-texto{fill:#19222F;font-weight:600;paint-order:stroke;stroke:rgba(255,255,255,.9);stroke-width:.28em;stroke-linejoin:round}</style></head>
<body><div class="marco"><div class="iso iso-libro" data-theme="light">${html}</div></div></body></html>`;
mkdirSync(join(AQUI, 'out'), { recursive: true });
writeFileSync(o('libro-preview.html'), pagina(900));
writeFileSync(o('libro-preview-620.html'), pagina(620));
console.log('out/libro-preview.html, out/libro-preview-620.html');
