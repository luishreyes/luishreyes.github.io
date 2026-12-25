/* ====================================================================
   Torre de enfriamiento en isométrico (skill anatomy), para el capítulo 42 del libro de operaciones unitarias
   (Humidificación y torres de enfriamiento): una torre de tiro inducido a contracorriente, con relleno celular.
   Concepto: el agua tibia entra arriba por el distribuidor, moja las láminas del relleno y cae a la piscina; el aire entra
   por las persianas de abajo, sube entre las láminas contra el agua, deja las gotas en los eliminadores y sale por la
   chimenea, movido por el ventilador. El agua fría sale de la piscina hacia la bomba. El color del relleno pasa del tono
   caliente al frío de la paleta, como el agua que baja por él.
   Corte: se quitó todo lo que queda delante del plano y = 1500, de la piscina al techo, y un bloque del relleno (tres de
   las cuatro capas, a la derecha y adelante), para que se vea cómo van las láminas de cada capa.
   --detalle: el círculo, con dos láminas del relleno, su película de agua y el aire entre ellas, casi de frente.
   La figura es solo del libro: lleva la persona de referencia de 1,75 m (../persona.mjs), de pie a la izquierda.
   Uso: node build.mjs [--detalle] [--audit] [--fast]   (TE_ITEM="pieza" lista lo que se cruza con ella en pantalla;
   TE_PER="x,y,rumbo" prueba otro lugar para la persona)
   Unidades: 1 = 1 mm. Medidas en geo.mjs.
   ==================================================================== */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = process.env.ANATOMY_KIT || fileURLToPath(new URL("../../../.claude/skills/anatomy", import.meta.url));
const k = await import(KIT + "/kit/iso-kit.mjs");
const G = await import(KIT + "/kit/lathe.mjs");
const { tubePieces, tubeSvg } = await import(KIT + "/kit/tube.mjs");
const A = await import(KIT + "/kit/audit.mjs");
const X = await import(join(HERE, "../extractor-arrastre/xprism.mjs"));
const { TE, DN, DT } = await import(join(HERE, "geo.mjs"));
const { personaDePie, CSS_PERSONA } = await import(join(HERE, "../persona.mjs"));
const FAST = process.argv.includes("--fast");
const DET = process.argv.includes("--detalle");
const STEP = Number(process.env.TE_STEP || (DET ? 1 : 0.25));
const AZ = DET ? DT.AZ : TE.AZ, EL = DET ? DT.EL : TE.EL;

const XD = [1, 0, 0], YD = [0, 1, 0], ZD3 = [0, 0, 1];
const D2R = Math.PI / 180, PI = Math.PI, TAU = 2 * Math.PI;
const pol = (r, deg, z = 0) => [r * Math.cos(deg * D2R), r * Math.sin(deg * D2R), z];
const radial = (deg) => [Math.cos(deg * D2R), Math.sin(deg * D2R), 0];
const tangent = (deg) => [-Math.sin(deg * D2R), Math.cos(deg * D2R), 0];
const ANCH = {};                                                  // los puntos de los rótulos del libro (libro.mjs)

/* ---------- la cámara: la de la torre y, con --detalle, la del círculo ---------- */
const W = DET ? 2 * TE.RDET + 20 : 700, H = DET ? 2 * TE.RDET + 20 : 780;
const EXT = [];
if (!DET) {
  const Q = TE.pad.r, B1 = TE.B + TE.t, zD = TE.zDeck + TE.t;
  for (const x of [-Q, Q]) for (const y of [-Q, Q]) EXT.push([x, y, 0]);
  for (const x of [-B1, B1]) for (const y of [-B1, TE.yC]) EXT.push([x, y, zD]);
  EXT.push([0, 0, TE.stack.z1 + 620], [3700, TE.pump.y, 1500], [3180, 1450, 0], [TE.ret.xEnd + 250, 0, TE.dist.z]);
  EXT.push([TE.persona.x - 250, TE.persona.y, 0], [TE.persona.x, TE.persona.y, 1800]);
}
const P = DET ? (() => { const Q = { origin: [0, 0], scale: TE.RDET / DT.r / Math.sqrt(1.6), azimuth: AZ, elevation: EL }; const c = k.iso([0, 0, 0], Q); Q.origin = [W / 2 - c[0], H / 2 - c[1]]; return Q; })()
  : k.fitProjection(EXT, W, H, { pad: 14, azimuth: AZ, elevation: EL });
const C = X.xCam(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const path3 = (points, closed = false) => k.pathOf(points.map(at), closed);
const V3 = G.viewOf(P), L3 = G.lightOf(P);
const HV = G.unit3([V3[0], V3[1], 0]);                          // hacia el lector, en el piso

/* El dibujo va en milímetros; el audit, en centímetros (como el extractor): cm() pasa cada forma registrada a
   centímetros (con sus cortes) y PA es la misma cámara con la escala por 10. */
const U = DET ? 1 : 0.1, CMC = new WeakMap();
function cm(sh) {
  if (!sh || typeof sh !== "object") return sh;
  if (Array.isArray(sh)) return sh.map(cm);
  if (CMC.has(sh)) return CMC.get(sh);
  const sc = (v) => v.map((q) => q * U), out = { ...sh };
  delete out._b; delete out._f;
  if (sh.F) out.F = { ...sh.F, o: sc(sh.F.o) };
  if (sh.kind === "body") out.poly = sh.poly.map(([a, b]) => [a * U, b * U]);
  if (sh.kind === "prism") { out.poly = sh.poly.map(([a, b]) => [a * U, b * U]); out.s0 = sh.s0 * U; out.s1 = sh.s1 * U; }
  if (sh.kind === "box") { out.o = sc(sh.o); out.half = sc(sh.half); }
  if (sh.kind === "ball") { out.o = sc(sh.o); out.r = sh.r * U; if (sh.flats) out.flats = sh.flats.map(([a, b, c, d]) => [a, b, c, d * U]); }
  if (sh.kind === "tube") { out.points = sh.points.map(sc); out.radii = sh.radii.map((r) => r * U); if (sh.tips) out.tips = sh.tips.map((t) => t && sc(t)); }
  if (sh.cut) out.cut = Array.isArray(sh.cut) ? sh.cut.map(cm) : cm(sh.cut);
  CMC.set(sh, out);
  return out;
}
const PA = { ...P, scale: P.scale / U };
const R_ = A.recorder(PA, { order: [], spring: {} });
const record = (sh) => { R_.solid(cm(sh)); return sh; };
const put = (name, ref, svg, shapes = [], rest = {}) => R_.put({ piece: "frame", ride: "frame", name, at: ref.map((v) => v * U), svg, shapes: shapes.map(cm), move: [0, 0, 0], ...rest });
const wrap = (body, cls) => (cls ? `<g class="${cls}">${body}</g>` : body);
function box(name, [x0, y0, z0], [x1, y1, z1], style = {}, { r = 0.4, steps = 2, bevel = 0, extra = "", ground, owner, cls = "", inner = "" } = {}) {
  const plan = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r };
  const shape = record(A.slab(plan, z0, z1 - z0, { name, ground, owner }, steps));
  put(name, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], wrap(S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone: "mid", inner, ...style }) + extra, cls), [shape]);
  return shape;
}
// prisma en un marco cualquiera (sección en u, v; a lo largo de a)
function fp(name, F, poly, s0, s1, style = {}, { extra = "", skip = null, cls = "", cut = null, ref = null, cap = "auto", owner, ground, shapes = null, rec = true } = {}) {
  const sh = A.prism(F, poly, s0, s1, { name, owner, ...(cut ? { cut } : {}), ...(ground ? { ground } : {}) });
  const shape = rec ? record(sh) : sh;
  const cu = poly.reduce((q, p) => q + p[0], 0) / poly.length, cv = poly.reduce((q, p) => q + p[1], 0) / poly.length;
  const centre = ref || G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cu)), G.mul3(F.v, cv));
  put(name, centre, X.prismSvg(C, poly, s0, s1, { F, tone: "mid", ...style, skip, cls, cap }) + extra, shapes || [shape]);
  return shape;
}
function turned(name, F, profile, style = {}, { extra = "", rims, owner, smooth, steps, bevel = 0, cls = "", cut = null, inner = "", hole = null } = {}) {
  const opts = { bevel, ...(rims ? { rims } : {}), ...(smooth !== undefined ? { smooth } : {}), ...(steps ? { steps } : {}), ...(hole ? { hole } : {}) };
  const paths = G.solidOf(profile, F, P, opts);
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  // un anillo (con hole) se registra tal como es, sin cerrarlo al eje, y su relleno deja ver por el hueco
  const meta = { name, owner, ...(cut ? { cut } : {}) };
  const shape = record(hole ? A.body(F, profile.map(([s, r]) => [s, r]), meta) : A.solid(F, profile, meta));
  let body = S(paths, { tone: "mid", inner, ...style });
  if (hole) body = body.replace('<g class="iso-solid"', '<g class="iso-solid" fill-rule="evenodd"');
  put(name, G.add3(F.o, G.mul3(F.a, mid)), wrap(body + extra, cls), [shape]);
  return shape;
}
// un cilindro corto (perno, pasador, tapón, brida) o un tramo recto de tubo: prisma de sección circular
function disc(name, F, s0, s1, r, style = {}, { extra = "", owner, cls = "", n = 0, cut = null, cap = "auto" } = {}) {
  const m = n || Math.max(20, Math.min(64, Math.round((r * G.scaleOf(P)) / 0.5)));
  const poly = Array.from({ length: m }, (_, i) => { const t = (2 * Math.PI * i) / m; return [r * Math.cos(t), r * Math.sin(t)]; });
  const shape = record(A.disc(F, Math.min(s0, s1), Math.max(s0, s1), r, { name, owner, ...(cut ? { cut } : {}) }));
  put(name, G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), wrap(X.prismSvg(C, poly, Math.min(s0, s1), Math.max(s0, s1), { F, tone: "mid", cap, ...style }), cls) + extra, [shape]);
  return shape;
}
function tubeItems(name, route, r, { tone = "mid", maxLength = 140, gaps = [], cls = "", caps = true, breaks = [], ends = [true, true], touch, spacing = null, owner = name } = {}) {
  R_.route(name, route.map((q) => q.map((v) => v * U)), r * U, { owner, gaps: gaps.map(([a, b]) => [a * U, b * U]), ends, touch, piece: "frame", move: [0, 0, 0], ride: "frame" });
  tubePieces(route, r, P, { maxLength, spacing: spacing ?? Math.max(4, Math.min(20, r * 0.5)), gaps, caps, breaks }).forEach((part, index) => {
    const svg = tubeSvg(part, { tone });
    R_.put({ piece: "frame", ride: "frame", at: part.mid.map((v) => v * U), svg: wrap(svg, cls), move: [0, 0, 0], name: `${name}:${index}`, route: name, chunk: index, shapes: [cm(A.tube(part.points, part.radii))] });
  });
}
// un racor o una te: una esfera con el paso de cada tubo que la cruza o termina en ella
function ball(name, c, Rb, style = {}, { owner, cls = "", bores = [] } = {}) {
  const cut = bores.map((b) => A.tube([G.add3(c, G.mul3(b.dir, -(Rb + 0.6))), G.add3(c, G.mul3(b.dir, Rb + 0.6))], b.r + 0.03, { owner: b.owner }));
  const shape = record(A.ball(c, Rb, { name, owner, ...(cut.length ? { cut } : {}) }));
  put(name, c, wrap(S(G.sphereOf(c, Rb, P), { tone: "mid", ...style }), cls), [shape]);
  return shape;
}
const entry = (Rb, r) => Math.sqrt(Math.max(0, Rb * Rb - r * r)) - 0.02;
function mergeGaps(gs) { const s = gs.filter((g) => g[1] > g[0]).sort((a, b) => a[0] - b[0]), out = []; for (const g of s) { const l = out[out.length - 1]; if (l && g[0] <= l[1]) l[1] = Math.max(l[1], g[1]); else out.push([...g]); } return out; }
/* un tubo: cada esfera en un extremo (at: "start" o "end") recibe el tubo hasta su superficie */
function pipe(name, control, r, { tone = "mid", cls = "", maxLength = 140, balls = [], open = [false, false], gaps = [], owner = name } = {}) {
  const line = control.map((q) => [...q]);
  for (const b of balls) {
    const i = b.at === "start" ? 0 : line.length - 1, j = b.at === "start" ? 1 : line.length - 2, dir = G.unit3(G.sub3(line[j], b.c));
    line[i] = G.add3(b.c, G.mul3(dir, entry(b.R, r)));
  }
  tubeItems(name, line, r, { tone, gaps: mergeGaps(gaps), cls, maxLength, ends: [!open[0], !open[1]], owner });
  return line;
}
// un cilindro (cuello, asiento) de radio a a lo largo de F.a, desde la superficie curva (start(ángulo) = s donde la
// generatriz toca la superficie) hasta la cara plana en s = h. Se registra como disco cortado por sus anfitriones.
function saddle(name, F, a, start, h, style = {}, { owner, cls = "", extra = "", hosts = [], ref = null } = {}) {
  const low = Math.min(...Array.from({ length: 72 }, (_, i) => start((i / 72) * TAU)));
  const body = S(G.saddleOf(F, a, start, h, P), { tone: "mid", ...style }) + extra;
  put(name, ref ?? G.add3(F.o, G.mul3(F.a, (low + h) / 2)), wrap(body, cls), [record(A.disc(F, low - 0.05, h, a, { name, owner, cut: hosts }))]);
  return { F, face: G.add3(F.o, G.mul3(F.a, h)), low };
}
const HEX = (rr, rot = Math.PI / 6) => Array.from({ length: 6 }, (_, i) => { const t = (Math.PI / 3) * i + rot; return [rr * Math.cos(t), rr * Math.sin(t)]; });
const rect = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

/* ---------- superficies con tonos suaves (del filtro de arena y del extractor) ---------- */
const BAND = (s) => { const B = [0, 0.2, 0.42, 0.62]; let t = 0; while (t < B.length && s >= B[t]) t++; return t; };
const pr = (p) => C.pr(p[0], p[1], p[2]);
const r10 = (v) => { const t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ""); return t === "-0" ? "0" : t; };
const pth1 = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "Z";
function surface(P3, N3, f0, f1, nf, out) {
  const cls = (f) => { const n = N3(f); return G.dot3(n, V3) <= 1e-4 ? -1 : BAND(G.dot3(n, L3)); };
  const fOf = (i) => f0 + ((f1 - f0) * i) / nf;
  const bands = [];
  for (let i = 0; i < nf; i++) bands.push(cls((fOf(i) + fOf(i + 1)) / 2));
  for (let i = 0; i < nf; ) {
    let j = i; while (j + 1 < nf && bands[j + 1] === bands[i]) j++;
    if (bands[i] >= 0) {
      const pts = []; for (let q = i; q <= j + 1; q++) pts.push(P3(fOf(q), 0)); for (let q = j + 1; q >= i; q--) pts.push(P3(fOf(q), 1));
      const d = pth1(pts.map(pr)); out.by[bands[i]].push(d); out.fill.push(d);
    }
    i = j + 1;
  }
}
function toned(build, cls = "") {
  const out = { by: [[], [], [], [], []], fill: [] };
  build(out);
  return `<g class="iso-solid${cls ? " " + cls : ""}" data-seamless="">` + out.by.slice(0, 4).map((d, i) => (d.length ? `<path class="iso-shade" data-shade="${i}" d="${d.join("")}"/>` : "")).join("") + (out.by[4].length ? `<path class="iso-top" d="${out.by[4].join("")}"/>` : "") + "</g>";
}
// la chimenea, que es grande: el mismo cilindro, con los tonos de las franjas unidos por un degradado que cruza la figura
function liso(id, P3, N3, f0, f1, nf, tonos = ["#c9ced3", "#d6dade", "#e1e4e7", "#eceef0", "#f7f8f9"]) {
  const fOf = (i) => f0 + ((f1 - f0) * i) / nf, luz = (f) => { const n = N3(f); return BAND(G.dot3(n, L3)); }, runs = [];
  for (let i = 0; i < nf; ) { const b = luz((fOf(i) + fOf(i + 1)) / 2); let j = i; while (j + 1 < nf && luz((fOf(j + 1) + fOf(j + 2)) / 2) === b) j++; runs.push([b, fOf(i), fOf(j + 1)]); i = j + 1; }
  const xs = Array.from({ length: nf + 1 }, (_, i) => pr(P3(fOf(i), 0))[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  const st = runs.map(([b, a, c], i) => { const f = i === 0 ? a : i === runs.length - 1 ? c : (a + c) / 2; return [(pr(P3(f, 0))[0] - x0) / (x1 - x0), b]; }).sort((p, q) => p[0] - q[0]);
  DEFS.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r10(x0)}" y1="0" x2="${r10(x1)}" y2="0">` + st.map(([o, b]) => `<stop offset="${o.toFixed(3)}" class="te-a${b}" stop-color="${tonos[b]}"/>`).join("") + "</linearGradient>");
  const pts = []; for (let q = 0; q <= nf; q++) pts.push(P3(fOf(q), 0)); for (let q = nf; q >= 0; q--) pts.push(P3(fOf(q), 1));
  return `<path class="te-liso" fill="url(#${id})" d="${pth1(pts.map(pr))}"/>`;
}
// una cara plana: polígono 3D con su normal; tono por la luz
function flatFace(pts, n, cls = "", holes = []) {
  const b = BAND(G.dot3(G.unit3(n), L3)), d = pth1(pts.map(pr)) + holes.map((h) => pth1(h.map(pr))).join("");
  const rule = holes.length ? ` fill-rule="evenodd"` : "";
  return `<g class="iso-solid${cls ? " " + cls : ""}">` + (b >= 4 ? `<path class="iso-top"${rule} d="${d}"/>` : `<path class="iso-shade" data-shade="${b}"${rule} d="${d}"/>`) + "</g>";
}
const FZ = (x = 0, y = 0, z = 0) => ({ o: [x, y, z], a: ZD3, u: XD, v: YD });
const FXL = (y, z) => ({ o: [0, y, z], a: XD, u: YD, v: ZD3 });     // a lo largo de x, por (y, z)
const FYL = (x, z) => ({ o: [x, 0, z], a: YD, u: XD, v: ZD3 });     // a lo largo de y, por (x, z)
const F0 = FZ();
const cylP = (r, z0, z1) => (f, u) => [r * Math.cos(f), r * Math.sin(f), z0 + (z1 - z0) * u];
const cylN = (sg) => (f) => [sg * Math.cos(f), sg * Math.sin(f), 0];
const arcPts = (r, z, f0, f1, n = 72, cx = 0, cy = 0) => Array.from({ length: n + 1 }, (_, i) => { const t = f0 + ((f1 - f0) * i) / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t), z]; });
const fS = (AZ - 90) * D2R + TAU;                      // la silueta de la derecha de un cilindro vertical
const fSL = fS - PI;                                   // la de la izquierda
// un anillo de eje vertical (brida, aro): la banda de afuera que se ve, la de adentro (por el hueco) y la cara de arriba
function ring(name, r0, r1, z0, z1, cls, { owner, extra = "" } = {}) {
  const inner = toned((o) => surface(cylP(r0, z0, z1), cylN(-1), fSL, fS, 96, o), cls);
  const outer = toned((o) => surface(cylP(r1, z0, z1), cylN(1), fS - TAU, fSL, 96, o), cls);
  const top = flatFace(arcPts(r1, z1, 0, TAU, 120).slice(0, -1), ZD3, cls, [arcPts(r0, z1, 0, TAU, 120).slice(0, -1).reverse()]);
  const sil = [fS, fSL].map((f) => path3([[r1 * Math.cos(f), r1 * Math.sin(f), z0], [r1 * Math.cos(f), r1 * Math.sin(f), z1]])).join("");
  const edges = Ln(path3(arcPts(r1, z1, 0, TAU, 120)) + path3(arcPts(r0, z1, 0, TAU, 120)) + path3(arcPts(r1, z0, fS - TAU, fSL, 60)) + sil, { tone: "mid" });
  const shape = record(A.body(F0, [[z0, r0], [z0, r1], [z1, r1], [z1, r0]], { name, owner }));
  put(name, [r1 * HV[0], r1 * HV[1], (z0 + z1) / 2], inner + outer + top + edges + extra, [shape]);
}
const DEFS = [];
let seed = 7;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

function sector(r0, r1, a0, a1, n = 24) {
  const out = [];
  for (let i = 0; i <= n; i++) { const t = a0 + ((a1 - a0) * i) / n; out.push([r1 * Math.cos(t), r1 * Math.sin(t)]); }
  for (let i = n; i >= 0; i--) { const t = a0 + ((a1 - a0) * i) / n; out.push([r0 * Math.cos(t), r0 * Math.sin(t)]); }
  return out.map(([u, v]) => [Math.abs(u) < 1e-9 ? 0 : u, Math.abs(v) < 1e-9 ? 0 : v]);
}
// válvula de bola bridada: F.a es el sentido del flujo y la cara de entrada está en s0; con palanca
function ballValve(name, F, s0, d, { open = true, stem = null, owner = name, lever = 170 } = {}) {
  const Lv = d.ro > 25 ? 216 : 165, ft = d.ft, r0 = d.fl * 0.56, r1 = d.fl * 0.84, s1 = s0 + Lv;
  disc(`${name}.fl0`, F, s0, s0 + ft, d.fl, { tone: "mid" }, { owner, cls: "te-cast", extra: Dots(G.dotsOf(F, s0, d.bc, d.nb, P, { all: true, phase: PI / 4 }), { size: 0.45 }) });
  const vm = (s0 + s1) / 2, half = Lv / 2 - ft;
  const bulge = (s) => r0 + (r1 - r0) * Math.cos(((s - vm) / half) * (PI / 2));
  const prof = Array.from({ length: 13 }, (_, i) => { const s = s0 + ft + ((Lv - 2 * ft) * i) / 12; return [s, bulge(s), i > 0 && i < 12 ? 1 : 0]; });
  turned(`${name}.body`, F, prof, { tone: "mid" }, { owner, cls: "te-cast" });
  disc(`${name}.fl1`, F, s1 - ft, s1, d.fl, { tone: "mid" }, { owner, cls: "te-cast", extra: Dots(G.dotsOf(F, s1, d.bc, d.nb, P, { all: true, phase: PI / 4 }), { size: 0.45 }) });
  const st = stem || ZD3;
  const c = G.add3(F.o, G.mul3(F.a, vm)), FS = { o: c, a: st, u: G.unit3(G.cross3(st, F.a)), v: F.a };
  disc(`${name}.neck`, FS, Math.sqrt(r1 * r1 - 16 * 16) - 2, r1 + 30, 16, { tone: "mid" }, { owner, cls: "te-cast" });
  disc(`${name}.stem`, FS, r1 + 30, r1 + 42, 7, { tone: "mid" }, { owner, cls: "te-ss" });
  const lv = open ? F.a : G.unit3(G.cross3(st, F.a)), FL2 = { o: G.add3(c, G.mul3(st, r1 + 42)), a: lv, u: st, v: G.unit3(G.cross3(lv, st)) };
  fp(`${name}.lever`, FL2, [[0, -10], [6, -10], [6, 10], [0, 10]], -16, lever, { tone: "mid" }, { owner, cls: "te-lever" });
  return { end: G.add3(F.o, G.mul3(F.a, s1)), body: c, r1, s1, top: G.add3(c, G.mul3(st, r1 + 30)) };
}
// un par de bridas donde sigue la línea, con un tramo corto y su brida
function lineEnd(name, F, s, d, owner) {
  disc(`${name}.e0`, F, s, s + d.ft, d.fl, { tone: "mid" }, { owner, cls: "te-cast" });
  disc(`${name}.e1`, F, s + d.ft, s + 2 * d.ft, d.fl, { tone: "mid" }, { owner: owner + "2", cls: "te-cast" });
  disc(`${name}.stub`, F, s + 2 * d.ft, s + 2 * d.ft + 90, d.ro, { tone: "mid" }, { owner: owner + "2", cls: "te-line" });
  disc(`${name}.e2`, F, s + 2 * d.ft + 90, s + 3 * d.ft + 90, d.fl, { tone: "mid" }, { owner: owner + "2", cls: "te-cast", extra: Dots(G.dotsOf(F, s + 3 * d.ft + 90, d.bc, d.nb, P, { all: true, phase: PI / 4 }), { size: 0.45 }) });
  return G.add3(F.o, G.mul3(F.a, s + 3 * d.ft + 90));
}
function arrowOf(ctl, { w = 4.4, h = 8, r = 10, cls = "te-flujo" } = {}) {
  const smooth = (c, n = 24) => {
    const out = [];
    for (let i = 0; i < c.length - 1; i++) {
      const p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(c.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1, 2].map((q) => 0.5 * (2 * p1[q] + (-p0[q] + p2[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * t3)));
      }
    }
    out.push(c[c.length - 1]);
    return out;
  };
  const pts = ctl.length > 2 ? smooth(ctl) : [ctl[0], G.lerp3(ctl[0], ctl[1], 0.5), ctl[1]];
  const sc = pts.map(at), n = sc.length, b = sc[n - 1], a = sc[Math.max(0, n - 4)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const base = [b[0] - ux * h, b[1] - uy * h];
  const keep = sc.filter((p) => (p[0] - b[0]) * ux + (p[1] - b[1]) * uy < -h + 0.5);
  const line = keep.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "L" + r10(base[0]) + " " + r10(base[1]);
  const head = `M${r10(b[0])} ${r10(b[1])}L${r10(base[0] - uy * w)} ${r10(base[1] + ux * w)}L${r10(base[0] + uy * w)} ${r10(base[1] - ux * w)}Z`;
  return { mid: pts[Math.floor(pts.length / 2)], svg: `<path class="${cls}-o" d="${line}"/><path class="${cls}" d="${line}"/><path class="${cls}-p" d="${head}"/>`, shapes: [A.tube(pts, r), A.ball(pts[pts.length - 1], w / G.scaleOf(P))] };
}
function arrow(name, ctl, opts = {}) { const f = arrowOf(ctl, opts); put(name, f.mid, f.svg, f.shapes); }

const { B, yC, zIn, zDeck } = TE, PL = TE.pool, FI = TE.fill, DI = TE.dist;
const XO = B + TE.t, ZD1 = zDeck + TE.t;                         // la cara de afuera del casco y la de arriba del techo

/* las caras del corte: un polígono en (x, z) en el plano y = yC, con el tono del corte y su borde */
const corteY = (pts, cls, y = yC) => { const q = pts.map(([x, z]) => [x, y, z]); return `<g class="${cls}"><path class="iso-shade" data-shade="0" d="${pth1(q.map(pr))}"/></g>` + Ln(path3(q, true), { tone: "mid" }); };
// el degradado del agua que baja por el relleno, en una cara vertical: sigue la altura (de z1 a z0) y no cambia a lo
// largo de la dirección horizontal e de la cara
function degrada(id, e, p, z1, z0) {
  const a = pr([p[0], p[1], z1]), b = pr([p[0], p[1], z0]), o = pr([0, 0, 0]), q = pr(e.map((v) => v * 1000));
  const ex = q[0] - o[0], ey = q[1] - o[1], L = Math.hypot(ex, ey), n = [-ey / L, ex / L], d = (b[0] - a[0]) * n[0] + (b[1] - a[1]) * n[1];
  DEFS.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r10(a[0])}" y1="${r10(a[1])}" x2="${r10(a[0] + n[0] * d)}" y2="${r10(a[1] + n[1] * d)}">` +
    [[0, "te-s0", "#e9a57e"], [0.4, "te-s1", "#f6d9c8"], [0.62, "te-s2", "#e4eef7"], [1, "te-s3", "#8fb0cf"]].map(([o1, c, h]) => `<stop offset="${o1}" class="${c}" stop-color="${h}"/>`).join("") + "</linearGradient>");
  return id;
}

/* ====================================================================
   1 · la losa, los pilotes y la piscina de concreto, cortada en el plano del corte
   ==================================================================== */
function torre() {
box("stand.pad", [-TE.pad.r, -TE.pad.r, 0], [TE.pad.r, TE.pad.r, TE.pad.h], {}, { r: 6, steps: 2, bevel: 0.6, cls: "te-conc", ground: true });
TE.pier.y.forEach((y, j) => TE.pier.x.forEach((x, i) => box(`stand.pier${i}${j}`, [x - TE.pier.a / 2, y - TE.pier.a / 2, TE.pad.h], [x + TE.pier.a / 2, y + TE.pier.a / 2, PL.z0], {}, { r: 4, steps: 2, cls: "te-conc" })));
const yU = yC - 1;                                               // la última rebanada, con la cara del corte en forma de U
{
  const o = { owner: "pool", cls: "te-conc" }, x = PL.x;
  box("pool.slab", [-x, -x, PL.z0], [x, yU, PL.zf], {}, o);
  box("pool.back", [-x, -x, PL.zf], [x, -B, PL.z1], {}, o);
  box("pool.left", [-x, -B, PL.zf], [-B, yU, PL.z1], {}, o);
  box("pool.right", [B, -B, PL.zf], [x, yU, PL.z1], {}, o);
  const Us = [[-x, PL.z0], [x, PL.z0], [x, PL.z1], [B, PL.z1], [B, PL.zf], [-B, PL.zf], [-B, PL.z1], [-x, PL.z1]];
  fp("pool.cut", { o: [0, 0, 0], a: YD, u: XD, v: ZD3 }, Us, yU, yC, {}, { owner: "pool", cls: "te-conc", extra: corteY(Us, "te-concut") });
  ANCH.PISCINA = [-820, yC - 2, (PL.zf + PL.zw) / 2 - 60];
}

/* ====================================================================
   2 · lo que hay en la piscina: el colador de la succión, el rebose y el agua, cortada en el plano del corte
   ==================================================================== */
const SU = TE.suc, OV = TE.over, dS = DN[150], dO = DN[50];
{
  // el colador: una canasta de lámina perforada sobre la boca de la succión
  const F = FZ(SU.x, SU.y, 0), R = 165, z0 = PL.zf, z1 = z0 + 290;
  let holes = "";
  for (let q = 0; q < 40; q++) { const a = (q / 40) * TAU, n = [Math.cos(a), Math.sin(a), 0]; if (G.dot3(n, V3) > 0.12) holes += path3([[SU.x + (R + 0.5) * Math.cos(a), SU.y + (R + 0.5) * Math.sin(a), z0 + 12], [SU.x + (R + 0.5) * Math.cos(a), SU.y + (R + 0.5) * Math.sin(a), z1 - 12]]); }
  for (let q = 1; q < 7; q++) { const z = z0 + (q * (z1 - z0)) / 7; holes += path3(arcPts(R + 0.5, z, fS - TAU, fSL, 40, SU.x, SU.y)); }
  disc("strainer", F, z0, z1, R, {}, { n: 40, owner: "strainer", cls: "te-gal", extra: Ln(holes, { tone: "lo" }) });
  ANCH.COLADOR = [SU.x - 60, SU.y + R * 0.9, z0 + 130];
}
disc("over.sub", FZ(OV.x, OV.y, 0), PL.zf, PL.zw, dO.ro, {}, { owner: "over", cls: "te-pipe" });
{
  const y1 = yU - 0.5, sup = [[-B, -B], [B, -B], [B, y1], [-B, y1]].map(([x, y]) => [x, y, PL.zw]);
  const face = [[-B, PL.zf], [B, PL.zf], [B, PL.zw], [-B, PL.zw]].map(([x, z]) => [x, y1, z]);
  // las ondas de las gotas que caen
  let on = "";
  for (let i = 0; i < 46; i++) {
    const x = -1380 + rnd() * 2760, y = -500 + rnd() * 1880, r = 22 + rnd() * 34;
    on += path3(arcPts(r, PL.zw + 0.5, 0, TAU, 18, x, y));
  }
  const svg = `<g class="te-agua"><path class="te-agua-cara" d="${pth1(face.map(pr))}"/><path class="te-agua-sup" d="${pth1(sup.map(pr))}"/><path class="te-onda" d="${on}"/>` +
    Ln(path3([[-B, y1, PL.zw], [B, y1, PL.zw]]), { tone: "lo" }) + "</g>";
  put("water", [0, 0, (PL.zf + PL.zw) / 2], svg, [A.box([-B, -B, PL.zf], [B, y1, PL.zw])]);
}
disc("over.top", FZ(OV.x, OV.y, 0), PL.zw, OV.lip, dO.ro, {}, { owner: "over", cls: "te-pipe",
  extra: `<path class="te-bore" d="${pth1(arcPts(dO.ri, OV.lip + 0.3, 0, TAU, 24, OV.x, OV.y).slice(0, -1).map(pr))}"/>` });
ANCH.REBOSE = [OV.x, OV.y + dO.ro, OV.lip - 14];
{
  // el rebose baja por el fondo de la piscina y termina sobre un sumidero
  disc("over.down", FZ(OV.x, OV.y, 0), 235, PL.z0, dO.ro, {}, { owner: "over2", cls: "te-pipe" });
  const zc = TE.pad.h, a = 105, op = [[OV.x - 80, OV.y - 80], [OV.x + 80, OV.y - 80], [OV.x + 80, OV.y + 80], [OV.x - 80, OV.y + 80]].map(([x, y]) => [x, y, zc + 8.3]);
  let bars = ""; for (let q = 1; q < 6; q++) { const x = OV.x - 80 + (q * 160) / 6; bars += path3([[x, OV.y - 80, zc + 8.4], [x, OV.y + 80, zc + 8.4]]); }
  box("stand.drain0", [OV.x - a, OV.y - a, zc], [OV.x + a, OV.y + a, zc + 8], {}, { r: 4, steps: 2, cls: "te-cast", extra: `<path class="te-bore-dk" d="${pth1(op.map(pr))}"/>` + Ln(bars, { tone: "hi" }) + Ln(path3(op, true), { tone: "mid" }) });
}
{
  // la reposición: entra por el muro, sobre el agua, y termina en el aire, más arriba que el borde del rebose
  const M = TE.make, d = DN[25], Rb = 24, e = entry(Rb, d.ro);
  disc("make.down", FZ(M.x, M.y, 0), M.zOut, M.z - e, d.ro, {}, { owner: "make", cls: "te-pipe" });
  ball("make.elbow", [M.x, M.y, M.z], Rb, {}, { owner: "make", cls: "te-pipe" });
  disc("make.in", FXL(M.y, M.z), M.x + e, B, d.ro, {}, { owner: "make", cls: "te-pipe" });
  // el chorro que cae
  const zt = TE.make.zOut; let dr = "";
  for (let q = 0; q < 3; q++) dr += path3([[M.x + (q - 1) * 7, M.y + 4, zt - 4 - q * 6], [M.x + (q - 1) * 7, M.y + 4, PL.zw + 6]]);
  put("make.jet", [M.x, M.y, (zt + PL.zw) / 2], `<path class="te-lluvia" d="${dr}"/>`, [A.disc(FZ(M.x, M.y, 0), PL.zw + 2, zt - 1, 10)]);
  ANCH.AIRE_REP = [M.x, M.y, zt];
}

/* ====================================================================
   3 · la estructura y el casco: los ángulos de las esquinas sobre el muro de la piscina, las persianas de la entrada de
   aire en los otros tres costados, las paredes, las vigas del relleno y el techo con el hueco de la chimenea
   ==================================================================== */
{
  const a = TE.col.a, e = TE.col.t, z0 = PL.z1 + 12, z1 = ZD1, o = { owner: "casing", cls: "te-gal" };
  const leg = (name, x0, x1, y0, y1) => fp(name, F0, rect(x0, x1, y0, y1), z0, z1, {}, o);
  leg("col.br.x", XO, XO + e, -XO - e, -XO + a); leg("col.br.y", XO - a, XO, -XO - e, -XO);
  leg("col.bl.x", -XO - e, -XO, -XO - e, -XO + a); leg("col.bl.y", -XO, -XO + a, -XO - e, -XO);
  leg("col.fr.x", XO, XO + e, yC - a, yC); leg("col.fl.x", -XO - e, -XO, yC - a, yC);
  const plate = (name, x0, x1, y0, y1) => box(name, [x0, y0, PL.z1], [x1, y1, z0], {}, { ...o, extra: "" });
  plate("col.br.p", B + 5, PL.x - 8, -PL.x + 8, -B + 60); plate("col.fr.p", B + 5, PL.x - 8, yC - 150, yC);
  plate("col.bl.p", -PL.x + 8, -B - 5, -PL.x + 8, -B + 60); plate("col.fl.p", -PL.x + 8, -B - 5, yC - 150, yC);
}
{
  // las persianas: hojas inclinadas, con el borde de afuera más abajo; las de +x se ven por fuera y las demás, por dentro
  const L = TE.louv, z0 = PL.z1 + 14, LP = (zIn - z0) / L.n, o = { owner: "casing", cls: "te-gal" };
  const sec = (zb) => [[0, zb + LP - 5], [L.t, zb + LP - 5 + 1.5], [L.d + L.t, zb + LP - 5 - L.d + 1.5], [L.d, zb + LP - 5 - L.d]];
  const y0 = -XO + TE.col.a + 4, y1 = yC - TE.col.a - 4;
  box("right.dark", [B, y0, z0], [B + 30, y1, zIn], {}, { owner: "casing", cls: "te-dark" });
  for (let i = 0; i < L.n; i++) {
    const zb = z0 + i * LP;
    fp(`louv.b${i}`, { o: [0, -B - 6, 0], a: XD, u: [0, -1, 0], v: ZD3 }, sec(zb), y0, -y0, {}, o);
    fp(`louv.l${i}`, { o: [-B - 6, 0, 0], a: YD, u: [-1, 0, 0], v: ZD3 }, sec(zb), y0, y1, {}, o);
    fp(`louv.r${i}`, { o: [B + 32, 0, 0], a: YD, u: XD, v: ZD3 }, sec(zb), y0, y1, {}, o);
  }
  // las guías de las hojas, en sus extremos y a la mitad
  const ym = (y0 + y1) / 2;
  [[y0 - 5, y0], [ym - 3, ym + 3], [y1, y1 + 5]].forEach(([s0, s1], i) => {
    if (i !== 1) fp(`louv.rp${i}`, { o: [B + 32, 0, 0], a: YD, u: XD, v: ZD3 }, rect(0, L.d + L.t, z0, zIn), s0, s1, {}, o);
    if (i !== 1) fp(`louv.lp${i}`, { o: [-B - 6, 0, 0], a: YD, u: [-1, 0, 0], v: ZD3 }, rect(0, L.d + L.t, z0, zIn), s0, s1, {}, o);
  });
  fp("louv.bp0", { o: [0, -B - 6, 0], a: XD, u: [0, -1, 0], v: ZD3 }, rect(0, L.d + L.t, z0, zIn), y0 - 5, y0, {}, o);
  fp("louv.bp1", { o: [0, -B - 6, 0], a: XD, u: [0, -1, 0], v: ZD3 }, rect(0, L.d + L.t, z0, zIn), -y0, -y0 + 5, {}, o);
  ANCH.ENTRADA = [B + 32 + L.d * 0.5, -260, z0 + LP * 3.4];
}
const seamX = (x, y, z0, z1) => Ln(path3([[x - 5, y, z0], [x - 5, y, z1]]) + path3([[x + 5, y, z0], [x + 5, y, z1]]), { tone: "faint" });
const seamY = (x, y, z0, z1) => Ln(path3([[x, y - 5, z0], [x, y - 5, z1]]) + path3([[x, y + 5, z0], [x, y + 5, z1]]), { tone: "faint" }) +
  Dots(Array.from({ length: Math.floor((z1 - z0) / 260) }, (_, i) => at([x, y, z0 + 130 + i * 260])), { size: 0.45, tone: "lo" });
{
  const o = { owner: "casing", cls: "te-gal" };
  box("back", [-XO, -XO, zIn], [XO, -B, zDeck], {}, { ...o, extra: seamX(-500, -B + 0.5, zIn, zDeck) + seamX(500, -B + 0.5, zIn, zDeck) });
  box("left", [-XO, -B, zIn], [-B, yC, zDeck], {}, { ...o, extra: seamY(-B + 0.5, -500, zIn, zDeck) + seamY(-B + 0.5, 500, zIn, zDeck) + corteY([[-XO, zIn], [-B, zIn], [-B, zDeck], [-XO, zDeck]], "te-cut") });
  box("right", [B, -B, zIn], [XO, yC, zDeck], {}, { ...o, extra: seamY(XO + 0.5, -500, zIn, zDeck) + seamY(XO + 0.5, 500, zIn, zDeck) + corteY([[B, zIn], [XO, zIn], [XO, zDeck], [B, zDeck]], "te-cut") });
}
TE.beam.x.forEach((x, i) => {
  const { z0, z1, b, tf, tw } = TE.beam;
  const I = [[-b / 2, z0], [b / 2, z0], [b / 2, z0 + tf], [tw / 2, z0 + tf], [tw / 2, z1 - tf], [b / 2, z1 - tf], [b / 2, z1], [-b / 2, z1], [-b / 2, z1 - tf], [-tw / 2, z1 - tf], [-tw / 2, z0 + tf], [-b / 2, z0 + tf]].map(([u, v]) => [x + u, v]);
  fp(`beam${i}`, { o: [0, 0, 0], a: YD, u: XD, v: ZD3 }, I, -B, yC, {}, { owner: i === 0 || i === 3 ? "casing" : "beam", cls: "te-paint", extra: corteY(I, "te-cut") });
  if (i === 1) ANCH.VIGA = [x, yC, z0 + 40];
});

/* ====================================================================
   4 · el relleno: cuatro capas de paquetes, cada una girada 90°; de las tres de arriba falta el bloque de adelante a la
   derecha. La cara que muestra los cantos lleva los canales, en rombos; la que muestra una lámina, su corrugación
   ==================================================================== */
{
  const zT = FI.z0 + FI.h * FI.n, X1 = FI.x, Y1 = FI.y, N = FI.notch, p = FI.pitch;
  const gF = degrada("teG0", XD, [0, Y1], zT, FI.z0), gN = degrada("teG1", XD, [0, N.y], zT, FI.z0), gS = degrada("teG2", YD, [N.x, 0], zT, FI.z0);
  // el dibujo de una cara vertical: q(u, z) da el punto; u de a a b
  const cantos = (q, a, b, z0, z1) => {
    const m = 6, amp = p * 0.36; let d = "", joint = "";
    for (let j = 0, u = a + p / 2; u < b - p * 0.4; u += p, j++) d += path3(Array.from({ length: m + 1 }, (_, i) => q(u + ((i + j) % 2 ? amp : -amp), z1 - ((z1 - z0) * i) / m)));
    for (let u = Math.ceil((a + 80) / FI.pack) * FI.pack; u < b - 80; u += FI.pack) joint += path3([q(u, z0), q(u, z1)]);
    return Ln(d, { tone: "faint", className: "te-canto" }) + Ln(joint, { tone: "lo" });
  };
  const lamina = (q, a, b, z0, z1) => {
    const dx = (z1 - z0) * Math.tan(30 * D2R); let d = "";
    for (let u = a - dx + 25; u < b; u += 46) {
      const t0 = Math.max(0, (a - u) / dx), t1 = Math.min(1, (b - u) / dx);
      if (t1 - t0 > 0.02) d += path3([q(u + dx * t0, z0 + (z1 - z0) * t0), q(u + dx * t1, z0 + (z1 - z0) * t1)]);
    }
    return Ln(d, { tone: "faint", className: "te-canto" });
  };
  const tinte = (pts, id) => `<path fill="url(#${id})" class="te-tinte" d="${pth1(pts.map(pr))}"/>`;
  function bloque(name, x0, x1, y1, i, idF, { tapa = null, clsTapa = "te-tapa-w" } = {}) {
    const z1 = zT - i * FI.h, z0 = z1 - FI.h, enX = i % 2 === 0;      // enX: láminas en planos x = constante
    const qF = (u, z) => [u, y1, z], qS = (u, z) => [x1, u, z];
    let ex = tinte([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], idF) + (enX ? cantos : lamina)(qF, x0, x1, z0, z1);
    ex += tinte([[x1, -Y1, z0], [x1, y1, z0], [x1, y1, z1], [x1, -Y1, z1]], "teG2") + (enX ? lamina : cantos)(qS, -Y1, y1, z0, z1);
    if (tapa) {
      const [a0, a1, b0, b1] = tapa; let d = "";
      if (enX) for (let u = a0 + p / 2; u < a1; u += p) d += path3([[u, b0, z1], [u, b1, z1]]);
      else for (let u = b0 + p / 2; u < b1; u += p) d += path3([[a0, u, z1], [a1, u, z1]]);
      ex += `<path class="${clsTapa}" d="${pth1([[a0, b0, z1], [a1, b0, z1], [a1, b1, z1], [a0, b1, z1]].map(pr))}"/>` + Ln(d, { tone: "faint", className: "te-canto" });
    }
    ex += Ln(path3([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], true) + path3([[x1, y1, z0], [x1, -Y1, z0], [x1, -Y1, z1], [x1, y1, z1]]), { tone: "mid" });
    box(name, [x0, -Y1, z0], [x1, y1, z1], {}, { owner: "fill", cls: "te-pvc", extra: ex });
  }
  for (let i = FI.n - 1; i >= 0; i--) {
    if (i === FI.n - 1) bloque(`fill${i}`, -X1, X1, Y1, i, "teG0", { tapa: [N.x, X1, N.y, Y1], clsTapa: "te-tapa-c" });
    else {
      bloque(`fill${i}.b`, N.x, X1, N.y, i, "teG1", i === 0 ? { tapa: [N.x, X1, -Y1, N.y] } : {});
      bloque(`fill${i}.a`, -X1, N.x, Y1, i, "teG0", i === 0 ? { tapa: [-X1, N.x, -Y1, Y1] } : {});
    }
  }
  void gF; void gN; void gS;
  ANCH.RELLENO = [-800, Y1, zT - FI.h * 1.5];
  ANCH.CAPA = [N.x, 1000, zT - FI.h * 1.5];
}
{
  // la lluvia entre el relleno y la piscina: cortinas de trazos en varios planos
  [-1200, -750, -300, 150, 600, 1180, 1440].forEach((y, i) => {
    let d = "";
    for (let q = 0; q < 95; q++) {
      const x = -1470 + rnd() * 2940, z = PL.zw + 75 + rnd() * (TE.beam.z0 - PL.zw - 85), l = 40 + rnd() * 35;
      if (y > 1250 && x > 860) continue;                          // delante del rebose y la reposición, nada
      d += path3([[x, y, z], [x, y, z - l]]);
    }
    put(`rain${i}`, [0, y, 1800], `<path class="te-lluvia" d="${d}"/>`, [A.box([-1480, y - 4, PL.zw + 30], [y > 1250 ? 860 : 1480, y + 4, TE.beam.z0 - 6])]);
  });
}

/* ====================================================================
   5 · el distribuidor: el cabezal por el centro, los ramales a los dos lados con sus boquillas, y el rocío de agua tibia
   ==================================================================== */
{
  const zc = DI.z, dH = DN[150], dR = DN[50], hdr = A.disc(FXL(0, zc), DI.xEnd, B, dH.ro);
  const cone = (x, y, name) => {
    const zE = FI.z0 + FI.h * FI.n + 4, z0 = DI.zTip, h = z0 - zE, R = DI.rCono;
    let d = "";
    for (let m = 0; m < 46; m++) {
      const s = 10 + rnd() * (h - 14), rr = (16 + (R - 16) * (s / h)) * Math.sqrt(rnd()), aa = rnd() * TAU, q = at([x + rr * Math.cos(aa), y + rr * Math.sin(aa), z0 - s]);
      d += `<circle cx="${r10(q[0])}" cy="${r10(q[1])}" r=".6"/>`;
    }
    put(name, [x, y, (z0 + zE) / 2], `<g class="te-gota">${d}</g>`, [A.solid({ o: [x, y, z0], a: [0, 0, -1], u: XD, v: YD }, [[2, 0], [2, 12], [h, R], [h, 0]])]);
  };
  const branch = (i, x, sg) => {
    // el ramal: una rama de 2 in soldada al cabezal, con su tapón y dos boquillas
    const F = { o: [x, 0, zc], a: [0, sg, 0], u: ZD3, v: XD }, n = `br${i}${sg > 0 ? "f" : "b"}`;
    saddle(`dist.${n}`, F, dR.ro, (t) => G.saddleStart(dH.ro, dR.ro, t), DI.yEnd, {}, { owner: "dist", cls: "te-pipe", hosts: [hdr] });
    disc(`dist.${n}.cap`, F, DI.yEnd, DI.yEnd + 16, dR.ro + 5, {}, { owner: "dist", cls: "te-pipe" });
    DI.ys.forEach((yy, q) => {
      const y = sg * yy, zb = zc - dR.ro + 3;
      disc(`dist.${n}.noz${q}`, FZ(x, y, 0), zb - 22, zb, 15, {}, { owner: "dist", cls: "te-noz", n: 12 });
      disc(`dist.${n}.tip${q}`, FZ(x, y, 0), DI.zTip, zb - 22, 27, {}, { owner: "dist", cls: "te-noz", n: 14 });
      cone(x, y, `spray.${n}.${q}`);
    });
  };
  DI.xs.forEach((x, i) => branch(i, x, -1));
  disc("dist.main", FXL(0, zc), DI.xEnd, B, dH.ro, {}, { owner: "dist", cls: "te-pipe" });
  disc("dist.cap", FXL(0, zc), DI.xEnd - 18, DI.xEnd, dH.ro, {}, { owner: "dist", cls: "te-pipe" });
  // el apoyo del extremo: una ménsula en la pared de −x
  box("dist.rest", [-B, -70, zc - dH.ro - 40], [DI.xEnd + 90, 70, zc - dH.ro], {}, { owner: "casing", cls: "te-gal" });
  DI.xs.forEach((x, i) => branch(i, x, 1));
  ANCH.DISTRIBUIDOR = [DI.xs[1] + dR.ro * 0.6, 1335, zc + dR.ro * 0.5];
  ANCH.BOQUILLA = [DI.xs[0], DI.ys[1] + 20, DI.zTip + 12];
}

/* ====================================================================
   6 · los eliminadores de gotas: láminas en zigzag de lado a lado, sobre ángulos en las paredes
   ==================================================================== */
{
  const E = TE.elim, y1 = yC - 8, h = (E.z1 - E.z0) / 4;
  box("elim.supB", [-B, -B, E.z0 - 45], [B, -B + 45, E.z0], {}, { owner: "elim", cls: "te-gal" });
  box("elim.supL", [-B, -B + 45, E.z0 - 45], [-B + 45, yC, E.z0], {}, { owner: "elim", cls: "te-gal" });
  box("elim.supR", [B - 45, -B + 45, E.z0 - 45], [B, yC, E.z0], {}, { owner: "elim", cls: "te-gal" });
  let zig = "", tops = "";
  for (let x = -B + E.pitch * 0.6; x < B - 20; x += E.pitch) {
    zig += path3([0, 1, 2, 3, 4].map((j) => [x + (j % 2 ? 17 : 0), y1, E.z1 - j * h]));
    tops += path3([[x, -B, E.z1], [x, y1, E.z1]]);
  }
  box("elim", [-B, -B, E.z0], [B, y1, E.z1], {}, { owner: "elim", cls: "te-pvc", extra: Ln(zig, { tone: "lo" }) + Ln(tops, { tone: "faint" }) });
  ANCH.ELIMINADORES = [-1060, 780, E.z1];
}

/* ====================================================================
   7 · el techo, la chimenea, el ventilador axial de cuatro aspas, la malla y el motor por fuera, con la correa en su guarda
   ==================================================================== */
const ST = TE.stack, FA = TE.fan, MO = TE.motor, zS0 = ZD1, zS1 = ST.z1, mC = pol(MO.r, MO.deg);
{
  const outer = [[-XO, -XO, ZD1], [XO, -XO, ZD1], [XO, yC, ZD1], [-XO, yC, ZD1]];
  const hole = arcPts(ST.r, ZD1, 0, TAU, 96).slice(0, -1).reverse();
  const right = flatFace([[XO, -XO, zDeck], [XO, yC, zDeck], [XO, yC, ZD1], [XO, -XO, ZD1]], XD, "te-gal");
  const seams = Ln([-1100, 1100].map((x) => path3([[x, -XO, ZD1 + 0.3], [x, yC, ZD1 + 0.3]])).join(""), { tone: "faint" });
  const svg = right + flatFace(outer, ZD3, "te-gal", [hole]) + seams + Ln(path3(arcPts(ST.r, ZD1 + 0.3, 0, TAU, 96)), { tone: "lo" }) +
    corteY([[-XO, zDeck], [XO, zDeck], [XO, ZD1], [-XO, ZD1]], "te-cut") + Ln(path3(outer, true) + path3([[XO, yC, zDeck], [XO, -XO, zDeck]]), { tone: "mid" });
  put("deck", [0, 0, zDeck], svg, [record(A.prism(F0, rect(-XO, XO, -XO, yC), zDeck, ZD1, { name: "deck", owner: "casing", cut: [A.disc(F0, zDeck - 10, ZD1 + 10, ST.r)] }))]);
}
{
  const rI = ST.r, rO = ST.r + ST.tw;
  const inner = liso("teG3", cylP(rI, zS0, zS1), cylN(-1), fSL, fS, 96);
  put("stack.back", [-rI * HV[0], -rI * HV[1], (zS0 + zS1) / 2], inner, [record(A.prism(F0, sector(rI, rO, fSL, fS, 48), zS0, zS1, { name: "stack.back", owner: "fan" }))]);
  fp("stack.flBb", F0, sector(rO, rI + 65, fSL, fS, 48), zS0, zS0 + 8, {}, { owner: "fan", cls: "te-gal" });
  // el puente y el cojinete del ventilador, el cubo y las cuatro aspas
  const zb0 = zS0 + 60, zb1 = zb0 + 90;
  fp("fan.bridge", { o: [0, 0, 0], a: XD, u: YD, v: ZD3 }, rect(-45, 45, zb0, zb1), -ST.r + 1.2, ST.r - 1.2, {}, { owner: "fan", cls: "te-paint" });
  disc("fan.shaft", F0, zb1, FA.z, 36, {}, { owner: "fan", cls: "te-gal" });
  disc("fan.hub", F0, FA.z, FA.z + FA.hubH, FA.hub, {}, { owner: "fan", cls: "te-cast", extra: Dots(G.dotsOf(F0, FA.z + FA.hubH, FA.hub * 0.62, 8, P, { all: true }), { size: 0.5 }) });
  const zc = FA.z + FA.hubH / 2, pt = FA.pitch * D2R, c = FA.chord;
  const sec = [[-c / 2, -2], [c / 2, -FA.t / 2], [c / 2, 0], [c * 0.25, FA.t * 0.6], [-c * 0.3, FA.t * 0.55], [-c / 2, 0]];
  for (let q = 0; q < FA.n; q++) {
    const deg = 28 + (360 * q) / FA.n, a = radial(deg), tg = tangent(deg), u = G.add3(G.mul3(tg, Math.cos(pt)), G.mul3(ZD3, Math.sin(pt)));
    fp(`fan.blade${q}`, { o: [0, 0, zc], a, u, v: G.unit3(G.cross3(a, u)) }, sec, FA.hub - 6, FA.tip, {}, { owner: "fan", cls: "te-blade" });
  }
  ANCH.VENTILADOR = G.add3(pol(FA.tip * 0.62, 208, zc), [0, 0, 6]);
  const svg = liso("teG4", cylP(rO, zS0, zS1), cylN(1), fS - TAU, fSL, 120) +
    Ln([fS, fSL].map((f) => path3([[rO * Math.cos(f), rO * Math.sin(f), zS0], [rO * Math.cos(f), rO * Math.sin(f), zS1]])).join(""), { tone: "mid" });
  put("stack.front", [rO * HV[0], rO * HV[1], (zS0 + zS1) / 2], svg, [record(A.prism(F0, sector(rI, rO, fS - TAU, fSL, 48), zS0, zS1, { name: "stack.front", owner: "fan" }))]);
  fp("stack.flBf", F0, sector(rO, rI + 65, fS - TAU, fSL, 48), zS0, zS0 + 8, {}, { owner: "fan", cls: "te-gal", extra: Dots(Array.from({ length: 24 }, (_, q) => (q * 15 + 7.5) * D2R).filter((t) => t > fS - TAU + 0.05 && t < fSL - 0.05).map((t) => at([(rI + 40) * Math.cos(t), (rI + 40) * Math.sin(t), zS0 + 8.3])), { size: 0.45 }) });
  ring("stack.flT", rI, rI + ST.fl, zS1 - ST.ft, zS1, "te-gal", { owner: "fan" });
  ANCH.CHIMENEA = [rO * Math.cos(fSL - 0.5), rO * Math.sin(fSL - 0.5), zS0 + (zS1 - zS0) * 0.45];
  // la malla: un aro de pletina, alambres en círculos y ocho radios
  const rr0 = 180, rr1 = ST.r + 42;
  ring("guard.rim", ST.r + 10, rr1, zS1, zS1 + 6, "te-gal", { owner: "fan" });
  let wires = "";
  for (const r of [rr0, 325, 470, 615, 760]) wires += path3(arcPts(r, zS1 + 4, 0, TAU, 96));
  for (let q = 0; q < 8; q++) { const d = 22.5 + q * 45; wires += path3([pol(rr0, d, zS1 + 4), pol(ST.r + 10, d, zS1 + 4)]); }
  put("guard", [0, 0, zS1 + 4], Ln(wires, { tone: "mid", className: "te-malla" }), [A.disc(F0, zS1 + 2, zS1 + 6, ST.r + 10)]);
}
{
  const own = "fan", Fg = { o: [0, 0, MO.zBelt], a: radial(MO.deg), u: tangent(MO.deg), v: ZD3 }, sOut = MO.r + 130, gh = 50;
  fp("motor.post", { ...Fg, o: [0, 0, 0] }, rect(-90, 90, ZD1, MO.zBelt - gh), MO.r - 60, sOut - 20, {}, { owner: own, cls: "te-paint" });
  fp("motor.guard", Fg, rect(-105, 105, -gh, gh), ST.r - 6, sOut, {}, { owner: own, cls: "te-yel" });
  fp("motor.plate", Fg, rect(-140, 140, gh, gh + 15), MO.r - 140, sOut, {}, { owner: own, cls: "te-paint" });
  const z0 = MO.zBelt + gh + 15, z1 = z0 + MO.L, Fm = FZ(mC[0], mC[1], 0);
  let fins = "";
  for (let q = 0; q < 30; q++) { const a = (q / 30) * TAU, n3 = [Math.cos(a), Math.sin(a), 0]; if (G.dot3(n3, V3) > 0.12) fins += path3([[mC[0] + (MO.R + 0.4) * n3[0], mC[1] + (MO.R + 0.4) * n3[1], z0 + 24], [mC[0] + (MO.R + 0.4) * n3[0], mC[1] + (MO.R + 0.4) * n3[1], z1 - 20]]); }
  disc("motor.flange", Fm, z0, z0 + 24, MO.R + 20, {}, { owner: own, cls: "te-motor" });
  disc("motor.body", Fm, z0 + 24, z1 - 20, MO.R, {}, { owner: own, cls: "te-motor", extra: Ln(fins, { tone: "faint" }) });
  disc("motor.cowl", Fm, z1 - 20, z1 + 35, MO.R - 8, {}, { owner: own, cls: "te-motor", extra: Dots(G.dotsOf(Fm, z1 + 35, (MO.R - 8) * 0.55, 10, P, { all: true }), { size: 0.5 }) });
  const hv = Math.atan2(HV[1], HV[0]) / D2R, Fb = { o: [mC[0], mC[1], 0], a: radial(hv), u: tangent(hv), v: ZD3 };
  fp("motor.tbox", Fb, rect(-52, 52, z0 + 170, z0 + 275), MO.R - 6, MO.R + 56, {}, { owner: own, cls: "te-motor" });
  ANCH.MOTOR = G.add3([mC[0], mC[1], z0 + 315], G.mul3(HV, MO.R));
}

/* ====================================================================
   8 · el costado de +x por fuera: la puerta de inspección a la altura del distribuidor, la placa y la escalera al techo
   ==================================================================== */
{
  const y0 = -560, y1 = -120, z0 = 4480, z1 = 5240, zm = (z0 + z1) / 2, o = { owner: "casing" };
  box("door", [XO, y0, z0], [XO + 8, y1, z1], {}, { ...o, cls: "te-gal", r: 8, steps: 2, bevel: 0.6 });
  [z0 + 110, z1 - 110].forEach((z, i) => disc(`door.hinge${i}`, FZ(XO + 14, y0 - 3, 0), z - 45, z + 45, 11, {}, { ...o, cls: "te-cast", n: 14 }));
  fp("door.handle", { o: [XO + 8, y1 - 60, zm], a: XD, u: YD, v: ZD3 }, rect(-13, 13, -70, 70), 0, 16, {}, { ...o, cls: "te-cast" });
  const yp0 = 720, yp1 = 1060, zp0 = 4760, zp1 = 4930;
  box("plate", [XO, yp0, zp0], [XO + 4, yp1, zp1], {}, { ...o, cls: "te-gal", r: 4, extra: Ln([0.3, 0.5, 0.7].map((f) => path3([[XO + 4.3, yp1 - 40, zp0 + (zp1 - zp0) * f], [XO + 4.3, yp0 + 40, zp0 + (zp1 - zp0) * f]])).join(""), { tone: "lo", free: true }) });
  // la escalera: dos largueros que pasan el techo y vuelven a él, con sus peldaños y sus ménsulas a la pared
  const L = TE.lad, r = 20, xb = 1360, rail = (y) => G.fillet([[L.x, y, L.z0], [L.x, y, L.z1], [xb, y, L.z1], [xb, y, ZD1]], 120, 8);
  [2420, 3500, 4580, 5480].forEach((z, i) => [L.y0, L.y1].forEach((y, j) => box(`lad.arm${i}${j}`, [XO, y - 12, z - 25], [L.x - r, y + 12, z + 25], {}, { owner: "ladder", cls: "te-paint", r: 0.4 })));
  [L.y0, L.y1].forEach((y, i) => box(`stand.lad${i}`, [L.x - 60, y - 45, 0], [L.x + 60, y + 45, L.z0], {}, { cls: "te-paint", r: 2, ground: true }));
  tubeItems("lad.rail0", rail(L.y0), r, { cls: "te-paint", owner: "ladder" });
  for (let z = L.z0 + 120, i = 0; z < L.z1 - 700; z += 300, i++) disc(`lad.rung${i}`, FYL(L.x, z), L.y0 + r, L.y1 - r, 11, {}, { owner: "ladder", cls: "te-paint", n: 12 });
  tubeItems("lad.rail1", rail(L.y1), r, { cls: "te-paint", owner: "ladder" });
}

/* ====================================================================
   9 · las tuberías: el agua tibia que vuelve de los equipos, la purga, la reposición, la succión, la bomba y el agua fría
   ==================================================================== */
// una válvula de mariposa entre bridas: el cuerpo, el cuello, la placa y la palanca; F.a es el sentido del flujo
function mariposa(name, F, s0, d, { stem = ZD3, owner = name, lever = 250 } = {}) {
  const w = 56, r = d.bc + 6, c = G.add3(F.o, G.mul3(F.a, s0 + w / 2)), FS = { o: c, a: stem, u: G.unit3(G.cross3(stem, F.a)), v: F.a };
  disc(`${name}.body`, F, s0, s0 + w, r, {}, { owner, cls: "te-pump" });
  disc(`${name}.neck`, FS, Math.sqrt(r * r - 22 * 22) - 2, r + 80, 22, {}, { owner, cls: "te-pump" });
  disc(`${name}.plate`, FS, r + 80, r + 90, 48, {}, { owner, cls: "te-cast" });
  const u = F.a, o = G.add3(c, G.mul3(stem, r + 90));
  fp(`${name}.lever`, { o, a: u, u: stem, v: G.unit3(G.cross3(u, stem)) }, rect(0, 10, -13, 13), -24, lever, {}, { owner, cls: "te-lever" });
  return { s1: s0 + w, top: G.add3(o, G.mul3(u, lever * 0.5)) };
}
const brida = (name, F, s, d, owner, cara = false) => disc(name, F, s, s + d.ft, d.fl, {}, { owner, cls: "te-cast", ...(cara ? { extra: Dots(G.dotsOf(F, s + d.ft, d.bc, d.nb, P, { all: true, phase: PI / d.nb }), { size: 0.45 }) } : {}) });
{
  // el agua tibia: de la red al cabezal del distribuidor, por la pared; la ménsula la carga y la purga sale de abajo
  const d = DN[150], F = FXL(TE.ret.y, DI.z), xf = XO + 95;
  disc("ret.stub", F, XO, xf, d.ro, {}, { owner: "ret", cls: "te-line" });
  brida("ret.f0", F, xf, d, "ret"); brida("ret.f1", F, xf + d.ft, d, "ret", true);
  fp("ret.knee", { o: [0, 0, 0], a: YD, u: XD, v: ZD3 }, [[XO, DI.z - d.fl - 25], [XO + 360, DI.z - d.fl - 25], [XO + 360, DI.z - d.fl - 45], [XO, DI.z - d.fl - 330]], -8, 8, {}, { owner: "ret", cls: "te-paint" });
  box("ret.shoe", [XO + 260, -60, DI.z - d.fl - 25], [XO + 360, 60, DI.z - d.ro], {}, { owner: "ret", cls: "te-paint" });
  disc("ret.pipe", F, xf + 2 * d.ft, TE.ret.xEnd, d.ro, {}, { owner: "ret", cls: "te-line" });
  ANCH.TIBIA_END = lineEnd("ret.end", F, TE.ret.xEnd, d, "ret");
  ANCH.TIBIA = [TE.ret.xEnd - 160, d.ro * 0.6, DI.z + d.ro * 0.6];
  // la purga: una rama de 1 in por debajo, con su válvula, hasta un embudo sobre el desagüe
  const b = DN[25], Fp = { o: [TE.purge.x, 0, DI.z], a: [0, 0, -1], u: XD, v: [0, -1, 0] }, sv = DI.z - 1480;
  saddle("bleed.p0", Fp, b.ro, (t) => G.saddleStart(d.ro, b.ro, t), sv, {}, { owner: "bleed", cls: "te-pipe", hosts: [A.disc(F, xf, TE.ret.xEnd, d.ro)] });
  const v = ballValve("bleed.valve", Fp, sv, b, { owner: "bleed.valve", stem: [0, 1, 0], lever: 120 });
  disc("bleed.p1", Fp, v.s1, DI.z - 330, b.ro, {}, { owner: "bleed.valve", cls: "te-pipe" });
  [[3300, 0], [2480, 1]].forEach(([z, i]) => { box(`bleed.arm${i}`, [XO, -12, z - 12], [TE.purge.x - b.ro, 12, z + 12], {}, { owner: "bleed", cls: "te-paint" }); });
  const Ft = FZ(TE.purge.x, 0, 0);
  box("stand.drain1", [TE.purge.x - 130, -130, 0], [TE.purge.x + 130, 130, 60], {}, { r: 4, steps: 2, cls: "te-conc", ground: true });
  disc("bleed.drain", Ft, 60, 150, 26, {}, { owner: "bleed.tundish", cls: "te-pipe" });
  const mouth = arcPts(78, 300.3, 0, TAU, 40, TE.purge.x, 0).slice(0, -1).map(pr);
  turned("bleed.tundish", Ft, [[150, 28], [190, 32], [285, 88], [300, 90]], {}, { owner: "bleed.tundish", cls: "te-gal", extra: `<path class="te-bore-dk" d="${pth1(mouth)}"/>` + Ln(pth1(mouth), { tone: "lo" }) });
  ANCH.PURGA = [TE.purge.x + 8, 14, 1840];
}
{
  // la reposición por fuera del muro, con su válvula
  const M = TE.make, d = DN[25], F = FXL(M.y, M.z), x0 = PL.x;
  disc("make.stub", F, x0, x0 + 50, d.ro, {}, { owner: "make.out", cls: "te-line" });
  brida("make.f0", F, x0 + 50, d, "make.out");
  const v = ballValve("make.valve", F, x0 + 50 + d.ft, d, { owner: "make.out", lever: 120 });
  brida("make.f1", F, v.s1, d, "make.out");
  disc("make.pipe", F, v.s1 + d.ft, v.s1 + 110, d.ro, {}, { owner: "make.out", cls: "te-line" });
  ANCH.REPOSICION = [v.s1 + 60, M.y + d.ro * 0.6, M.z + d.ro * 0.6];
  ANCH.REPOSICION_END = lineEnd("make.end", F, v.s1 + 110, d, "make.out");
}
{
  // la succión: baja por el fondo de la piscina, sale por debajo y llega a la bomba por su válvula
  const d = DN[150], PU = TE.pump, F = FXL(PU.y, PU.z), x0 = 1790;
  tubeItems("suc.line", G.fillet([[SU.x, SU.y, PL.z0], [SU.x, SU.y, PU.z], [x0, PU.y, PU.z]], SU.R, 10, { P, tube: d.ro }), d.ro, { cls: "te-line", owner: "suc.line" });
  brida("suc.f0", F, x0, d, "suc");
  const v = mariposa("suc.valve", F, x0 + d.ft, d, { owner: "suc" });
  brida("suc.f1", F, v.s1, d, "suc");
  const xs = 2210;
  disc("suc.spool", F, v.s1 + d.ft, xs, d.ro, {}, { owner: "suc", cls: "te-line" });
  brida("suc.f2", F, xs, d, "suc");
  box("stand.pump", [1960, PU.y - 330, 0], [3270, PU.y + 330, TE.pad.h], {}, { r: 5, steps: 2, bevel: 0.5, cls: "te-conc", ground: true });
  box("suc.post", [2060, PU.y - 45, TE.pad.h], [2110, PU.y + 45, PU.z - d.ro + 2], {}, { owner: "suc", cls: "te-paint", r: 2 });
  // la bomba: la voluta, la linterna, el motor y su tapa
  const xf = xs + d.ft, xV = xf + d.ft + 90, xC = xV + PU.W / 2, own = "pump";
  disc("pump.sfl", F, xf, xf + d.ft, d.fl, {}, { owner: own, cls: "te-pump" });
  disc("pump.snz", F, xf + d.ft, xV + 4, d.ro + 8, {}, { owner: own, cls: "te-pump" });
  const vol = [[xV, 100], [xV + 6, PU.R - 24], [xV + 18, PU.R, 1], [xV + PU.W - 18, PU.R, 1], [xV + PU.W - 6, PU.R - 24], [xV + PU.W, 110]];
  turned("pump.volute", F, vol, {}, { owner: own, cls: "te-pump" });
  const dD = DN[100], zD = PU.z + PU.R + 100, Fd = { o: [xC, PU.y, PU.z], a: ZD3, u: YD, v: XD }, Fv = FZ(xC, PU.y, 0);
  saddle("pump.dnz", Fd, dD.ro + 6, (t) => G.saddleStart(PU.R, dD.ro + 6, t), zD - dD.ft - PU.z, {}, { owner: own, cls: "te-pump", hosts: [A.solid(F, vol.map(([s, r]) => [s, r]))] });
  disc("pump.dfl", Fv, zD - dD.ft, zD, dD.fl, {}, { owner: own, cls: "te-pump" });
  const xa = xV + PU.W, mr = 135, ml = 400;
  disc("pump.lantern", F, xa, xa + 70, 105, {}, { owner: own, cls: "te-pump" });
  let fins = "";
  for (let q = 0; q < 28; q++) { const g = (q / 28) * TAU, n3 = [0, Math.cos(g), Math.sin(g)]; if (G.dot3(n3, V3) > 0.15) fins += path3([[xa + 70, PU.y + (mr + 0.4) * n3[1], PU.z + (mr + 0.4) * n3[2]], [xa + 70 + ml, PU.y + (mr + 0.4) * n3[1], PU.z + (mr + 0.4) * n3[2]]]); }
  disc("pump.motor", F, xa + 70, xa + 70 + ml, mr, {}, { owner: own, cls: "te-motor", extra: Ln(fins, { tone: "faint" }) });
  disc("pump.cowl", F, xa + 70 + ml, xa + 135 + ml, mr - 9, {}, { owner: own, cls: "te-motor" });
  fp("pump.tbox", { o: [0, PU.y, PU.z], a: XD, u: YD, v: ZD3 }, rect(-52, 52, mr - 1, mr + 72), xa + 190, xa + 310, {}, { owner: own, cls: "te-motor" });
  box("pump.base", [xV - 60, PU.y - 200, TE.pad.h], [xa + 520, PU.y + 200, TE.pad.h + 35], {}, { owner: own, cls: "te-paint", r: 3 });
  box("pump.foot0", [xC - 34, PU.y - 90, TE.pad.h + 35], [xC + 34, PU.y + 90, PU.z - PU.R + 4], {}, { owner: own, cls: "te-pump", r: 2 });
  [xa + 130, xa + 350].forEach((x, i) => box(`pump.foot${i + 1}`, [x, PU.y - 115, TE.pad.h + 35], [x + 75, PU.y + 115, PU.z - mr + 4], {}, { owner: own, cls: "te-motor", r: 2 }));
  ANCH.BOMBA = G.add3([xC, PU.y, PU.z], G.mul3(HV, PU.R));
  // la descarga: la ampliación de 4 a 6 in, la retención, la válvula y el agua fría hacia los equipos
  const c = "cold";
  disc("cold.f0", Fv, zD, zD + dD.ft, dD.fl, {}, { owner: c, cls: "te-cast" });
  const zr = zD + dD.ft + 140;
  turned("cold.red", Fv, [[zD + dD.ft, dD.ro], [zD + dD.ft + 14, dD.ro], [zr - 14, d.ro], [zr, d.ro]], {}, { owner: c, cls: "te-line" });
  brida("cold.f1", Fv, zr, d, c);
  disc("cold.check", Fv, zr + d.ft, zr + d.ft + 98, d.bc + 2, {}, { owner: c, cls: "te-pump" });
  const w = mariposa("cold.valve", Fv, zr + d.ft + 98, d, { owner: c, stem: [0, 1, 0], lever: 230 });
  brida("cold.f2", Fv, w.s1, d, c, true);
  const zh = 1560, xE = 3420;
  tubeItems("cold.line", G.fillet([[xC, PU.y, w.s1 + d.ft], [xC, PU.y, zh], [xE, PU.y, zh]], 229, 10, { P, tube: d.ro }), d.ro, { cls: "te-line", owner: "cold.line", touch: ["cold.shoe", "cold.post"] });
  ANCH.FRIA_END = lineEnd("cold.end", FXL(PU.y, zh), xE, d, c);
  ANCH.FRIA = [xE - 200, PU.y + d.ro * 0.6, zh + d.ro * 0.6];
  // el apoyo de la línea fría: un puntal desde la losa de la bomba
  disc("cold.post", FZ(3170, PU.y, 0), TE.pad.h, zh - d.ro - 12, 30, {}, { owner: "cold.post", cls: "te-paint" });
  box("cold.shoe", [3110, PU.y - 70, zh - d.ro - 12], [3230, PU.y + 70, zh - d.ro], {}, { owner: "cold.post", cls: "te-paint" });
}

/* ====================================================================
   10 · las flechas: el aire, blanco, que entra por las persianas, sube por el relleno contra el agua y sale por la
   chimenea; el agua, en los tonos caliente y frío
   ==================================================================== */
{
  const yA = yC + 34;
  arrow("air.in0", [[2330, 900, 1960], [XO + 130, 900, 1900]]);
  arrow("air.in1", [[2330, -300, 1960], [XO + 130, -300, 1900]]);
  const top = 5400;
  arrow("air.up0", [[-1960, yA, 2030], [-1600, yA, 1930], [-1270, yA, 2060], [-1120, yA, 2600], [-1090, yA, 3500], [-1040, yA, 4600], [-760, yA, top]]);
  arrow("air.up1", [[-250, yA, 1720], [-430, yA, 2200], [-460, yA, 3000], [-450, yA, 4000], [-410, yA, 4700], [-330, yA, top + 20]]);
  arrow("air.up2", [[1440, yA, 1880], [1150, yA, 2060], [1010, yA, 2600], [980, yA, 3500], [900, yA, 4600], [600, yA, top]]);
  arrow("air.out0", [[-300, -140, zS1 + 45], [-380, -160, zS1 + 260], [-470, -180, zS1 + 500]]);
  arrow("air.out1", [[60, -60, zS1 + 45], [60, -60, zS1 + 290], [70, -60, zS1 + 560]]);
  arrow("air.out2", [[380, -260, zS1 + 45], [460, -290, zS1 + 260], [560, -320, zS1 + 500]]);
  // el agua: tibia, de las boquillas al relleno; fría, del relleno a la piscina
  const wt = { cls: "te-tibia", w: 4.6, h: 9 }, wf = { cls: "te-fria", w: 4.6, h: 9 };
  arrow("w.t0", [[-740, yA, 4190], [-740, yA, 3800]], wt); arrow("w.t1", [[-180, yA, 4190], [-180, yA, 3800]], wt);
  arrow("w.f0", [[-740, yA, 2210], [-740, yA, 1500]], wf); arrow("w.f1", [[330, yA, 2210], [330, yA, 1500]], wf);
  // en las tuberías: la que llega y la que se va
  arrow("w.in", [[2900, 0, DI.z + 190], [2280, 0, DI.z + 190]], wt);
  arrow("w.out", [[2860, TE.pump.y, 1560 + 190], [3420, TE.pump.y, 1560 + 190]], wf);
}

/* ---------- la persona de referencia: 1,75 m, de pie a la izquierda, junto a la entrada de aire (../persona.mjs) ---------- */
{
  const PS = process.env.TE_PER ? Object.fromEntries(["x", "y", "rumbo"].map((kk, i) => [kk, Number(process.env.TE_PER.split(",")[i])])) : TE.persona;
  const per = personaDePie({ P, pie: [PS.x, PS.y, 0], rumbo: PS.rumbo, mm: 1, adelante: "izq" });
  per.shapes.forEach(record);
  put("persona", per.ref, per.svg, per.shapes);
  ANCH.PERSONA = per.anclas.PECHO;
}
}

/* ====================================================================
   El círculo (--detalle): dos láminas del relleno cortadas por el plano y = 0, con la película de agua en sus dos caras,
   que baja, y el aire que sube entre ellas. La película y la lámina van exageradas; la separación y la onda, no
   ==================================================================== */
function detalle() {
  const { gap, lam, film, amp, onda, prof, r } = DT, zL = r + 5, F = { o: [0, 0, 0], a: YD, u: XD, v: ZD3 };
  const f = (z) => amp * Math.sin((TAU * z) / onda), n = 96;
  const zs = Array.from({ length: n + 1 }, (_, i) => zL - (2 * zL * i) / n);
  const franja = (a, b) => [...zs.map((z) => [a + f(z), z]), ...zs.slice().reverse().map((z) => [b + f(z), z])];
  const cara = (pts, cls) => `<path class="${cls}" d="${pth1(pts.map(([x, z]) => pr([x, 0, z])))}"/>` + Ln(path3(pts.map(([x, z]) => [x, 0, z]), true), { tone: "mid" });
  // en la cara de la película que mira al canal, las estelas del agua que baja
  const estelas = (x) => { let d = ""; for (let y = -prof + 3; y < -1; y += 4.2) { let c = []; const z0 = zL, z1 = -zL; for (let z = z0; z > z1; z -= 0.8) c.push([x + f(z) + 0.02, y + 0.35 * Math.sin(z * 0.6 + y), z]); d += path3(c); } return `<path class="te-estela" d="${d}"/>`; };
  [-gap / 2, gap / 2].forEach((x0, i) => {
    const a = x0 - lam / 2, b = x0 + lam / 2, p0 = franja(a - film, a), p1 = franja(a, b), p2 = franja(b, b + film);
    fp(`d.pelA${i}`, F, p0, -prof, 0, { crease: "faint" }, { owner: `d${i}`, cls: "te-pel", ground: true, extra: cara(p0, "te-pel-sec") });
    fp(`d.lam${i}`, F, p1, -prof, 0, { crease: "faint" }, { owner: `d${i}`, cls: "te-lam", ground: true, extra: cara(p1, "te-lam-sec") });
    fp(`d.pelB${i}`, F, p2, -prof, 0, { crease: "faint" }, { owner: `d${i}`, cls: "te-pel", ground: true, extra: estelas(b + film) + cara(p2, "te-pel-sec") });
  });
  const camino = (x, z0, z1, y = 1) => Array.from({ length: 9 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / 8; return [x + f(z), y, z]; });
  arrow("d.aire0", camino(DT.xAire, -15, 9.5), { w: 6, h: 12, r: 0.5 });
  [-1, 1].forEach((s, i) => {
    const x = s * gap / 2 - s * (lam / 2 + film / 2);
    arrow(`d.agua${i}`, camino(x, 6 + i * 2, -9 + i * 2), { cls: "te-fria", w: 3.4, h: 7, r: 0.3 });
  });
  ANCH.D_LAMINA = [gap / 2 + f(9), 0, 9];
  ANCH.D_PELICULA = [-gap / 2 - lam / 2 - film / 2 + f(11), 0, 11];
  ANCH.D_AIRE = [DT.xAire + f(15), 0, 15];
}
if (DET) detalle(); else torre();

/* ---------- orden y salida ---------- */
if (process.env.TE_ITEM) {
  for (const nm of process.env.TE_ITEM.split(",")) {
    const me = R_.items.find((it) => it.name === nm);
    for (const it of R_.items) {
      if (it === me) continue;
      const o = A.overlapsOf([me, it], PA, { step: STEP });
      for (const pp of o.pairs) console.log(nm, "|", it.name, "  ", pp.front.map((f) => f.area.toFixed(1)).join(" / "));
    }
  }
  process.exit(0);
}
const t0 = Date.now();
if (!FAST) { A.settle(R_, PA, { step: STEP }); console.log("orden:", ((Date.now() - t0) / 1000).toFixed(1), "s"); }
R_.items.sort((a, b) => a.key - b.key);
const shades = (p, f, t, s0, s1, s2, s3) => `--anatomy-paper:${p};--anatomy-face:${f};--anatomy-top:${t};--anatomy-shade-0:${s0};--anatomy-shade-1:${s1};--anatomy-shade-2:${s2};--anatomy-shade-3:${s3}`;
const plano = (c) => shades(c, c, c, c, c, c, c);
const ACERO = shades("#eef0f2", "#eef0f2", "#f7f8f9", "#c9ced3", "#d6dade", "#e1e4e7", "#eceef0");
const FUND = shades("#dfe2e5", "#dfe2e5", "#e9ebed", "#c1c6cb", "#cacfd3", "#d3d7da", "#dadde0");
const PINT = shades("#e4e8ea", "#e4e8ea", "#edf0f1", "#c7cdd1", "#d0d5d8", "#d8dcdf", "#dfe2e4");
const CSS = `.te-gal{${ACERO}}.te-pipe{${ACERO}}.te-blade{${ACERO}}.te-line{${ACERO}}
.te-cast{${FUND}}.te-lever{${FUND}}
.te-paint{${PINT}}.te-motor{${PINT}}.te-pump{${PINT}}.te-pvc{${PINT}}.te-noz{${PINT}}
.te-conc{${shades("#e8e6e1", "#e8e6e1", "#efede9", "#d2cfc8", "#d9d6d0", "#dfddd7", "#e4e2dc")}}
.te-concut{${plano("#d2cfc8")}}.te-cut{${plano("#c9ced3")}}
.te-yel{${shades("#f3e9a6", "#f3e9a6", "#f8f1c4", "#dccf7e", "#e4d88d", "#ebe09a", "#efe5a1")}}
.te-dark{${plano("#8a96a3")}}
.te-bore{fill:#aeb8c2;stroke:none}.te-bore-dk{fill:#525c64;stroke:none}
.te-tinte{fill-opacity:.8;stroke:none}.te-tapa-w{fill:#e9a57e;fill-opacity:.6;stroke:none}.te-tapa-c{fill:#bcd0e6;fill-opacity:.7;stroke:none}
.te-s0{stop-color:#e9a57e}.te-s1{stop-color:#f6d9c8}.te-s2{stop-color:#e4eef7}.te-s3{stop-color:#8fb0cf}
.te-liso{stroke:none}.te-a0{stop-color:#c9ced3}.te-a1{stop-color:#d6dade}.te-a2{stop-color:#e1e4e7}.te-a3{stop-color:#eceef0}.te-a4{stop-color:#f7f8f9}
.te-canto.iso-line{stroke:#525c64;stroke-opacity:.55}
.te-agua-cara{fill:#bcd0e6;fill-opacity:.45}.te-agua-sup{fill:#bcd0e6;fill-opacity:.32}
.te-agua .iso-line[data-tone="lo"]{stroke:#8fb0cf}.te-onda{fill:none;stroke:#8fb0cf;stroke-width:.5px}
.te-gota{fill:#c2410c}.te-lluvia{fill:none;stroke:#2e5e9e;stroke-width:.7px;stroke-linecap:round}
.te-malla.iso-line{stroke:#525c64}
.te-flujo-o{fill:none;stroke:#525c64;stroke-width:3.4px;stroke-linecap:round;stroke-linejoin:round}
.te-flujo{fill:none;stroke:#ffffff;stroke-width:1.6px;stroke-linecap:round;stroke-linejoin:round}
.te-flujo-p{fill:#ffffff;stroke:#525c64;stroke-width:1px;stroke-linejoin:round}
.te-tibia-o{fill:none;stroke:#ffffff;stroke-width:4px;stroke-linecap:round}.te-fria-o{fill:none;stroke:#ffffff;stroke-width:4px;stroke-linecap:round}
.te-tibia{fill:none;stroke:#c2410c;stroke-width:2.2px;stroke-linecap:round;stroke-linejoin:round}.te-tibia-p{fill:#c2410c;stroke:#ffffff;stroke-width:.8px;stroke-linejoin:round}
.te-fria{fill:none;stroke:#2e5e9e;stroke-width:2.2px;stroke-linecap:round;stroke-linejoin:round}.te-fria-p{fill:#2e5e9e;stroke:#ffffff;stroke-width:.8px;stroke-linejoin:round}
.te-pel{${shades("#e4eef7", "#e4eef7", "#eef4fa", "#bcd0e6", "#c9d9eb", "#d6e3f1", "#dde8f4")}}.te-lam{${ACERO}}
.te-pel-sec{fill:#8fb0cf;stroke:none}.te-lam-sec{fill:#525c64;stroke:none}.te-estela{fill:none;stroke:#8fb0cf;stroke-width:.7px}
.te-det-fondo{fill:#ffffff;stroke:none}.te-det-marco{fill:none;stroke:#525c64;stroke-width:1.2px}
${CSS_PERSONA}`;
function compact(svgText) {
  const num = (v) => { let t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ""); if (t === "-0") t = "0"; return t.replace(/^(-?)0\./, "$1."); };
  const cat = (list) => list.reduce((acc, t) => (!acc ? t : t.startsWith("-") || (t.startsWith(".") && /\.\d*$/.test(acc) && !/[a-z]$/i.test(acc)) ? acc + t : /[a-z]$/i.test(acc) ? acc + t : acc + " " + t), "");
  return svgText.replace(/ d="([MLZ0-9.\s,-]+)"/g, (whole, d) => {
    const tok = d.match(/[MLZ]|-?\d*\.?\d+(?:e-?\d+)?/g);
    if (!tok) return whole;
    const subs = []; let cur = null, cmd = "";
    for (let i = 0; i < tok.length; ) {
      const t = tok[i];
      if (t === "M") { cmd = "M"; i++; continue; }
      if (t === "L") { cmd = "L"; i++; continue; }
      if (t === "Z") { if (cur) cur.closed = true; cur = null; i++; continue; }
      const pnt = [Math.round(Number(t) * 10) / 10, Math.round(Number(tok[i + 1]) * 10) / 10]; i += 2;
      if (cmd === "M" || !cur) { cur = { pts: [pnt], closed: false }; subs.push(cur); cmd = "L"; } else cur.pts.push(pnt);
    }
    let out = "", cx = 0, cy = 0;
    subs.forEach((sp, k2) => {
      const [x0, y0] = sp.pts[0];
      out += k2 === 0 ? "M" + cat([num(x0), num(y0)]) : "m" + cat([num(x0 - cx), num(y0 - cy)]);
      cx = x0; cy = y0;
      if (sp.pts.length > 1) {
        const ds = [];
        for (let j = 1; j < sp.pts.length; j++) { ds.push(num(sp.pts[j][0] - cx), num(sp.pts[j][1] - cy)); cx = sp.pts[j][0]; cy = sp.pts[j][1]; }
        out += "l" + cat(ds);
      }
      if (sp.closed) { out += "z"; cx = x0; cy = y0; }
    });
    return ` d="${out}"`;
  });
}
const groupsSvg = R_.items.map((item) => `<g class="it" data-name="${item.name}">${item.svg}</g>`).join("");
const cx = W / 2, cy = H / 2;
const svg = DET
  ? k.figureSvg({ width: W, height: H, label: "Dos láminas del relleno, ampliadas", body: [`<style>${CSS}</style><defs><clipPath id="teDet"><circle cx="${cx}" cy="${cy}" r="${TE.RDET}"/></clipPath></defs><circle class="te-det-fondo" cx="${cx}" cy="${cy}" r="${TE.RDET}"/><g class="te-items" clip-path="url(#teDet)">${groupsSvg}</g><circle class="te-det-marco" cx="${cx}" cy="${cy}" r="${TE.RDET}"/>`] })
  : k.figureSvg({ width: W, height: H, label: "Torre de enfriamiento en corte", body: [`<style>${CSS}</style><defs>${DEFS.join("")}</defs><g class="te-items">${groupsSvg}</g>`] });
const OUT = join(HERE, "out"), base = DET ? "detalle" : "fig";
mkdirSync(OUT, { recursive: true });
const svgOut = compact(svg);
writeFileSync(join(OUT, base + ".svg"), svgOut);
writeFileSync(join(OUT, "fig.css"), k.ISO_CSS);
writeFileSync(join(OUT, DET ? "preview-detalle.html" : "preview.html"), k.pageHtml({ title: "Torre de enfriamiento", theme: "light", width: DET ? 420 : 900, body: `<div class="iso-stage">${svgOut}</div>`, script: "" }));
console.log("items", R_.items.length, "scale", G.scaleOf(P).toFixed(4), "svg", Math.round(svgOut.length / 1024), "KB");
writeFileSync(join(OUT, base + "_data.json"), JSON.stringify({ P, W, H, ANCLAS: ANCH, RDET: TE.RDET, MARCA: [TE.marca.x, TE.fill.y, TE.marca.z] }));
if (!FAST) A.auditOrExit(R_, PA, {});
