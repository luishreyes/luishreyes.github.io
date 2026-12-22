// El sistema flash con los nombres de sus piezas, para el capítulo 30 del libro de operaciones unitarias (destilación
// flash):
//
//   node build.mjs --audit && node build.mjs --libro --audit        (la primera, sin --libro: fig.js lleva el código vivo)
//   node libro.mjs [--salida ../../../../libro-operaciones-unitarias/libro] [--anclas]
//   node libro.mjs --lamina [ruta/flash-system-isometric.svg]
//
// Toma la figura del explorador con la persona de referencia (out/flash-libro.svg y .json, de build.mjs --libro), la abre en
// Chromium con el código vivo del explorador (out/fig.js: corra antes node build.mjs, sin --libro) y un estado quieto de
// operación: dos fases en el tambor (Ψ = 0,45), el nivel en su punto de control, el vapor por debajo del límite de la malla
// (sin arrastre), la mirilla con burbujas, la válvula de presión y la de nivel a medio abrir y los diales en un valor
// cualquiera (ninguno se imprime como cifra). El líquido va en el azul del agua y el vapor en el naranja de la paleta
// del libro, como en las demás figuras. Escribe en el libro figuras/destilacion-flash/_sistema-isometrico.qmd y
// out/libro-preview*.html para revisarla. Con --anclas, una página que marca dónde cae cada ancla. Con --lamina, la lámina
// de la edición impresa en inglés (en/figuras/30/flash-system-isometric.svg), que herramientas/svg-a-pdf.mjs pasa a PDF.
//
// Las clases fl-* de la figura pasan a sf-*: el florentino del capítulo 17 usa otras fl-* y la paleta del libro da los
// colores por nombre de clase.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSS_PERSONA } from '../persona.mjs';
import { capturar, cuerpoDe, rotulado, conLetra, puntos, k, r1, arg, REPO_LIBRO } from '../intercambiador/libro-comun.mjs';
import { lamina } from '../lamina-libro.mjs';
import { aplicarPaleta, cssAnatomia, revisar } from '../paleta-libro.mjs';
import { ROTULOS, ROTULOS_EN, DESCRIPCION, DESCRIPCION_EN } from './rotulos.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const LIBRO = resolve(arg('--salida', join(REPO_LIBRO, 'libro')));
const FIGJS = join(AQUI, 'out/fig.js'), SVG = join(AQUI, 'out/flash-libro.svg'), JSON_ = join(AQUI, 'out/flash-libro.json');
for (const f of [FIGJS, SVG, JSON_]) if (!existsSync(f)) throw new Error(`Falta ${f}: corra antes node build.mjs y node build.mjs --libro`);

// el estado quieto: lo que la página le pasa a FFlash.update (caso de drive_test.js, con el vapor por debajo del límite)
const ESTADO = { state: '2F', psi: 0.45, F: 100, V: 45, L: 55, T: 91, Tmax: 200, P: 1.013, Pmax: 4, P1: 2.1, P1max: 4, TF: 150, TFmax: 300, heat: true, ug: 1.32, umax: 3.04, rL: 873, rV: 1.08 };

// fl.css sin lo del puntero (resaltar un equipo al pasarlo por encima solo tiene sentido en el explorador)
const flCss = readFileSync(join(AQUI, 'fl.css'), 'utf8').split('\n').filter((l) => !/\.fl-items/.test(l)).join('\n');
const sf = (t) => t.replace(/(?<![\w-])fl-/g, 'sf-');
const CSS = sf(flCss) + '\n' + CSS_PERSONA;

const DATA = JSON.parse(readFileSync(JSON_, 'utf8'));
// en la lámina, las burbujas y el vapor caen siempre en el mismo sitio, para que volver a hacerla no la cambie
const FIJO = process.argv.includes('--lamina') ? 'var fijo = 7; Math.random = function () { fijo = (fijo * 16807) % 2147483647; return (fijo - 1) / 2147483646; };\n' : '';
const crudo = await capturar({ svg: readFileSync(SVG, 'utf8'), data: DATA, figJs: FIJO + readFileSync(FIGJS, 'utf8'), clase: 'FFlash', estado: ESTADO });
const svg = sf(crudo);
const estilo = (/^<svg[^>]*\sstyle="([^"]*)"/.exec(svg) || [, ''])[1];
const ANCLAS = DATA.anclas, P = DATA.P;

if (process.argv.includes('--anclas')) {
  const pts = Object.entries(ANCLAS).map(([a, p]) => { const [x, y] = k.iso(p, P); return `<circle cx="${r1(x)}" cy="${r1(y)}" r="2.5" fill="red"/><text x="${r1(x) + 3}" y="${r1(y) - 3}" font-size="9" fill="red">${a}</text>`; }).join('');
  mkdirSync(join(AQUI, 'out'), { recursive: true });
  writeFileSync(join(AQUI, 'out/anclas.html'), `<!doctype html><meta charset=utf-8><style>${cssAnatomia(k.ISO_CSS, '')}${CSS}body{margin:0}svg{width:1200px}</style><div class="iso" data-theme="light">${svg.replace(/<\/svg>\s*$/, pts + '</svg>')}</div>`);
  console.log('out/anclas.html');
  for (const [a, p] of Object.entries(ANCLAS)) { const [x, y] = k.iso(p, P); console.log(a.padEnd(16), r1(x), r1(y)); }
  process.exit(0);
}

const vista = 'destilacion-flash/_sistema-isometrico';
if (process.argv.includes('--lamina')) {
  const pts = puntos(svg), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  await lamina({
    k, vista, descripcion: DESCRIPCION_EN, cuerpo: cuerpoDe(svg), estilo: CSS,
    caja: [Math.min(...xs), 48, Math.max(...xs), Math.max(...ys)],   // arriba, donde empieza el dibujo (el recorte del vapor sube más)
    rotulos: ROTULOS_EN.map(([a, texto, x, y, lado, dy = 0]) => { const [ax, ay] = k.iso(ANCLAS[a], P); return [[ax, ay + dy], texto, x, y, lado]; }), separar: true,
    salida: resolve(arg('--lamina', join(REPO_LIBRO, 'en/figuras/30/flash-system-isometric.svg'))),
    fuentes: join(REPO_LIBRO, 'en/estilo/fuentes'),
  });
  process.exit(0);
}

const R = conLetra((letra) => rotulado(svg, P, ANCLAS, ROTULOS, { letra }));
const [vx, vy, x1, y1] = R.caja, vw = x1 - vx, vh = y1 - vy;
const salida = `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${DESCRIPCION}" style="${estilo}"><style>${CSS}</style>${cuerpoDe(svg)}<g class="rotulos">${R.trazos}</g></svg>`;
const html = aplicarPaleta(salida, vista);
const fuera = revisar(html);
if (fuera.size) console.warn('¡Ojo! colores fuera de la paleta:', [...fuera].map(([c, n]) => `${c}×${n}`).join(' '));
const DEST = join(LIBRO, 'figuras/destilacion-flash');
mkdirSync(DEST, { recursive: true });
writeFileSync(join(DEST, '_sistema-isometrico.qmd'), '```{=html}\n<div class="iso iso-libro" data-theme="light">' + html + '</div>\n```\n');
console.log('figuras/destilacion-flash/_sistema-isometrico.qmd', Math.round(html.length / 1024), 'KB', 'viewBox', vx, vy, vw, vh, '· letra en 640 px:', ((R.letra * 640) / vw).toFixed(1), 'px');

// una página para revisarla: el CSS de las piezas del libro y las reglas de .iso-libro de estilo/libro.scss
const cssLibro = join(LIBRO, 'estilo/anatomia.css');
const kit = existsSync(cssLibro) ? readFileSync(cssLibro, 'utf8') : cssAnatomia(k.ISO_CSS, '');
const pagina = (ancho) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sistema flash (libro)</title><style>${kit}
body{margin:0;background:#fff;font-family:"Archivo Variable",Archivo,system-ui,sans-serif}.marco{max-width:${ancho}px;margin:20px auto;padding:0 16px}
.iso-libro{overflow-x:auto;overflow-y:hidden}.iso-libro svg{display:block;width:100%;min-width:${Math.min(640, ancho)}px;height:auto;overflow:visible}
.iso-libro .rot-linea{fill:none;stroke:#19222F;stroke-width:.8px}.iso-libro .rot-punto{fill:#FFF500;stroke:#19222F;stroke-width:1px}
.iso-libro .rot-texto{fill:#19222F;font-weight:600;paint-order:stroke;stroke:rgba(255,255,255,.9);stroke-width:.28em;stroke-linejoin:round}</style></head>
<body><div class="marco"><div class="iso iso-libro" data-theme="light">${html}</div></div></body></html>`;
mkdirSync(join(AQUI, 'out'), { recursive: true });
writeFileSync(join(AQUI, 'out/libro-preview.html'), pagina(900));
writeFileSync(join(AQUI, 'out/libro-preview-620.html'), pagina(620));
