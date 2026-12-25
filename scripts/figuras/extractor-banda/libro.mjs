// El extractor de percolación de banda con los nombres de sus piezas, para el capítulo 41 del libro de operaciones
// unitarias (lixiviación y extracción sólido-líquido):
//
//   node build.mjs --audit && node detalle.mjs --audit
//   node libro.mjs [--salida ../../../../libro-operaciones-unitarias/libro] [--anclas]
//   CHROME_PATH=/opt/pw-browsers/chromium node libro.mjs --lamina [salida.svg]
//
// Escribe figuras/lixiviacion-y-extraccion-solido-liquido/_extractor-banda.qmd en el libro: la vista, los números de las
// secciones, el círculo con las hojuelas del lecho escurrido (out/detalle.svg) unido por una línea al círculo chico que
// marca de dónde sale, y los rótulos (línea y punto, como las demás figuras del libro); y out/libro-preview.html y
// out/libro-preview-640.html para revisarla. Con --anclas, una página que muestra dónde cae cada ancla. Con --lamina, la
// lámina de la edición impresa en inglés (../lamina-libro.mjs), 428 pt de ancho: figuras/41/belt-extractor.svg de la
// carpeta en/ del libro, o donde diga la opción.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROTULOS, DESCRIPCION, ROTULOS_EN, DESCRIPCION_EN, NUMEROS, POS_ES, POS_EN } from './rotulos.mjs';
// los colores de las piezas salen de la paleta del libro (estilo/paleta.json), como en todas sus figuras
import { aplicarPaleta } from '../paleta-libro.mjs';
import { lamina } from '../lamina-libro.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const VISTA = 'lixiviacion-y-extraccion-solido-liquido/_extractor-banda';
// la carpeta del libro, al lado de este repositorio (con cualquiera de sus dos nombres)
const REPO_LIBRO = ['libro-operaciones-unitarias', 'Libro-operaciones-unitarias'].map((n) => join(AQUI, '../../../..', n)).find((d) => existsSync(d)) || join(AQUI, '../../../../libro-operaciones-unitarias');
const EN_LAMINA = process.argv.includes('--lamina');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const KIT = fileURLToPath(new URL('../../../.claude/skills/anatomy', import.meta.url));
const k = await import(KIT + '/kit/iso-kit.mjs');
for (const f of ['fig.svg', 'fig_data.json', 'detalle.svg', 'detalle_data.json']) if (!existsSync(join(AQUI, 'out', f))) throw new Error(`Falta out/${f}: corra antes node build.mjs y node detalle.mjs`);
const r1 = (v) => Math.round(v * 10) / 10;
const leer = (svg, data) => ({ svg: readFileSync(join(AQUI, 'out', svg), 'utf8'), ...JSON.parse(readFileSync(join(AQUI, 'out', data), 'utf8')) });
const FIG = leer('fig.svg', 'fig_data.json');
const DET = leer('detalle.svg', 'detalle_data.json');
const cuerpoDe = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<style>[^<]*<\/style>/, '');
const estiloDe = (svg) => (svg.match(/<style>([^<]*)<\/style>/) || [, ''])[1];

/* la composición: la vista entera, el detalle arriba a la derecha, sobre la descarga, y la línea que los une */
const POS = EN_LAMINA ? POS_EN : POS_ES, ED = POS[2], RD = DET.RDET * ED;
const cm = k.iso(FIG.ANCLAS.CDET, FIG.P), rm = 9;
const TD = [POS[0] - (DET.W * ED) / 2, POS[1] - (DET.H * ED) / 2];
const MARCAS = (() => {
  const dx = POS[0] - cm[0], dy = POS[1] - cm[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  return `<circle class="eb-det-marca" cx="${r1(cm[0])}" cy="${r1(cm[1])}" r="${r1(rm)}"/>` +
    `<path class="eb-det-linea" d="M${r1(cm[0] + ux * rm)} ${r1(cm[1] + uy * rm)}L${r1(POS[0] - ux * RD)} ${r1(POS[1] - uy * RD)}"/>`;
})();
// los números de las secciones: sobre el lecho y en las puntas de las dos líneas que corta la interrupción
const letraNum = EN_LAMINA ? NUMEROS.letraLamina : NUMEROS.letra;
const NUMS = NUMEROS.lista.map(([a, t, dx = 0, dy = 0]) => { const q = k.iso(FIG.ANCLAS[a], FIG.P), x = q[0] + dx, y = q[1] + dy; return `<circle class="eb-num-c" cx="${r1(x)}" cy="${r1(y)}" r="${r1(letraNum * 0.68)}"/><text class="eb-num" x="${r1(x)}" y="${r1(y + letraNum * 0.35)}" text-anchor="middle" font-size="${letraNum}">${t}</text>`; }).join('');
const CUERPO = cuerpoDe(FIG.svg) + MARCAS + NUMS + `<g transform="translate(${r1(TD[0])} ${r1(TD[1])})${ED === 1 ? '' : ` scale(${ED})`}">${cuerpoDe(DET.svg)}</g>`;
const CSS_EXTRA = estiloDe(DET.svg) + '.eb-det-marca{fill:none;stroke:#19222f;stroke-width:1.1px}.eb-det-linea{fill:none;stroke:#525c64;stroke-width:1px}.eb-num-c{fill:#ffffff;stroke:#525c64;stroke-width:1px}.eb-num{fill:#19222f;font-weight:600}';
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

/* Al pasar a PDF, Chromium convierte en imagen todo patrón (<pattern>) inclinado: la textura del lecho sale borrosa y los
   orificios de la banda se pierden. Para la lámina, cada cara con patrón lleva sus hojuelas o sus orificios escritos uno
   por uno, en un solo trazo por color */
function sinPatrones(svg) {
  const bases = {}, usos = {};
  svg = svg.replace(/<pattern id="(\w+)" width="(\d+)"[^>]*>([\s\S]*?)<\/pattern>/g, (_, id, T, dentro) => { bases[id] = { T: +T, dentro }; return ''; })
    .replace(/<pattern id="(\w+)" href="#(\w+)" patternTransform="matrix\(([^)]*)\)"\/>/g, (_, id, base, m) => { usos[id] = { base, m: m.split(' ').map(Number) }; return ''; });
  const puntos = (d) => {
    const t = d.match(/[a-zA-Z]|-?\d*\.?\d+/g); let x = 0, y = 0, i = 0, cmd = ''; const out = [];
    while (i < t.length) { if (/[a-zA-Z]/.test(t[i])) { cmd = t[i++]; continue; } const p = +t[i], q = +t[i + 1]; i += 2; if (cmd === 'M' || cmd === 'L') { x = p; y = q; } else { x += p; y += q; } out.push([x, y]); }
    return out;
  };
  // las hojuelas de una baldosa: rombos de cuatro puntos, uno por trazo cerrado; el primero de cada uno es absoluto o
  // relativo al comienzo del anterior
  const hojuelas = (d) => {
    const out = []; let sx = 0, sy = 0;
    for (const m of d.matchAll(/([Mm])([^zZ]*)[zZ]/g)) {
      const v = m[2].match(/-?\d*\.?\d+/g).map(Number); let x = m[1] === 'M' ? v[0] : sx + v[0], y = m[1] === 'M' ? v[1] : sy + v[1];
      sx = x; sy = y; const q = [[x, y]];
      for (let i = 2; i < v.length; i += 2) { x += v[i]; y += v[i + 1]; q.push([x, y]); }
      out.push(q);
    }
    return out;
  };
  const dentroDe = (pol, x, y) => { let c = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) if (pol[i][1] > y !== pol[j][1] > y && x < ((pol[j][0] - pol[i][0]) * (y - pol[i][1])) / (pol[j][1] - pol[i][1]) + pol[i][0]) c = !c; return c; };
  let n = 0;
  return svg.replace(/<path fill="url\(#(\w+)\)" d="([^"]*)"\/>/g, (_, id, d) => {
    const { base, m: [a, b, c, e, x0, y0] } = usos[id], { T, dentro } = bases[base], det = a * e - b * c;
    const pol = puntos(d).map(([x, y]) => [(e * (x - x0) - c * (y - y0)) / det, (a * (y - y0) - b * (x - x0)) / det]);
    const us = pol.map((q) => q[0]), vs = pol.map((q) => q[1]), rango = (l) => [Math.floor(Math.min(...l) / T), Math.ceil(Math.max(...l) / T)];
    const [i0, i1] = rango(us), [j0, j1] = rango(vs);
    if (T < 100) {
      const [, cls, cu, cv, r] = dentro.match(/class="([\w-]+)" cx="(\d+)" cy="(\d+)" r="(\d+)"/), ocho = Array.from({ length: 8 }, (_, q) => [r * Math.cos((Math.PI * (q + 0.5)) / 4), r * Math.sin((Math.PI * (q + 0.5)) / 4)].map((v) => v * 1.03));
      let g = '';
      for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) {
        const u = i * T + +cu, v = j * T + +cv;
        if (!dentroDe(pol, u, v)) continue;
        const pt = ocho.map(([p, q]) => [x0 + a * (u + p) + c * (v + q), y0 + b * (u + p) + e * (v + q)].map((w) => Math.round(w * 100) / 100));
        g += `M${pt[0].join(' ')}l${pt.slice(1).map((q, w) => q.map((z, h) => String(Math.round((z - pt[w][h]) * 100) / 100).replace(/^(-?)0\./, '$1.')).join(' ')).join(' ')}z`;
      }
      return `<path class="${cls}" d="${g}"/>`;
    }
    // cada hojuela una vez, la que tiene su centro en la baldosa, y solo las que caen en la cara
    const red = (v) => String(Math.round(v * 10) / 10).replace(/^(-?)0\./, '$1.');
    let g = '';
    for (const [, cls, dp] of dentro.matchAll(/<path class="([\w-]+)" d="([^"]*)"\/>/g)) {
      let t = '';
      for (const q of hojuelas(dp)) {
        const cu = (q[0][0] + q[2][0]) / 2, cv = (q[0][1] + q[2][1]) / 2;
        if (cu < 0 || cu >= T || cv < 0 || cv >= T) continue;
        for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) {
          if (!dentroDe(pol, cu + i * T, cv + j * T)) continue;
          const pt = q.map(([u, v]) => [x0 + a * (u + i * T) + c * (v + j * T), y0 + b * (u + i * T) + e * (v + j * T)].map((w) => Math.round(w * 10) / 10));
          t += `M${pt[0].join(' ')}l${pt.slice(1).map((w, h) => `${red(w[0] - pt[h][0])} ${red(w[1] - pt[h][1])}`).join(' ')}z`.replace(/ -/g, '-');
        }
      }
      g += `<path class="${cls}" d="${t}"/>`;
    }
    const cp = `ebT${n++}`;
    return `<clipPath id="${cp}"><path d="${d}"/></clipPath><g clip-path="url(#${cp})">${g}</g>`;
  });
}

/* la lámina en inglés de la edición impresa: la misma vista, con los rótulos de ROTULOS_EN */
function laminaEn() {
  return lamina({ k, vista: VISTA, descripcion: DESCRIPCION_EN, cuerpo: sinPatrones(CUERPO), estilo: estiloDe(FIG.svg) + CSS_EXTRA, caja: CAJA,
    rotulos: ROTULOS_EN.map(([a, v, ...resto]) => [punto(a, v), ...resto]),
    salida: resolve(arg('--lamina', join(REPO_LIBRO, 'en/figuras/41/belt-extractor.svg'))),
    fuentes: join(REPO_LIBRO, 'en/estilo/fuentes') });
}

/* las anclas, para acomodar los rótulos */
function anclas() {
  let marcas = '';
  const todas = [...Object.keys(FIG.ANCLAS).map((a) => [a, 'fig']), ...Object.keys(DET.ANCLAS).map((a) => [a, 'd'])];
  for (const [a, v] of todas) { const [x, y] = punto(a, v); marcas += `<circle cx="${r1(x)}" cy="${r1(y)}" r="3" fill="#FFF500" stroke="#19222F"/><text x="${r1(x + 5)}" y="${r1(y - 4)}" font-size="9" fill="#B3261E">${a}</text>`; }
  const css = readFileSync(join(AQUI, 'out/fig.css'), 'utf8').replace(/\.iso\[data-theme="light"\]\{/, '.iso,.iso[data-theme="light"]{');
  writeFileSync(join(AQUI, 'out/anclas.html'), `<!doctype html><html><head><meta charset="utf-8"><style>${css}${estiloDe(FIG.svg)}${CSS_EXTRA} body{margin:0;background:#fff} svg{display:block}</style></head><body><div class="iso" data-theme="light"><svg xmlns="http://www.w3.org/2000/svg" viewBox="-150 -150 1500 1150" width="1500" height="1150">${CUERPO}${marcas}</svg></div></body></html>`);
  console.log('out/anclas.html');
}

/* la vista con sus rótulos: [ancla, texto, x, y, lado]; el lado dice por dónde llega la línea al texto */
function rotulado(lista, { letra, anchoMin = 0 }) {
  let [bx0, by0, bx1, by1] = CAJA, trazos = '';
  const ancho = (t) => t.length * letra * 0.6;
  const tspans = (renglones, tx) => (renglones.length === 1 ? renglones[0] : renglones.map((r, i) => `<tspan x="${tx}"${i ? ` dy="${r1(letra * 1.2)}"` : ''}>${r}</tspan>`).join(''));
  for (const [a, vista, t, tx, ty, lado] of lista) {
    const [ax, ay] = punto(a, vista);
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
  const LIBRO = resolve(arg('--salida', join(AQUI, '../../../../libro-operaciones-unitarias/libro')));
  const DEST = join(LIBRO, 'figuras/lixiviacion-y-extraccion-solido-liquido');
  const LETRA = Number(process.env.EB_LETRA || 22);
  const { trazos, caja } = rotulado(ROTULOS, { letra: LETRA });
  const [vx, vy, x1, y1] = caja, vw = x1 - vx, vh = y1 - vy;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${DESCRIPCION}"><style>${estiloDe(FIG.svg)}${CSS_EXTRA}</style>${CUERPO}<g class="rotulos">${trazos}</g></svg>`;
  const html = aplicarPaleta(svg, VISTA);
  mkdirSync(DEST, { recursive: true });
  writeFileSync(join(DEST, '_extractor-banda.qmd'), '```{=html}\n<div class="iso iso-libro" data-theme="light">' + html + '</div>\n```\n');
  console.log('_extractor-banda.qmd', Math.round(html.length / 1024), 'KB', 'viewBox', vx, vy, vw, vh, '· letra en 640 px:', (LETRA * 640 / vw).toFixed(1), 'px');
  // una página para revisar la figura con los rótulos: el CSS de las piezas del libro (estilo/anatomia.css) y las reglas
  // de .iso-libro de estilo/libro.scss
  const cssLibro = join(LIBRO, 'estilo/anatomia.css');
  const css = existsSync(cssLibro) ? readFileSync(cssLibro, 'utf8') : readFileSync(join(AQUI, 'out/fig.css'), 'utf8').replace(/\.iso\[data-theme="light"\]\{/, '.iso,.iso[data-theme="light"]{');
  const pagina = (anchoP) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Extractor de banda (libro)</title><style>${css}
body{margin:0;background:#fff;font-family:"Archivo Variable",system-ui,sans-serif}.marco{max-width:${anchoP}px;margin:20px auto;padding:0 16px}
.iso-libro{overflow-x:auto;overflow-y:hidden}.iso-libro svg{display:block;width:100%;min-width:${Math.min(640, anchoP)}px;height:auto;overflow:visible}
.iso-libro .rot-linea{fill:none;stroke:#19222F;stroke-width:.8px}.iso-libro .rot-punto{fill:#FFF500;stroke:#19222F;stroke-width:1px}
.iso-libro .rot-texto{fill:#19222F;font-weight:600;paint-order:stroke;stroke:rgba(255,255,255,.9);stroke-width:.28em;stroke-linejoin:round}</style></head>
<body><div class="marco"><div class="iso iso-libro" data-theme="light">${html}</div></div></body></html>`;
  writeFileSync(join(AQUI, 'out/libro-preview.html'), pagina(900));
  writeFileSync(join(AQUI, 'out/libro-preview-640.html'), pagina(640));
  console.log('out/libro-preview.html, out/libro-preview-640.html');
}
