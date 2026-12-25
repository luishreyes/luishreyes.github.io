/* ====================================================================
   El círculo de detalle del extractor de banda (capítulo 41 del libro): seis hojuelas del lecho ya escurrido, en
   corte y casi de frente. Cada una mide 0,30 mm de espesor y unos 4 mm de largo, así que en el círculo solo caben
   trozos; van onduladas y mal apiladas. Entre ellas queda la solución que no escurre: un menisco en cada contacto y una
   película sobre las caras. En las caras de cada hojuela las células están rotas y abiertas, sin aceite y llenas de
   solución; en medio quedan unas pocas enteras, con su gota. Las células van más grandes que las reales.
   Uso: node detalle.mjs [--audit] [--fast]; escribe out/detalle.svg, out/detalle_data.json y out/preview-detalle.html.
   Unidades: 1 = 10 µm. El corte es el plano y = 0; las hojuelas siguen hacia atrás.
   ==================================================================== */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = process.env.ANATOMY_KIT || fileURLToPath(new URL("../../../.claude/skills/anatomy", import.meta.url));
const k = await import(KIT + "/kit/iso-kit.mjs");
const G = await import(KIT + "/kit/lathe.mjs");
const A = await import(KIT + "/kit/audit.mjs");
const X = await import(join(HERE, "xprism.mjs"));
const FAST = process.argv.includes("--fast");

const RDET = 126, W = 2 * RDET + 8, H = W, AZ = 74, EL = 17;
const L = 70;                          // lo que se ve de las hojuelas hacia atrás
const E = 30;                          // el espesor de una hojuela: 0,30 mm
const PROF = 1.18;                     // unidades de pantalla por unidad
const P = k.fitProjection([[-100, 0, -100], [100, 0, -100], [-100, 0, 100], [100, 0, 100]], W, H, { pad: 0, azimuth: AZ, elevation: EL });
P.scale = PROF / Math.sqrt(1.6);
P.origin = [0, 0];
{ const c = k.iso([0, -10, 0], P); P.origin = [W / 2 - c[0], H / 2 + 6 - c[1]]; }
const C = X.xCam(P), at = (p) => k.iso(p, P);
const r1 = (v) => (Math.round(v * 10) / 10).toString();
const pth = (pts, closed = true) => pts.map(([x, z], i) => { const q = at([x, 0.2, z]); return (i ? "L" : "M") + r1(q[0]) + " " + r1(q[1]); }).join("") + (closed ? "Z" : "");
const R_ = A.recorder(P, { order: [], spring: {} });
const F = { o: [0, 0, 0], a: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1] };
let s = 5; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

/* las hojuelas: dónde empieza y dónde termina cada una y sus ondas. Cada una descansa sobre las de abajo: su altura y su
   inclinación son las que la bajan más sin que se toquen (0,007 mm de solución en los contactos) */
const HJ = [
  { n: "h1", a: -126, b: 126, z: -81, s: 0.04, w: (x) => 4 * Math.sin(x / 31 + 0.6) + 1.5 * Math.sin(x / 13) },
  { n: "h2", a: -126, b: 126, on: ["h1"], w: (x) => 6 * Math.sin(x / 36 + 2.7) + 1.2 * Math.sin(x / 11 + 1) },
  { n: "h3", a: -126, b: 36, on: ["h2"], w: (x) => 5.5 * Math.sin(x / 29 + 0.4) + 1.2 * Math.sin(x / 12 + 2) },
  { n: "h4", a: 50, b: 126, on: ["h2"], w: (x) => 5 * Math.sin(x / 21 + 1.4) },
  { n: "h5", a: -126, b: 126, on: ["h3", "h4"], w: (x) => 6 * Math.sin(x / 38 - 0.2) + 1.2 * Math.sin(x / 13 + 0.5) },
  { n: "h6", a: -126, b: 126, on: ["h5"], w: (x) => 5 * Math.sin(x / 30 + 2.2) + 1.4 * Math.sin(x / 12) },
];
{
  const by = Object.fromEntries(HJ.map((h) => [h.n, h]));
  for (const h of HJ) {
    if (h.on) {
      let best = null;
      for (let sl = -0.16; sl <= 0.161; sl += 0.01) {
        let off = -1e9, sum = 0, n = 0;
        const abajo = (x) => Math.max(...h.on.map((o) => by[o]).filter((o) => x >= o.a && x <= o.b).map((o) => o.m(x) + E / 2), -1e9);
        for (let x = h.a; x <= h.b; x += 1) { const t = abajo(x); if (t > -1e8) off = Math.max(off, t + 0.7 + E / 2 - sl * x - h.w(x)); }
        for (let x = h.a; x <= h.b; x += 1) { const t = abajo(x); if (t > -1e8) { sum += sl * x + off + h.w(x) - E / 2 - t; n++; } }
        if (!best || sum / n < best.g) best = { g: sum / n, sl, off };
      }
      h.z = best.off; h.s = best.sl;
      console.log(h.n, "luz media", best.g.toFixed(1), "inclinación", best.sl.toFixed(2));
    }
    h.m = (x) => h.z + h.s * x + h.w(x);
  }
}
const lo = (h) => (x) => h.m(x) - E / 2, hi = (h) => (x) => h.m(x) + E / 2;
const xsOf = (h) => { const n = Math.round((h.b - h.a) / 7); return Array.from({ length: n + 1 }, (_, i) => h.a + ((h.b - h.a) * i) / n); };
const ANCLAS = {};
/* las células: una fila rota en cada cara, abierta hacia afuera, y dos filas en medio, casi todas vacías y rotas por
   dentro; unas pocas enteras, con su gota de aceite */
function celulas(h) {
  const paso = 9.4, n = Math.floor((h.b - h.a) / paso);
  let abiertas = "", muros = "", enteras = "", gotas = "", vacias = "";
  for (let i = 0; i < n; i++) {
    const x0 = h.a + i * paso + 1, x1 = x0 + paso - 1.6;
    for (const sg of [1, -1]) {
      // la de la cara: un cuenco abierto hacia afuera, de fondo redondeado
      if (rnd() < 0.12) continue;
      const pr = 6 + 2.6 * rnd(), e = (x) => (sg > 0 ? hi(h)(x) : lo(h)(x)), pts = [];
      const xa = x0 + rnd() * 0.8, xb = x1 - rnd() * 0.8;
      for (let j = 0; j <= 6; j++) { const t = j / 6, x = xa + (xb - xa) * t; pts.push([x, e(x) - sg * pr * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), 0.45)]); }
      const fuera = [[xb, e(xb) + sg * 0.9], [xa, e(xa) + sg * 0.9]];
      abiertas += pth([...pts, ...fuera]);
      muros += pth(pts, false);
    }
    for (const fila of [-1, 1]) {
      const xc = (x0 + x1) / 2 + (fila > 0 ? paso * 0.35 : -paso * 0.1), zc = h.m(xc) + fila * 3.6;
      if (xc < h.a + 6 || xc > h.b - 6) continue;
      const pol = Array.from({ length: 6 }, (_, j) => { const a = (Math.PI / 3) * j + 0.3; return [xc + 3.9 * Math.cos(a) * (0.9 + 0.2 * rnd()), zc + 3.1 * Math.sin(a) * (0.9 + 0.2 * rnd())]; });
      const viva = rnd() < 0.17;
      if (viva) {
        enteras += pth(pol);
        gotas += pth(Array.from({ length: 12 }, (_, j) => { const a = (Math.PI / 6) * j; return [xc + 2.35 * Math.cos(a), zc + 1.95 * Math.sin(a)]; }));
        if (h.n === "h2" && xc > -12 && !ANCLAS.D_CELULA) ANCLAS.D_CELULA = [xc - 5.5, 0.2, zc + 1];
      } else vacias += pth(pol);
    }
  }
  return `<path class="eb-d-abierta" d="${abiertas}"/><path class="eb-d-muro" d="${muros}"/><path class="eb-d-vacia" d="${vacias}"/><path class="eb-d-entera" d="${enteras}"/><path class="eb-d-gota" d="${gotas}"/>`;
}
for (const h of HJ) {
  const xs = xsOf(h), arriba = xs.map((x) => [x, hi(h)(x)]), abajo = xs.slice().reverse().map((x) => [x, lo(h)(x)]);
  // el borde de una hojuela que termina dentro del círculo: partido, no recto
  const punta = (x, sg) => [[x + sg * 1.5, h.m(x) + 5], [x + sg * 0.2, h.m(x)], [x + sg * 2, h.m(x) - 6]];
  const poly = [...arriba, ...(h.b < 126 ? punta(h.b, 1) : []), ...abajo, ...(h.a > -126 ? punta(h.a, -1).reverse() : [])];
  const shape = R_.solid(A.prism(F, poly, -L, 0, { name: h.n, ground: true }));
  // la película de solución sobre la cara de arriba y la de abajo, en el corte
  const peli = `<path class="eb-d-pelicula" d="${pth(arriba.map(([x, z]) => [x, z + 0.8]), false)}${pth(abajo.map(([x, z]) => [x, z - 0.8]), false)}"/>`;
  R_.put({ piece: "frame", ride: "frame", name: h.n, at: [(h.a + h.b) / 2, -L / 2, h.m((h.a + h.b) / 2)], svg: `<g class="eb-d-hojuela">${X.prismSvg(C, poly, -L, 0, { F, tone: "mid" })}</g>` + peli + celulas(h), shapes: [shape], move: [0, 0, 0] });
}
/* los meniscos: donde dos hojuelas se acercan a menos de 65 µm, la solución llena el espacio; sus extremos son
   cóncavos */
let nm = 0;
function meniscos(a, b, x0, x1, gmax = 6.5) {
  const g = (x) => lo(b)(x) - hi(a)(x), runs = [];
  let cur = null;
  for (let x = x0; x <= x1; x += 1) { if (g(x) < gmax) { if (!cur) { cur = [x, x]; runs.push(cur); } cur[1] = x; } else cur = null; }
  for (const [u, v] of runs) {
    if (v - u < 10) continue;
    const n = Math.max(4, Math.round((v - u) / 6)), xs = Array.from({ length: n + 1 }, (_, i) => u + ((v - u) * i) / n);
    const conc = (x, sg) => { const zb = hi(a)(x) + 0.15, zt = lo(b)(x) - 0.15, h2 = (zt - zb) / 2; return Array.from({ length: 5 }, (_, i) => { const t = (Math.PI * (i + 1)) / 6; return [x - sg * h2 * 0.95 * Math.sin(t), (zb + zt) / 2 - h2 * Math.cos(t)]; }); };
    const poly = [...xs.map((x) => [x, hi(a)(x) + 0.15]), ...(v < x1 - 1 || x1 < 120 ? conc(v, 1) : []), ...xs.slice().reverse().map((x) => [x, lo(b)(x) - 0.15]), ...(u > x0 + 1 || x0 > -120 ? conc(u, -1).reverse() : [])];
    const name = `menisco${nm++}`;
    const shape = R_.solid(A.prism(F, poly, -L, 0, { name, owner: name }));
    R_.put({ piece: "frame", ride: "frame", name, at: [(u + v) / 2, -L / 2, (hi(a)((u + v) / 2) + lo(b)((u + v) / 2)) / 2], svg: `<g class="eb-d-solucion">${X.prismSvg(C, poly, -L, 0, { F, tone: "mid" })}</g>`, shapes: [shape], move: [0, 0, 0] });
    // el rótulo va donde el menisco es más grueso, dentro del círculo
    for (let x = u + 4; x <= v - 4; x += 2) { const z = (hi(a)(x) + lo(b)(x)) / 2, e = lo(b)(x) - hi(a)(x); if (Math.hypot(x, z) < 88 && x < 40) (ANCLAS.MEN ||= []).push([x, 0.2, z, e]); }
  }
}
const [h1, h2, h3, h4, h5, h6] = HJ;
meniscos(h1, h2, -125, 125); meniscos(h2, h3, -125, 33); meniscos(h2, h4, 53, 125); meniscos(h3, h5, -125, 33); meniscos(h4, h5, 53, 125); meniscos(h5, h6, -125, 125);
A.settle(R_, P, FAST ? { step: 0.6 } : {});
R_.items.sort((a, b) => a.key - b.key);
const shades = (p, f, t, s0, s1, s2, s3) => `--anatomy-paper:${p};--anatomy-face:${f};--anatomy-top:${t};--anatomy-shade-0:${s0};--anatomy-shade-1:${s1};--anatomy-shade-2:${s2};--anatomy-shade-3:${s3}`;
const CSS = `.eb-d-hojuela{${shades("#d9cfb8", "#d9cfb8", "#e3dbc8", "#a89464", "#b8a67a", "#c6b68f", "#cfc2a3")}}
.eb-d-solucion{${shades("#f3e9be", "#f3e9be", "#f7f0d2", "#e3cf7a", "#e8d78e", "#eddfa3", "#f0e4b0")}}
.eb-d-pelicula{fill:none;stroke:#e3cf7a;stroke-width:1.9px;stroke-linecap:round}
.eb-d-abierta{fill:#eddfa3}.eb-d-muro{fill:none;stroke:#7a5634;stroke-width:.7px}.eb-d-vacia{fill:#eddfa3;stroke:#a89464;stroke-width:.5px}
.eb-d-entera{fill:#e3dbc8;stroke:#7a5634;stroke-width:.8px}.eb-d-gota{fill:#b08a1e}
.eb-det-fondo{fill:#ffffff}.eb-det-marco{fill:none;stroke:#525c64;stroke-width:1px}`;
const groups = R_.items.map((it) => `<g class="it" data-name="${it.name}">${it.svg}</g>`).join("");
const c = W / 2;
const svg = k.figureSvg({ width: W, height: H, label: "Las hojuelas del lecho escurrido, ampliadas", body: [`<style>${CSS}</style><defs><clipPath id="ebDet"><circle cx="${c}" cy="${c}" r="${RDET}"/></clipPath></defs><g class="eb-det" clip-path="url(#ebDet)"><circle class="eb-det-fondo" cx="${c}" cy="${c}" r="${RDET}"/>${groups}</g><circle class="eb-det-marco" cx="${c}" cy="${c}" r="${RDET}"/>`] });
{ const m = (ANCLAS.MEN || []).sort((p, q) => q[3] - p[3])[0]; ANCLAS.D_SOLUCION = m.slice(0, 3); console.log("menisco del rótulo", m.map((v) => v.toFixed(1)).join(" ")); }
delete ANCLAS.MEN;
mkdirSync(join(HERE, "out"), { recursive: true });
writeFileSync(join(HERE, "out", "detalle.svg"), svg);
writeFileSync(join(HERE, "out", "detalle_data.json"), JSON.stringify({ P, W, H, RDET, ANCLAS }));
writeFileSync(join(HERE, "out", "preview-detalle.html"), k.pageHtml({ title: "Extractor de banda: detalle", theme: "light", width: 600, body: `<div class="iso-stage">${svg}</div>`, script: "" }));
console.log("detalle: items", R_.items.length, "svg", Math.round(svg.length / 1024), "KB");
if (!FAST) A.auditOrExit(R_, P, {});
