// La lámina de la edición impresa en inglés de una figura isométrica: la misma vista del libro con los rótulos en
// inglés, 428 pt de ancho, la letra a 7,5 pt, los trazos del dibujo a 0,32 pt y los colores resueltos en clases (sin
// variables ni el CSS del libro). La usan los libro.mjs con la opción --lamina:
//
//   import { lamina } from '../lamina-libro.mjs';
//   await lamina({ k, vista, cuerpo, estilo, caja: [x0, y0, x1, y1], rotulos: [[[ax, ay], texto, x, y, lado]…],
//     descripcion, salida, fuentes, separar, ancho });
//
// k es el kit del skill anatomy; vista, la clave de la paleta («capítulo/_figura»); cuerpo, el contenido del SVG;
// estilo, su CSS propio; caja, el contorno del dibujo. En cada rótulo, [ax, ay] es el punto que señala y (x, y) el
// texto (primer renglón), en unidades del dibujo; lado 'der' (la línea llega por la izquierda del texto) o 'izq'; un
// texto con «\n» va en dos renglones. Con separar: true, los rótulos de una misma columna (el mismo x y el mismo lado) que
// quedarían muy juntos se corren lo menos posible hacia arriba o hacia abajo, en su orden. ancho es el de la lámina en
// puntos, para una figura que va en página girada (hasta 600; si no se da, 428). Los anchos de los rótulos se miden con la
// letra de la edición (Archivo 600). Avisa si dos rótulos se tocan, si la línea de uno pasa sobre el texto de otro, si
// dos líneas se cruzan y si queda texto en español.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { aplicarPaleta, cssAnatomia } from './paleta-libro.mjs';

const ANCHO = 428, LETRA = 7.5, TINTA = '#19222F', TRAZO = 0.32, MARGEN = 3;
const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;

export async function lamina({ k, vista, cuerpo, estilo = '', caja, rotulos, descripcion, salida, fuentes, separar = false, ancho = ANCHO }) {
  const b64 = (f) => readFileSync(join(fuentes, f)).toString('base64');
  const letras = [500, 600].map((w) => `@font-face{font-family:Archivo;font-weight:${w};src:url(data:font/ttf;base64,${b64(`Archivo-${w}.ttf`)})}`).join('');
  const { chromium } = createRequire(import.meta.url)('playwright');   // el global (NODE_PATH) o el del proyecto
  const c = process.env.CHROME_PATH, exe = c ? (existsSync(join(c, 'chrome')) ? join(c, 'chrome') : c) : null;
  const nav = await chromium.launch({ args: ['--no-sandbox'], ...(exe && existsSync(exe) ? { executablePath: exe } : {}) });
  try {
    const pag = await nav.newPage();
    // el ancho de cada renglón, por unidad de letra
    const renglones = [...new Set(rotulos.flatMap((r) => r[1].split('\n')))];
    await pag.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${letras}</style></head><body><svg xmlns="http://www.w3.org/2000/svg">${renglones.map((t) => `<text font-family="Archivo" font-weight="600" font-size="100">${t}</text>`).join('')}</svg></body></html>`);
    const medidas = await pag.evaluate(async () => { await document.fonts.load('600 100px Archivo'); await document.fonts.ready; return [...document.querySelectorAll('text')].map((t) => t.getComputedTextLength() / 100); });
    const largo = new Map(renglones.map((t, i) => [t, medidas[i]]));

    let letra = 15, R;
    for (let vuelta = 0; vuelta < 8; vuelta++) { R = rotulado(separar ? separados(rotulos, letra) : rotulos, letra, largo, caja); letra = (LETRA * (R.caja[2] - R.caja[0])) / ancho; }
    R = rotulado(separar ? separados(rotulos, letra) : rotulos, letra, largo, caja);
    R.avisos.forEach((a) => console.warn('¡Ojo!', a));
    const [vx, vy, x1, y1] = R.caja.map(r2), vw = r2(x1 - vx), vh = r2(y1 - vy), s = ancho / vw, ALTO = Math.ceil(vh * s);

    const fino = r2(0.5 / s);
    const rotCss = `.rot-linea{fill:none;stroke:${TINTA};stroke-width:${fino}px}.rot-punto{fill:#FFF500;stroke:${TINTA};stroke-width:${fino}px}.rot-texto{fill:${TINTA};font-family:Archivo;font-weight:600}`;
    const svgIn = aplicarPaleta(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}"><style>${estilo}</style>${cuerpo}<g class="rotulos">${R.trazos}</g></svg>`, vista);
    await pag.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${letras}${cssAnatomia(k.ISO_CSS, '')}${rotCss}</style></head><body><div class="iso" data-theme="light" style="width:${vw}px">${svgIn}</div></body></html>`, { waitUntil: 'load' });
    await pag.evaluate(() => document.fonts.ready);
    const res = await pag.evaluate(resolver);

    const hex = (decl) => decl.replace(/rgba?\((\d+), (\d+), (\d+)(?:, [\d.]+)?\)/g, (_, r, g, b) => '#' + [r, g, b].map((v) => (+v).toString(16).padStart(2, '0')).join('').toUpperCase());
    // los trazos del dibujo, a TRAZO pt de ancho en la hoja (los de la pantalla van en unidades del dibujo); las flechas y
    // los tubos, que son trazos gruesos, se quedan con el suyo, y las líneas de los rótulos también
    const anchoTrazo = (decl) => decl.replace(/stroke-width:([\d.]+)/, (_, w) => (+w > 1.2 || (+w === fino && decl.includes(TINTA)) ? `stroke-width:${w}` : `stroke-width:${Math.round(((+w * TRAZO) / (s * 0.8)) * 1000) / 1000}`));
    const css = res.css.map(([decl, n]) => `.cpo .${n}{${anchoTrazo(hex(decl))}}`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="cpo" width="${ancho}pt" height="${ALTO}pt" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${descripcion}"><style>${css}</style>${res.cuerpo}</svg>\n`;
    mkdirSync(dirname(salida), { recursive: true });
    writeFileSync(salida, svg);
    if (/[áéíóúñ¿¡]/i.test(svg.replace(/<style>[\s\S]*?<\/style>/, ''))) console.warn('¡Ojo! queda texto en español en el SVG');
    console.log(salida, `${ancho} × ${ALTO} pt`, Math.round(svg.length / 1024), 'KB', 'escala', s.toFixed(4), 'letra', letra.toFixed(1), 'u');
  } finally { await nav.close(); }
}

// cada columna de rótulos, sin que se toquen: el orden de sus alturas y el menor corrimiento posible (mínimos cuadrados)
function separados(rotulos, letra) {
  const columnas = new Map(), nuevos = rotulos.map((r) => [...r]);
  for (const r of nuevos) { const c = `${r[2]} ${r[4]}`; columnas.set(c, [...(columnas.get(c) || []), r]); }
  for (const col of columnas.values()) {
    col.sort((a, b) => a[3] - b[3]);
    const antes = [];
    let d = 0;
    col.forEach((r, i) => { if (i) d += (col[i - 1][1].split('\n').length - 1) * letra * 1.18 + letra * 1.3; antes.push(d); });
    const bloques = [];
    col.forEach((r, i) => {
      bloques.push({ suma: r[3] - antes[i], n: 1 });
      while (bloques.length > 1) {
        const [p, q] = bloques.slice(-2);
        if (p.suma / p.n <= q.suma / q.n) break;
        bloques.splice(-2, 2, { suma: p.suma + q.suma, n: p.n + q.n });
      }
    });
    let i = 0;
    for (const b of bloques) for (let j = 0; j < b.n; j++, i++) col[i][3] = b.suma / b.n + antes[i];
  }
  return nuevos;
}

function rotulado(rotulos, letra, largo, caja) {
  const renglon = letra * 1.18, sep = letra * 0.35, avisos = [];
  let [x0, y0, x1, y1] = caja, trazos = '';
  const piezas = rotulos.map(([[ax, ay], texto, x, y, lado]) => {
    const lineas = texto.split('\n'), w = Math.max(...lineas.map((t) => largo.get(t))) * letra, der = lado === 'der';
    const ex = der ? x - sep : x + sep, ey = y - letra * 0.35;
    const b = [der ? x : x - w, y - letra * 0.75, der ? x + w : x, y + (lineas.length - 1) * renglon + letra * 0.22];
    x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]);
    trazos += `<path class="rot-linea" d="M${r1(ax)} ${r1(ay)}L${r1(ex)} ${r1(ey)}"/><circle class="rot-punto" cx="${r1(ax)}" cy="${r1(ay)}" r="${r1(letra * 0.2)}"/>` +
      lineas.map((l, i) => `<text class="rot-texto" x="${r1(x)}" y="${r1(y + i * renglon)}" text-anchor="${der ? 'start' : 'end'}" font-size="${r2(letra)}">${l}</text>`).join('');
    return { texto: texto.replace('\n', ' '), b, l: [ax, ay, ex, ey] };
  });
  const cruza = ([a, b, c, d], [e, f, g, h]) => {
    const o = (px, py, qx, qy, rx, ry) => Math.sign((qx - px) * (ry - py) - (qy - py) * (rx - px));
    return o(a, b, c, d, e, f) !== o(a, b, c, d, g, h) && o(e, f, g, h, a, b) !== o(e, f, g, h, c, d);
  };
  const toca = (l, b) => cruza(l, [b[0], b[1], b[2], b[3]]) || cruza(l, [b[0], b[3], b[2], b[1]]);
  piezas.forEach((p, i) => piezas.forEach((q, j) => {
    if (i === j) return;
    if (toca(p.l, q.b)) avisos.push(`la línea de «${p.texto}» pasa sobre «${q.texto}»`);
    if (j > i) return;
    if (p.b[0] < q.b[2] && q.b[0] < p.b[2] && p.b[1] < q.b[3] && q.b[1] < p.b[3]) avisos.push(`«${p.texto}» y «${q.texto}» se tocan`);
    if (cruza(p.l, q.l)) avisos.push(`se cruzan las líneas de «${p.texto}» y «${q.texto}»`);
  }));
  return { trazos, caja: [x0 - MARGEN, y0 - MARGEN, x1 + MARGEN, y1 + MARGEN], avisos };
}

// en la página: cada forma, con su estilo calculado en una clase corta; fuera lo que no se ve y los atributos de la web
function resolver() {
  const FORMAS = new Set(['path', 'circle', 'rect', 'ellipse', 'line', 'polyline', 'polygon', 'text']);
  const clases = new Map(), claseDe = (decl) => { if (!clases.has(decl)) clases.set(decl, 'c' + clases.size); return clases.get(decl); };
  const num = (v) => Math.round(parseFloat(v) * 1000) / 1000;
  const svg = document.querySelector('svg');
  const nuevas = new Map(), quitar = [];
  for (const el of svg.querySelectorAll('*')) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'style' || el.closest('clipPath')) continue;
    const cs = getComputedStyle(el), fuera = [];
    if (FORMAS.has(tag)) {
      if (cs.display === 'none' || cs.visibility === 'hidden') { quitar.push(el); continue; }
      const d = [`fill:${cs.fill}`];
      if (cs.fill !== 'none' && num(cs.fillOpacity) !== 1) d.push(`fill-opacity:${num(cs.fillOpacity)}`);
      if (cs.fillRule === 'evenodd') d.push('fill-rule:evenodd');
      if (cs.stroke !== 'none' && num(cs.strokeWidth) > 0) {
        d.push(`stroke:${cs.stroke}`, `stroke-width:${num(cs.strokeWidth)}`);
        if (num(cs.strokeOpacity) !== 1) d.push(`stroke-opacity:${num(cs.strokeOpacity)}`);
        if (cs.strokeLinecap !== 'butt') d.push(`stroke-linecap:${cs.strokeLinecap}`);
        if (cs.strokeLinejoin !== 'miter') d.push(`stroke-linejoin:${cs.strokeLinejoin}`);
        if (cs.strokeDasharray !== 'none') d.push(`stroke-dasharray:${cs.strokeDasharray.replace(/px/g, '')}`);
      } else d.push('stroke:none');
      if (num(cs.opacity) !== 1) d.push(`opacity:${num(cs.opacity)}`);
      if (tag === 'text') d.push('font-family:Archivo', `font-weight:${cs.fontWeight}`);
      fuera.push(claseDe(d.join(';')));
    } else if (tag === 'g') {
      if (cs.display === 'none') { quitar.push(el); continue; }
      if (num(cs.opacity) !== 1) fuera.push(claseDe(`opacity:${num(cs.opacity)}`));
    }
    nuevas.set(el, fuera);
  }
  quitar.forEach((el) => el.remove());
  for (const [el, fuera] of nuevas) {
    for (const a of [...el.attributes]) if (a.name === 'class' || a.name.startsWith('data-') || a.name.startsWith('aria-') || ['role', 'fill-rule', 'style'].includes(a.name)) el.removeAttribute(a.name);
    if (fuera.length) el.setAttribute('class', fuera.join(' '));
  }
  svg.querySelectorAll('style').forEach((st) => st.remove());
  return { cuerpo: svg.innerHTML, css: [...clases] };
}
