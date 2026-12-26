// El secador rotatorio de cascada con los nombres de sus piezas, para el capítulo 43 del libro de operaciones unitarias
// (secado):
//
//   node build.mjs --audit && node build.mjs --detalle --audit
//   node libro.mjs [--salida ../../../../libro-operaciones-unitarias/libro] [--anclas]
//   CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina [salida.svg]
//
// Escribe figuras/secado/_secador-rotatorio.qmd en el libro: la vista, la sección del tambor más grande (out/detalle.svg)
// unida por una línea al plano de donde sale, los dos instrumentos y los rótulos (línea y punto, como las demás figuras del
// libro); y out/libro-preview.html y out/libro-preview-620.html para revisarla. Con --anclas, una página que muestra dónde
// cae cada ancla (para acomodar los rótulos). Con --lamina, la lámina de la edición impresa en inglés (../lamina-libro.mjs),
// de 570 pt de ancho, para una página girada: figuras/43/rotary-dryer.svg de la carpeta en/ del libro, o donde diga la opción.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROTULOS, DESCRIPCION, ROTULOS_EN, DESCRIPCION_EN } from './rotulos.mjs';
// los colores de las piezas salen de la paleta del libro (estilo/paleta.json), como en todas sus figuras
import { aplicarPaleta } from '../paleta-libro.mjs';
import { lamina } from '../lamina-libro.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const VISTA = 'secado/_secador-rotatorio';
// la carpeta del libro, al lado de este repositorio (con cualquiera de sus dos nombres)
const REPO_LIBRO = ['libro-operaciones-unitarias', 'Libro-operaciones-unitarias'].map((n) => join(AQUI, '../../../..', n)).find((d) => existsSync(d)) || join(AQUI, '../../../../libro-operaciones-unitarias');
const EN_LAMINA = process.argv.includes('--lamina');
const arg = (q, d) => { const i = process.argv.indexOf(q); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const KIT = fileURLToPath(new URL('../../../.claude/skills/anatomy', import.meta.url));
const k = await import(KIT + '/kit/iso-kit.mjs');
for (const f of ['fig.svg', 'fig_data.json', 'detalle.svg', 'detalle_data.json']) if (!existsSync(join(AQUI, 'out', f))) throw new Error(`Falta out/${f}: corra antes node build.mjs y node build.mjs --detalle`);
const r1 = (v) => Math.round(v * 10) / 10;
const leer = (svg, data) => ({ svg: readFileSync(join(AQUI, 'out', svg), 'utf8'), ...JSON.parse(readFileSync(join(AQUI, 'out', data), 'utf8')) });
const FIG = leer('fig.svg', 'fig_data.json');
const DET = leer('detalle.svg', 'detalle_data.json');
const cuerpoDe = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<style>[^<]*<\/style>/, '');
const estiloDe = (svg) => (svg.match(/<style>([^<]*)<\/style>/) || [, ''])[1];

/* la composición: la vista entera, la sección encima del tambor y la línea que las une */
const POS = [Number(process.env.SR_DX || 662), Number(process.env.SR_DY || 110)], ED = Number(process.env.SR_ED || 0.65);
const TD = [POS[0] - (DET.W * ED) / 2, POS[1] - (DET.H * ED) / 2];
const punto = (a, vista = 'fig') => {
  const D = vista === 'fig' ? FIG : DET, p = D.ANCLAS[a];
  if (!p) throw new Error(`Falta el ancla ${a} (${vista})`);
  const q = k.iso(p, D.P);
  return vista === 'fig' ? q : [q[0] * ED + TD[0], q[1] * ED + TD[1]];
};
// el plano de la sección, la mitad de un aro alrededor del cuerpo, y la línea desde su punto más alto hasta la sección
const MARCAS = (() => {
  const aro = FIG.SECCION.map((p) => k.iso(p, FIG.P)), alto = aro.reduce((a, b) => (b[1] < a[1] ? b : a));
  const c = punto('D_CENTRO', 'd'), b = punto('D_BORDE', 'd'), rd = Math.hypot(b[0] - c[0], b[1] - c[1]) + 3, L = Math.hypot(alto[0] - c[0], alto[1] - c[1]);
  return `<path class="sr-det-linea" d="M${aro.map((p) => `${r1(p[0])} ${r1(p[1])}`).join('L')}"/>` +
    `<path class="sr-det-linea" d="M${r1(alto[0])} ${r1(alto[1])}L${r1(c[0] + ((alto[0] - c[0]) * rd) / L)} ${r1(c[1] + ((alto[1] - c[1]) * rd) / L)}"/>`;
})();
// los instrumentos: el círculo con su código, al lado de su conexión, y la línea que los une
const INST = [['TI502', 'TI', '502', 21, 34], ['TT501', 'TT', '501', 3, 37]].map(([a, x, n, dx, dy]) => {
  const [px, py] = punto(a), r = 18, cx = px + dx, cy = py + dy, L = Math.hypot(dx, dy);
  return `<path class="sr-inst-l" d="M${r1(px)} ${r1(py)}L${r1(cx - (dx * r) / L)} ${r1(cy - (dy * r) / L)}"/><circle class="sr-inst" cx="${r1(cx)}" cy="${r1(cy)}" r="${r}"/>` +
    `<text class="sr-inst-t" x="${r1(cx)}" y="${r1(cy - 1.8)}" text-anchor="middle" font-size="14">${x}</text><text class="sr-inst-t" x="${r1(cx)}" y="${r1(cy + 11.2)}" text-anchor="middle" font-size="14">${n}</text>`;
}).join('');
const CUERPO = cuerpoDe(FIG.svg) + MARCAS + `<g transform="translate(${r1(TD[0])} ${r1(TD[1])}) scale(${ED})">${cuerpoDe(DET.svg)}</g>` + INST;
const CSS_EXTRA = '.sr-det-linea{fill:none;stroke:#525c64;stroke-width:1px}.sr-inst{fill:#ffffff;stroke:#19222f;stroke-width:1px}.sr-inst-l{fill:none;stroke:#19222f;stroke-width:1px}.sr-inst-t{fill:#19222f;font-weight:600;font-family:inherit}';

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
const CAJA = (() => {
  const [a0, b0, a1, b1] = contorno(cuerpoDe(FIG.svg)), [c0, d0, c1, d1] = contorno(cuerpoDe(DET.svg));
  return [Math.min(a0, TD[0] + c0 * ED), Math.min(b0, TD[1] + d0 * ED), Math.max(a1, TD[0] + c1 * ED), Math.max(b1, TD[1] + d1 * ED)];
})();

if (process.argv.includes('--anclas')) anclas();
else if (EN_LAMINA) await laminaEn();
else libro();

/* la lámina en inglés de la edición impresa: la misma vista, con los rótulos de ROTULOS_EN */
function laminaEn() {
  return lamina({ k, vista: VISTA, descripcion: DESCRIPCION_EN, cuerpo: CUERPO, estilo: estiloDe(FIG.svg) + CSS_EXTRA, caja: CAJA,
    rotulos: ROTULOS_EN.map(([a, v, ...resto]) => [punto(a, v), ...resto]), ancho: 570,
    salida: resolve(arg('--lamina', join(REPO_LIBRO, 'en/figuras/43/rotary-dryer.svg'))),
    fuentes: join(REPO_LIBRO, 'en/estilo/fuentes') });
}

/* las anclas, para acomodar los rótulos */
function anclas() {
  let marcas = '';
  const todas = [...Object.keys(FIG.ANCLAS).map((a) => [a, 'fig']), ...Object.keys(DET.ANCLAS).map((a) => [a, 'd'])];
  for (const [a, v] of todas) { const [x, y] = punto(a, v); marcas += `<circle cx="${r1(x)}" cy="${r1(y)}" r="3" fill="#FFF500" stroke="#19222F"/><text x="${r1(x + 5)}" y="${r1(y - 4)}" font-size="9" fill="#B3261E">${a}</text>`; }
  let malla = ''; for (let q = -100; q <= 1100; q += 50) malla += `<path d="M${q} -60V720M-100 ${q}H1100" stroke="#2E5E9E" stroke-opacity=".25" fill="none" stroke-width=".5"/><text x="${q}" y="-22" font-size="9">${q}</text><text x="-98" y="${q}" font-size="9">${q}</text>`;
  const css = readFileSync(join(AQUI, 'out/fig.css'), 'utf8').replace(/\.iso\[data-theme="light"\]\{/, '.iso,.iso[data-theme="light"]{');
  writeFileSync(join(AQUI, 'out/anclas.html'), `<!doctype html><html><head><meta charset="utf-8"><style>${css}${estiloDe(FIG.svg)}${CSS_EXTRA} body{margin:0;background:#fff} svg{display:block}</style></head><body><div class="iso" data-theme="light"><svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -30 1200 730" width="1800" height="1095">${CUERPO}${malla}${marcas}</svg></div></body></html>`);
  console.log('out/anclas.html', 'caja', CAJA.map(r1).join(' '));
}

/* la vista con sus rótulos: [ancla, vista, texto, x, y, lado]; el lado dice por dónde llega la línea al texto */
function rotulado(lista, letra) {
  let [bx0, by0, bx1, by1] = CAJA, trazos = '';
  const ancho = (t) => t.length * letra * 0.57;
  const tspans = (renglones, tx) => (renglones.length === 1 ? renglones[0] : renglones.map((r, i) => `<tspan x="${tx}"${i ? ` dy="${r1(letra * 1.15)}"` : ''}>${r}</tspan>`).join(''));
  for (const [a, vista, t, tx, ty, lado] of lista) {
    const [ax, ay] = punto(a, vista);
    const renglones = t.split('\n'), w = Math.max(...renglones.map(ancho)), der = lado === 'der';
    const ex = der ? tx - 5 : tx + 5, ey = ty - letra * 0.35;
    trazos += `<path class="rot-linea" d="M${r1(ax)} ${r1(ay)}L${r1(ex)} ${r1(ey)}"/><circle class="rot-punto" cx="${r1(ax)}" cy="${r1(ay)}" r="3"/>` +
      `<text class="rot-texto" x="${tx}" y="${ty}" text-anchor="${der ? 'start' : 'end'}" font-size="${letra}">${tspans(renglones, tx)}</text>`;
    bx0 = Math.min(bx0, der ? tx : tx - w); bx1 = Math.max(bx1, der ? tx + w : tx);
    by0 = Math.min(by0, ty - letra); by1 = Math.max(by1, ty + 4 + (renglones.length - 1) * letra * 1.15);
  }
  return { trazos, caja: [Math.floor(bx0 - 6), Math.floor(by0 - 4), Math.ceil(bx1 + 6), Math.ceil(by1 + 6)] };
}
function libro() {
  const LIBRO = resolve(arg('--salida', join(REPO_LIBRO, 'libro')));
  const DEST = join(LIBRO, 'figuras/secado');
  const LETRA = 17;
  const { trazos, caja } = rotulado(ROTULOS, LETRA);
  const [vx, vy, x1, y1] = caja, vw = x1 - vx, vh = y1 - vy;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${DESCRIPCION}"><style>${estiloDe(FIG.svg)}${CSS_EXTRA}</style>${CUERPO}<g class="rotulos">${trazos}</g></svg>`;
  const html = aplicarPaleta(svg, VISTA);
  mkdirSync(DEST, { recursive: true });
  writeFileSync(join(DEST, '_secador-rotatorio.qmd'), '```{=html}\n<div class="iso iso-libro" data-theme="light">' + html + '</div>\n```\n');
  console.log('_secador-rotatorio.qmd', Math.round(html.length / 1024), 'KB', 'viewBox', vx, vy, vw, vh, '· letra en 700 px:', (LETRA * 700 / vw).toFixed(1), 'px; en 640 px:', (LETRA * 640 / vw).toFixed(1), 'px');
  // una página para revisar la figura con los rótulos: el CSS de las piezas del libro (estilo/anatomia.css) y las reglas
  // de .iso-libro de estilo/libro.scss
  const cssLibro = join(LIBRO, 'estilo/anatomia.css');
  const css = existsSync(cssLibro) ? readFileSync(cssLibro, 'utf8') : readFileSync(join(AQUI, 'out/fig.css'), 'utf8').replace(/\.iso\[data-theme="light"\]\{/, '.iso,.iso[data-theme="light"]{');
  const pagina = (anchoP) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Secador rotatorio (libro)</title><style>${css}
body{margin:0;background:#fff;font-family:"Archivo Variable",Archivo,system-ui,sans-serif}.marco{max-width:${anchoP}px;margin:20px auto;padding:0 16px}
.iso-libro{overflow-x:auto;overflow-y:hidden}.iso-libro svg{display:block;width:100%;min-width:${Math.min(640, anchoP)}px;height:auto;overflow:visible}
.iso-libro .rot-linea{fill:none;stroke:#19222F;stroke-width:.8px}.iso-libro .rot-punto{fill:#FFF500;stroke:#19222F;stroke-width:1px}
.iso-libro .rot-texto{fill:#19222F;font-weight:600;paint-order:stroke;stroke:rgba(255,255,255,.9);stroke-width:.28em;stroke-linejoin:round}</style></head>
<body><div class="marco"><div class="iso iso-libro" data-theme="light">${html}</div></div></body></html>`;
  writeFileSync(join(AQUI, 'out/libro-preview.html'), pagina(900));
  writeFileSync(join(AQUI, 'out/libro-preview-620.html'), pagina(620));
  console.log('out/libro-preview.html, out/libro-preview-620.html');
}
