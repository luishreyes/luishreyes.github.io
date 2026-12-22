// Los rótulos de una vista pequeña dentro de una lámina de la edición impresa con varias vistas (los impulsores de los
// capítulos 11 y 14): cada texto va en la columna de su lado, tan cerca del dibujo como deje su contorno, a la altura de
// su punto o lo más cerca que se pueda sin encimarse. Todo en puntos de la lámina.
//
//   colocar({ contorno: [[x, y], …], rotulos: [{ a, t, ax, ay, lado, dx, dy }], medir, letra, y0, y1 })
//     → { lista: [{ …, x, y, lineas }], caja: [x0, y0, x1, y1] }     (x, y: el borde del texto y el centro de su primera línea)
//   dibujar(lista, { letra, tinta }) → SVG
//   avisos(lista) → los textos que se tocan y las líneas que pasan sobre un texto ajeno o se cruzan
const r1 = (v) => Math.round(v * 10) / 10;
const ALTO = 1.18; // el renglón, en tamaños de letra

export function colocar({ contorno, rotulos, medir, letra, y0, y1 }) {
  // los tramos largos del contorno, partidos, para que una pared recta también empuje los textos
  contorno = contorno.flatMap(([x, y], i) => {
    const [px, py] = contorno[i - 1] || [x, y], n = Math.min(60, Math.ceil(Math.abs(y - py) / letra));
    return Array.from({ length: Math.max(1, n) }, (_, j) => [px + ((x - px) * (j + 1)) / Math.max(1, n), py + ((y - py) * (j + 1)) / Math.max(1, n)]);
  });
  const aire = letra * 0.32, brazo = letra * 0.9, sep = letra * 0.4;
  const lista = rotulos.map((r) => ({ ...r, lineas: r.t.split('\n') }));
  for (const r of lista) { r.w = Math.max(...r.lineas.map(medir)); r.h = r.lineas.length * letra * ALTO; }
  for (const lado of ['izq', 'der']) {
    const col = lista.filter((r) => r.lado === lado).sort((p, q) => p.ay + (p.dy || 0) - q.ay - (q.dy || 0));
    if (!col.length) continue;
    // arriba: el borde de arriba de cada texto
    col.forEach((r) => (r.top = r.ay + (r.dy || 0) - (letra * ALTO) / 2));
    for (let i = 1; i < col.length; i++) col[i].top = Math.max(col[i].top, col[i - 1].top + col[i - 1].h + aire);
    const u = col[col.length - 1];
    if (u.top + u.h > y1) { u.top = y1 - u.h; for (let i = col.length - 2; i >= 0; i--) col[i].top = Math.min(col[i].top, col[i + 1].top - col[i].h - aire); }
    if (col[0].top < y0) { col[0].top = y0; for (let i = 1; i < col.length; i++) col[i].top = Math.max(col[i].top, col[i - 1].top + col[i - 1].h + aire); }
    for (const r of col) {
      const en = contorno.filter((p) => p[1] > r.top - letra * 0.5 && p[1] < r.top + r.h + letra * 0.5).map((p) => p[0]);
      r.x = lado === 'izq' ? Math.min(...en, r.ax) - brazo : Math.max(...en, r.ax) + brazo;
      r.x += r.dx || 0;
      r.y = r.top + (letra * ALTO) / 2;
    }
  }
  const x0 = Math.min(...contorno.map((p) => p[0]), ...lista.map((r) => (r.lado === 'izq' ? r.x - r.w : r.x)));
  const x1 = Math.max(...contorno.map((p) => p[0]), ...lista.map((r) => (r.lado === 'izq' ? r.x : r.x + r.w)));
  const a = Math.min(...contorno.map((p) => p[1]), ...lista.map((r) => r.top)), b = Math.max(...contorno.map((p) => p[1]), ...lista.map((r) => r.top + r.h));
  lista.forEach((r) => { r.fin = [r.lado === 'izq' ? r.x + sep : r.x - sep, r.y]; });
  return { lista, caja: [x0, a, x1, b] };
}

export function dibujar(lista, { letra, tinta }) {
  return lista.map((r) => `<path d="M${r1(r.ax)} ${r1(r.ay)}L${r1(r.fin[0])} ${r1(r.fin[1])}" fill="none" stroke="${tinta}" stroke-width=".5"/>`
    + `<circle cx="${r1(r.ax)}" cy="${r1(r.ay)}" r="1.3" fill="#FFF500" stroke="${tinta}" stroke-width=".5"/>`
    + r.lineas.map((t, i) => `<text x="${r1(r.x)}" y="${r1(r.y + i * letra * ALTO + letra * 0.35)}" text-anchor="${r.lado === 'izq' ? 'end' : 'start'}" font-family="Archivo" font-size="${letra}" font-weight="600" fill="${tinta}">${t}</text>`).join('')).join('');
}

export function avisos(lista) {
  const caja = (r) => (r.lado === 'izq' ? [r.x - r.w, r.top, r.x, r.top + r.h] : [r.x, r.top, r.x + r.w, r.top + r.h]);
  const o = (p, q, s) => Math.sign((q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]));
  const cruza = (a, b, c, d) => o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
  const fuera = [];
  lista.forEach((r, i) => {
    const A = [r.ax, r.ay], c = caja(r);
    lista.forEach((q, j) => {
      if (i === j) return;
      const d = caja(q);
      if (i < j && c[0] < d[2] && d[0] < c[2] && c[1] < d[3] && d[1] < c[3]) fuera.push(`se tocan «${r.t}» y «${q.t}»`);
      if (cruza(A, r.fin, [d[0], d[1]], [d[2], d[3]]) || cruza(A, r.fin, [d[0], d[3]], [d[2], d[1]])) fuera.push(`la línea de «${r.t}» pasa sobre «${q.t}»`);
      if (i < j && cruza(A, r.fin, [q.ax, q.ay], q.fin)) fuera.push(`se cruzan las líneas de «${r.t}» y «${q.t}»`);
    });
  });
  return fuera.map((t) => t.replace(/\n/g, ' '));
}
