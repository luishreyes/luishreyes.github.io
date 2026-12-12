/* ====================================================================
   Dos platos perforados en un tramo de la columna, en isométrico (skill anatomy), para el capítulo 36 del libro.
   Concepto: un tramo de la carcasa de 0,8 m con dos platos perforados de un paso a 0,6096 m, cortado por el plano vertical
   que pasa por el eje y es paralelo al recorrido del líquido (sin la mitad que mira al lector). En cada plato: la
   cubierta en paneles (uno de ellos el de registro), el área perforada con sus orificios, las tiras ciegas de las
   costuras, las zonas de calma, el vertedero de salida, el bajante con su faldón y la holgura sobre el plato de abajo, el
   área de sello, el anillo soporte y las grapas. En la carcasa, la boca de inspección entre los dos platos. El líquido
   va en el plano del corte: la espuma sobre el área activa, el líquido claro en los bajantes y la lámina que cae del
   vertedero; el vapor sube por los orificios. La mano de referencia (../persona.mjs, manoEnBorde) se apoya en el canto
   de arriba de la carcasa.
   --detalle: la luz bajo el delantal ampliada, con el área de sello, el borde del área perforada y el vapor.
   Uso: node build.mjs [--audit] [--fast] [--orden] [--detalle]
   Unidades: 1 = 1 mm. Medidas en geo.mjs.
   ==================================================================== */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = process.env.ANATOMY_KIT || fileURLToPath(new URL("../../../.claude/skills/anatomy", import.meta.url));
const k = await import(KIT + "/kit/iso-kit.mjs");
const G = await import(KIT + "/kit/lathe.mjs");
const A = await import(KIT + "/kit/audit.mjs");
const X = await import(join(HERE, "../columna-platos/xprism.mjs"));
const { TS } = await import(join(HERE, "geo.mjs"));
const { manoEnBorde, canto, CSS_PERSONA } = await import(join(HERE, "../persona.mjs"));
const FAST = process.argv.includes("--fast");
const DET = process.argv.includes("--detalle");
const STEP = Number(process.env.PP_STEP || (DET ? 2 : 0.5));
const PI = Math.PI, TAU = 2 * Math.PI, D2R = PI / 180;
const XD = [1, 0, 0], YD = [0, 1, 0], ZD = [0, 0, 1];
const ANCH = {};
const CO = TS.col, PL = TS.plato, PN = TS.paneles, AN = TS.anillo, GR = TS.grapas, LQ = TS.liquido, BO = TS.boca;
const R = CO.R, Ro = CO.R + CO.t, ZB = CO.z0, ZT = CO.z1, T = PL.t;
const Z1 = 0, Z2 = PL.espacio;                                   // las caras de arriba de las dos cubiertas
const XDC = Math.sqrt(R * R - (PL.lw / 2) ** 2);                 // la cuerda de los bajantes: 258,2 mm del eje
const YC = -Math.sqrt(R * R - XDC * XDC) + 1;                    // donde el vertedero y el faldón llegan a la carcasa
const radial = (phi) => [Math.cos(phi * D2R), Math.sin(phi * D2R), 0];
const tang = (phi) => [-Math.sin(phi * D2R), Math.cos(phi * D2R), 0];

/* ---------- la mano: se arma antes que la cámara, porque sus puntos entran al encuadre ---------- */
const MN = TS.mano;
const bordeMano = G.add3(G.mul3(radial(MN.phi), R + CO.t / 2), [0, 0, ZT]);

/* ---------- la cámara ---------- */
const DT = TS.detalle;
const W_ = DET ? 2 * DT.RDET + 20 : 1000, H_ = DET ? 2 * DT.RDET + 20 : 1240;
const EXT = [];
for (const z of [ZB, ZT]) for (let a = 180; a <= 360; a += 10) EXT.push([Ro * Math.cos(a * D2R), Ro * Math.sin(a * D2R), z]);
EXT.push([0, 0, ZT + 160], G.add3(bordeMano, [0, 0, 150]), G.add3(bordeMano, G.mul3(radial(MN.phi), 140)));
const PMAIN = k.fitProjection(EXT, 1000, 1240, { pad: 16, azimuth: TS.AZ, elevation: TS.EL });
// el detalle: el centro en el plano del corte y el aumento que lleva DT.r milímetros al radio del círculo
const CDET = [DT.x, 0, DT.z], RDET = DT.RDET, MDET = RDET / (DT.r * PMAIN.scale);
const P = DET ? (() => { const Q = { origin: [0, 0], scale: PMAIN.scale * MDET, azimuth: DT.AZ, elevation: DT.EL }; const c = k.iso(CDET, Q); Q.origin = [W_ / 2 - c[0], H_ / 2 - c[1]]; return Q; })() : PMAIN;
const C = X.xCam(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const V3 = G.viewOf(P), L3 = G.lightOf(P);
const KS = G.scaleOf(P);
const pr = (p) => C.pr(p[0], p[1], p[2]);
const r10 = (v) => { const t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ""); return t === "-0" ? "0" : t; };
const pth1 = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "Z";
const pthO = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("");
const BAND = (s) => { const Bd = [0, 0.2, 0.42, 0.62]; let t = 0; while (t < Bd.length && s >= Bd[t]) t++; return t; };

/* El dibujo va en milímetros; el audit, en centímetros. */
const U = 0.1, CMC = new WeakMap();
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
  if (sh.kind === "ball") { out.o = sc(sh.o); out.r = sh.r * U; }
  if (sh.kind === "tube") { out.points = sh.points.map(sc); out.radii = sh.radii.map((r) => r * U); if (sh.tips) out.tips = sh.tips.map((t) => t && sc(t)); }
  if (sh.cut) out.cut = Array.isArray(sh.cut) ? sh.cut.map(cm) : cm(sh.cut);
  CMC.set(sh, out);
  return out;
}
const PA = { ...P, scale: P.scale / U };
const R_ = A.recorder(PA, { order: [], spring: {} });
const record = (sh) => { R_.solid(cm(sh)); return sh; };
const put = (name, ref, svg, shapes = [], rest = {}) => { R_.put({ piece: "frame", ride: "frame", name, at: ref.map((v) => v * U), svg, shapes: shapes.map(cm), move: [0, 0, 0], ...rest }); };
const wrap = (body, cls) => (cls ? `<g class="${cls}">${body}</g>` : body);
const keyOfN = (n) => { const b = BAND(G.dot3(n, L3)); return b >= 4 ? `<path class="iso-top" d="D"/>` : `<path class="iso-shade" data-shade="${b}" d="D"/>`; };
const faceSvg = (d, cls, tone = "mid") => `<g class="iso-solid ${cls}"><path class="iso-fill" d="${d}"/><path class="iso-shade" data-shade="0" d="${d}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${d}"/></g>`;

/* ---------- piezas sencillas ---------- */
function box(name, [x0, y0, z0], [x1, y1, z1], { cls = "pp-ss", owner = name, ref, rec = true } = {}) {
  const plan = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: 0 };
  const sh = A.box([x0, y0, z0], [x1, y1, z1], { name, owner });
  if (rec) record(sh);
  put(name, ref || [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], wrap(S(k.slabOf(plan, z0, z1 - z0, P, 1, 0), { tone: "mid" }), cls), [sh]);
  return sh;
}
function fp(name, F, poly, s0, s1, { cls = "pp-ss", extra = "", cap = "auto", owner = name, ref = null } = {}) {
  const sh = A.prism(F, poly, s0, s1, { name, owner });
  record(sh);
  const cu = poly.reduce((q, p) => q + p[0], 0) / poly.length, cv = poly.reduce((q, p) => q + p[1], 0) / poly.length;
  const centre = ref || G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cu)), G.mul3(F.v, cv));
  put(name, centre, X.prismSvg(C, poly, s0, s1, { F, tone: "mid", cls, cap }) + extra, [sh]);
  return sh;
}
const ngon = (r, m, ph = 0) => Array.from({ length: m }, (_, i) => { const t = (TAU * i) / m + ph; return [r * Math.cos(t), r * Math.sin(t)]; });
function disc(name, F, s0, s1, r, { cls = "pp-bolt", owner = name, n = 0, ph = 0, ref } = {}) {
  const m = n || Math.max(16, Math.min(72, Math.round((r * KS) / 1.1)));
  const sh = A.disc(F, Math.min(s0, s1), Math.max(s0, s1), r, { name, owner });
  record(sh);
  put(name, ref || G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), X.prismSvg(C, ngon(r, m, ph), Math.min(s0, s1), Math.max(s0, s1), { F, tone: "mid", cls }), [sh]);
  return sh;
}

/* ---------- el barrido: una sección (s, r) que gira alrededor de un eje, cara por cara, de atrás hacia adelante ---------- */
function sweepSvg({ F, profile, a0, a1, steps = 0, smooth = [], skip = [], cls = "pp-ss", tone = "mid", noEdge = [] }) {
  const m = profile.length;
  const n = steps || Math.max(2, Math.ceil(Math.abs(a1 - a0) / (5 * D2R)));
  const pt = (phi, s, r) => G.add3(G.add3(F.o, G.mul3(F.a, s)), G.add3(G.mul3(F.u, r * Math.cos(phi)), G.mul3(F.v, r * Math.sin(phi))));
  const phis = Array.from({ length: n + 1 }, (_, i) => a0 + ((a1 - a0) * i) / n);
  const Pg = phis.map((phi) => profile.map(([s, r]) => pt(phi, s, r)));
  const faces = [];
  const fid = (i, j) => i * m + j;
  let area2 = 0; for (let j = 0; j < m; j++) { const [s1, r1] = profile[j], [s2, r2] = profile[(j + 1) % m]; area2 += s1 * r2 - s2 * r1; }
  const wind = area2 > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    if (skip.includes(j)) { faces.push(null); continue; }
    const j2 = (j + 1) % m, q = [Pg[i][j], Pg[i + 1][j], Pg[i + 1][j2], Pg[i][j2]];
    const cen = q.reduce((a, b) => G.add3(a, b), [0, 0, 0]).map((v) => v / 4);
    const pm = (phis[i] + phis[i + 1]) / 2;
    const ds = profile[j2][0] - profile[j][0], dr = profile[j2][1] - profile[j][1];
    if (Math.hypot(ds, dr) < 1e-9) { faces.push(null); continue; }
    const ns = wind * dr, nr = -wind * ds;
    const er4 = G.add3(G.mul3(F.u, Math.cos(pm)), G.mul3(F.v, Math.sin(pm)));
    let nn = G.add3(G.mul3(F.a, ns), G.mul3(er4, nr));
    if (G.len3(nn) < 1e-9) { faces.push(null); continue; }
    nn = G.unit3(nn);
    faces.push({ i, j, q, n: nn, vis: G.dot3(nn, V3) > 1e-6, d: G.dot3(cen, V3) });
  }
  const vis = (f) => !!(f && f.vis);
  const paint = faces.filter(vis).sort((p, q) => p.d - q.d);
  const rank = new Map(paint.map((f, r) => [f, r]));
  const edges = new Map(paint.map((f) => [f, []]));
  const later = (a, b) => (!vis(a) ? b : !vis(b) ? a : rank.get(a) > rank.get(b) ? a : b);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    if (noEdge.includes(j)) continue;
    const fa = faces[fid(i, (j - 1 + m) % m)], fb = faces[fid(i, j)];
    const corner = !smooth.includes(j);
    if (vis(fa) !== vis(fb) || (corner && vis(fa) && vis(fb))) edges.get(later(fa, fb)).push([Pg[i][j], Pg[i + 1][j]]);
  }
  for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) {
    const j2 = (j + 1) % m, e = [Pg[i][j], Pg[i][j2]];
    if (i === 0 || i === n) { const f = faces[fid(i === 0 ? 0 : n - 1, j)]; if (vis(f)) edges.get(f).push(e); continue; }
    const fa = faces[fid(i - 1, j)], fb = faces[fid(i, j)];
    if (vis(fa) !== vis(fb)) edges.get(later(fa, fb)).push(e);
  }
  const out = [];
  let runKey = null, runD = [], runE = [];
  const flush = () => { if (runKey !== null) out.push(`<g class="iso-solid ${cls}" data-seamless="">` + runKey.replace("D", runD.join("")) + (runE.length ? `<path class="iso-line iso-edge" data-tone="${tone}" d="${runE.join("")}"/>` : "") + "</g>"); runKey = null; runD = []; runE = []; };
  for (const f of paint) {
    const key = keyOfN(f.n);
    if (key !== runKey) { flush(); runKey = key; }
    runD.push(pth1(f.q.map(pr)));
    for (const [p, q] of edges.get(f)) { const a = pr(p), b = pr(q); runE.push("M" + r10(a[0]) + " " + r10(a[1]) + "L" + r10(b[0]) + " " + r10(b[1])); }
  }
  flush();
  return out.join("");
}

/* ---------- los cortes del audit ---------- */
const BIG = 30000;
const halfSpaceAt = (n, o) => { n = G.unit3(n); const p = G.unit3(Math.abs(n[2]) < 0.9 ? G.cross3(ZD, n) : G.cross3(XD, n)); return A.orientedBox(G.add3(o, G.mul3(n, BIG)), [n, p, G.cross3(n, p)], [BIG, BIG, BIG], { name: "corte" }); };
const wedgeCutsF = (F, a0, a1) => { const p0 = a0 * D2R, p1 = a1 * D2R; return [halfSpaceAt(G.sub3(G.mul3(F.u, Math.sin(p0)), G.mul3(F.v, Math.cos(p0))), F.o), halfSpaceAt(G.add3(G.mul3(F.u, -Math.sin(p1)), G.mul3(F.v, Math.cos(p1))), F.o)]; };
const FV = (x, y = 0) => ({ o: [x, y, 0], a: ZD, u: XD, v: YD });
const FY = { o: [0, 0, 0], a: YD, u: XD, v: ZD };
const FZ = { o: [0, 0, 0], a: ZD, u: XD, v: YD };

/* una pieza de revolución alrededor del eje de la columna, en su mitad de atrás: prof en (r, z) */
function revV(name, prof, { cls = "pp-ss", owner = name, sectors, skip = [], smooth = [], extras = null, steps0 = 5, noEdge = [] } = {}) {
  const F = FV(0);
  const profile = prof.map(([r, z]) => [z, r]);
  const rmax = Math.max(...prof.map((q) => q[0])), zc = prof.reduce((q, p) => q + p[1], 0) / prof.length;
  for (const [a0, a1] of sectors) {
    const steps = Math.max(3, Math.round((a1 - a0) / steps0));
    const svg = sweepSvg({ F, profile, a0: a0 * D2R, a1: a1 * D2R, cls, skip, smooth, steps, noEdge }) + (extras ? extras(a0, a1) : "");
    const sh = record(A.lathe(F, profile, { name: `${name}.${Math.round(a0)}`, owner, cut: wedgeCutsF(F, a0, a1) }));
    const am = ((a0 + a1) / 2) * D2R;
    put(sectors.length > 1 ? `${name}.${Math.round(a0)}` : name, [rmax * 0.8 * Math.cos(am), rmax * 0.8 * Math.sin(am), zc], svg, [sh]);
  }
}
/* una cara del corte: polígono en (x, z) en el plano y = 0 */
function cap(name, polyXZ, { cls = "pp-cut", owner = name } = {}) {
  const d = pth1(polyXZ.map(([x, z]) => pr([x, 0, z])));
  const sh = record(A.prism(FY, polyXZ, -0.3, 0, { name, owner }));
  const cx = polyXZ.reduce((q, p) => q + p[0], 0) / polyXZ.length, cz = polyXZ.reduce((q, p) => q + p[1], 0) / polyXZ.length;
  put(name, [cx, 0, cz], faceSvg(d, cls), [sh]);
}
const ringRZ = (r0, r1, z0, z1) => [[r0, z0], [r1, z0], [r1, z1], [r0, z1]];
const rectXZ = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/* un líquido en el plano del corte (un poco detrás de las caras del metal): no sostiene nada */
let seed = 36;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// las burbujas de la espuma: círculos chicos repartidos al azar en un rectángulo del corte (más apretadas abajo)
function burbujas(x0, x1, z0, z1, dens, y0) {
  let d = "";
  const n = Math.round(((x1 - x0) * (z1 - z0)) / 1e4 * dens);
  for (let i = 0; i < n; i++) {
    const x = x0 + 4 + rnd() * (x1 - x0 - 8), f = rnd(), z = z0 + 3 + (z1 - z0 - 6) * f, r = 1.6 + rnd() * (2.2 + 2.5 * f);
    const pts = []; for (let j = 0; j < 10; j++) { const t = (j / 10) * TAU; pts.push(pr([x + r * Math.cos(t), y0 + 0.1, z + r * Math.sin(t)])); }
    d += pth1(pts);
  }
  return d ? `<path class="pp-burbuja" d="${d}"/>` : "";
}
function liq(name, polyXZ, { cls = "pp-liq", y0 = -0.4, extra = "" } = {}) {
  const d = pth1(polyXZ.map(([x, z]) => pr([x, y0, z])));
  const sh = A.prism(FY, polyXZ, y0 - 0.3, y0, { name, owner: "liquido" });
  const cx = polyXZ.reduce((q, p) => q + p[0], 0) / polyXZ.length, cz = polyXZ.reduce((q, p) => q + p[1], 0) / polyXZ.length;
  put(name, [cx, y0, cz], `<path class="${cls}" d="${d}"/>` + extra, [sh]);
}
/* recorte de un polígono (x, y) por el semiplano a·x + b·y ≤ c */
function clip(poly, a, b, c) {
  const out = [], n = poly.length, f = ([x, y]) => a * x + b * y - c;
  for (let i = 0; i < n; i++) {
    const p = poly[i], q = poly[(i + 1) % n], fp_ = f(p), fq = f(q);
    if (fp_ <= 0) out.push(p);
    if ((fp_ < 0 && fq > 0) || (fp_ > 0 && fq < 0)) { const t = fp_ / (fp_ - fq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
  }
  return out;
}
const circlePoly = (r, n = 180) => Array.from({ length: n }, (_, i) => [r * Math.cos((TAU * i) / n), r * Math.sin((TAU * i) / n)]);
const clipAll = (poly, planes) => planes.reduce((p, [a, b, c]) => clip(p, a, b, c), poly);

/* ====================================================================
   1 · la carcasa: la mitad de atrás del tramo, con la boca de inspección vista desde adentro, las caras del corte y la
   cara del corte de arriba
   ==================================================================== */
// la boca: el borde del agujero en la cara de adentro de la carcasa, la cara de adentro del cuello y la tapa ciega al
// fondo; se dibuja dentro de la carcasa (que la tapa a la vista desde afuera)
const bocaSvg = (() => {
  const a = radial(BO.phi), u = tang(BO.phi), o = [0, 0, BO.z];
  const N = 64, edge = [], tapa = [];
  const sTapa = Ro + BO.cuello + BO.bridaT;                       // la cara de la tapa ciega que mira adentro
  for (let i = 0; i < N; i++) {
    const t = (i / N) * TAU, c = Math.cos(t), s = Math.sin(t);
    const sw = Math.sqrt(R * R - (BO.ri * c) ** 2);
    edge.push(pr(G.add3(G.add3(o, G.mul3(a, sw)), G.add3(G.mul3(u, BO.ri * c), [0, 0, BO.ri * s]))));
    tapa.push(pr(G.add3(G.add3(o, G.mul3(a, sTapa)), G.add3(G.mul3(u, BO.ri * c), [0, 0, BO.ri * s]))));
  }
  // lo que se ve de la tapa: su círculo recortado por el borde del agujero (dos polígonos convexos)
  const area = (pts) => { let s2 = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; s2 += p[0] * q[1] - q[0] * p[1]; } return s2; };
  const ccw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts);
  const E = ccw(edge);
  let vis = ccw(tapa);
  for (let i = 0; i < E.length; i++) {
    const p = E[i], q = E[(i + 1) % E.length];
    // el lado de adentro de la arista p→q (antihorario en coordenadas de pantalla con y hacia abajo: se prueba con el centro)
    const nx = q[1] - p[1], ny = -(q[0] - p[0]);
    const cxm = E.reduce((s2, w) => s2 + w[0], 0) / E.length, cym = E.reduce((s2, w) => s2 + w[1], 0) / E.length;
    const sg = nx * (cxm - p[0]) + ny * (cym - p[1]) > 0 ? -1 : 1;
    vis = clip(vis, sg * nx, sg * ny, sg * (nx * p[0] + ny * p[1]));
  }
  return `<path class="pp-boca-cuello" d="${pth1(edge)}"/><path class="pp-boca-tapa" d="${pth1(vis)}"/>` +
    `<path class="iso-line iso-edge" data-tone="lo" d="${pth1(vis)}"/><path class="iso-line iso-edge" data-tone="mid" d="${pth1(edge)}"/>`;
})();
ANCH.BOCA = G.add3([0, 0, BO.z - BO.ri * 0.55], G.add3(G.mul3(radial(BO.phi), R - 2), G.mul3(tang(BO.phi), BO.ri * 0.5)));
{
  const own = "carcasa";
  const aB = Math.asin(BO.ro / R) / D2R + 2;
  revV("carcasa", ringRZ(R, Ro, ZB, ZT), { owner: own, skip: [0, 2], noEdge: [0, 1, 2, 3],
    sectors: [[180, BO.phi - aB], [BO.phi - aB, BO.phi + aB], [BO.phi + aB, 330], [330, 360]],
    extras: (a0, a1) => (a0 < BO.phi && a1 > BO.phi ? bocaSvg : "") });
  cap("carcasa.corte.izq", rectXZ(-Ro, -R, ZB, ZT), { owner: own });
  cap("carcasa.corte.der", rectXZ(R, Ro, ZB, ZT), { owner: own });
  // la cara del corte de arriba: media corona en z = ZT
  const ringPts = (r, rev) => { const pts = []; for (let i = 0; i <= 60; i++) { const f = (180 + (rev ? 60 - i : i) * 3) * D2R; pts.push(pr([r * Math.cos(f), r * Math.sin(f), ZT])); } return pts; };
  const d = pth1([...ringPts(Ro, false), ...ringPts(R, true)]);
  const sh = record(A.lathe(FV(0), [[ZT, R], [ZT, Ro], [ZT + 0.3, Ro], [ZT + 0.3, R]], { name: "carcasa.corte-arriba", owner: own, cut: [halfSpaceAt(YD, [0, 0, 0])] }));
  put("carcasa.corte-arriba", [0, -R, ZT], faceSvg(d, "pp-cut"), [sh]);
  ANCH.CARCASA = [Ro * Math.cos(350 * D2R), Ro * Math.sin(350 * D2R), -100];
}

/* ====================================================================
   2 · los platos. En coordenadas del plato (x' = s·x), la salida va hacia +x' y la entrada hacia −x'; s = +1 para el de
   arriba y −1 para el de abajo.
   ==================================================================== */
const XH = PL.lw / 2 - 1;                                        // (no se usa: la cuerda va en XDC)
void XH;
const XACT = XDC - PL.calma;                                     // el área perforada: |x| ≤ XACT, r ≤ R − borde
const XREG = XDC - PN.registro.largo;                            // el panel de registro: de x' = XREG a XDC
function plato(nm, zt, s) {
  const own = nm, Rd = R - 3;
  const mx = (pts) => pts.map(([x, y]) => [s * x, y]);
  // la cubierta: el círculo, la mitad de atrás, hasta la cuerda de la salida; tres piezas: el panel lateral (y ≤ costura),
  // el panel de la entrada y el de registro
  const base = clipAll(circlePoly(Rd), [[0, 1, 0], [s, 0, XDC]]);
  const lateral = clip(base, 0, 1, PN.costura);
  const resto = clip(base, 0, -1, -PN.costura);
  const entrada = clip(resto, s, 0, XREG);
  const registro = clip(resto, -s, 0, -XREG);
  // los orificios: paso triangular, filas a lo largo del recorrido; fuera de las zonas de calma, del borde y de la tira ciega
  const hole = (x, y) => { const pts = []; for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU; pts.push(pr([x + (PL.dh / 2) * Math.cos(t), y + (PL.dh / 2) * Math.sin(t), zt + 0.2])); } return pth1(pts); };
  const hl = { lateral: "", registro: "" };
  let nh = 0;
  const dy = PL.paso * Math.sqrt(3) / 2;
  for (let j = 0; ; j++) {
    const y = -PL.dh / 2 - 2 - j * dy;
    if (y < -R) break;
    for (let i = -40; i <= 40; i++) {
      const x = i * PL.paso + (j % 2) * PL.paso / 2;
      if (Math.abs(x) > XACT || Math.hypot(x, y) > R - PL.borde - PL.dh / 2 || Math.abs(y - PN.costura) < PN.tira + PL.dh / 2) continue;
      hl[y < PN.costura ? "lateral" : "registro"] += hole(x, y); nh++;
    }
  }
  const holesSvg = (d) => (d ? `<path class="pp-orificio" d="${d}"/>` : "");
  fp(`${nm}.panel-lateral`, FZ, lateral, zt - T, zt, { owner: own, extra: holesSvg(hl.lateral) });
  fp(`${nm}.panel-entrada`, FZ, entrada, zt - T, zt, { owner: own });
  fp(`${nm}.panel-registro`, FZ, registro, zt - T, zt, { owner: own, extra: holesSvg(hl.registro) });
  // los pernos del panel de registro, a lo largo de su costura y de su borde de la entrada
  const pernos = [];
  for (let i = 0; i < PN.pernos; i++) pernos.push([s * (XREG + 45 + (i * (XDC - XREG - 90)) / (PN.pernos - 1)), PN.costura + 12]);
  pernos.push([s * (XREG + 12), PN.costura / 2]);
  pernos.forEach(([x, y], i) => disc(`${nm}.perno-registro${i}`, FV(x, y), zt, zt + GR.alto, GR.cabeza, { owner: own, n: 6, ph: 0.3 }));
  // el anillo soporte, debajo de la cubierta y fuera del bajante de la salida, y su cara del corte
  const phiOut = Math.acos(XDC / R) / D2R;                       // el ángulo de la cuerda, medido desde +x' hacia −y
  const ringProf = ringRZ(R - AN.ancho, R, zt - T - AN.t, zt - T);
  const sectors = s > 0 ? [[180, 250], [250, 360 - phiOut]] : [[180 + phiOut, 290], [290, 360]];
  revV(`${nm}.anillo`, ringProf, { owner: own, sectors });
  cap(`${nm}.anillo.corte`, ringProf.map(([r, z]) => [-s * r, z]), { owner: own });
  // las grapas: el perno sobre la cubierta, justo adentro del anillo, y la grapa debajo del anillo
  const [g0, g1] = s > 0 ? [180 + 6, 360 - phiOut - 4] : [180 + phiOut + 4, 360 - 6];
  const nG = Math.floor((g1 - g0) / GR.cada);
  for (let i = 0; i <= nG; i++) {
    const phi = s > 0 ? g0 + i * GR.cada : g1 - i * GR.cada;
    const ru = radial(phi), tu = tang(phi);
    const zr = zt - T - AN.t;                                    // la cara de abajo del anillo
    const Fg = { o: [0, 0, 0], a: ZD, u: ru, v: tu };
    fp(`${nm}.grapa${i}`, Fg, [[GR.r0, -GR.ancho / 2], [GR.r1, -GR.ancho / 2], [GR.r1, GR.ancho / 2], [GR.r0, GR.ancho / 2]], zr - GR.t, zr, { owner: own, cls: "pp-bolt" });
    fp(`${nm}.grapa${i}.calza`, Fg, [[GR.r0, -GR.ancho / 2], [R - AN.ancho - 1, -GR.ancho / 2], [R - AN.ancho - 1, GR.ancho / 2], [GR.r0, GR.ancho / 2]], zr, zt - T, { owner: own, cls: "pp-bolt" });
    const pc = G.mul3(ru, (GR.r0 + R - AN.ancho) / 2);
    disc(`${nm}.grapa${i}.perno`, FV(pc[0], pc[1]), zt, zt + GR.alto, GR.cabeza, { owner: own, n: 6, ph: phi * D2R });
    if (i === (s > 0 ? 0 : nG)) ANCH[`${nm}.GRAPA`] = [...G.mul3(ru, (GR.r0 + GR.r1) / 2).slice(0, 2), zr - GR.t];
  }
  // el vertedero de salida, sobre la cubierta, y el faldón de su bajante, debajo, en el mismo plano
  const xw0 = s > 0 ? XDC - T : -XDC, xw1 = xw0 + T;
  box(`${nm}.vertedero`, [xw0, YC, zt], [xw1, 0, zt + PL.hw], { owner: own });
  const zFal = zt - PL.espacio + PL.hap;                         // el borde de abajo del faldón: la holgura sobre el plato de abajo
  box(`${nm}.faldon`, [xw0, YC, Math.max(zFal, ZB)], [xw1, 0, zt - T], { owner: own });
  ANCH[`${nm}.VERTEDERO`] = [s * XDC, -150, zt + PL.hw];
  ANCH[`${nm}.FALDON`] = [s * XDC, -110, (Math.max(zFal, ZB) + zt) / 2];
  ANCH[`${nm}.HOLGURA`] = [s * (XDC - 1), -60, zFal - PL.hap / 2];
  ANCH[`${nm}.PERFORADA`] = [s * 120, -160, zt];
  ANCH[`${nm}.TIRA`] = [s * 60, PN.costura, zt];
  ANCH[`${nm}.CALMA_ENTRADA`] = [-s * (XDC - PL.calma / 2), -230, zt];
  ANCH[`${nm}.CALMA_SALIDA`] = [s * (XDC - PL.calma / 2), -60, zt];
  ANCH[`${nm}.SELLO`] = [-s * (XDC + 40), -40, zt];
  ANCH[`${nm}.REGISTRO`] = [-s * 200, -150, zt];
  ANCH[`${nm}.ANILLO`] = [...G.mul3(radial(s > 0 ? 200 : 340), R - AN.ancho / 2).slice(0, 2), zt - T - AN.t / 2];
  ANCH[`${nm}.ANILLO_CORTE`] = [-s * (R - AN.ancho / 2), 0, zt - T - AN.t];
  return nh;
}
const NH = plato("arriba", Z2, 1) + plato("abajo", Z1, -1);
// el faldón del bajante del plato de encima, que llega por la izquierda hasta su holgura sobre el plato de arriba
box("encima.faldon", [-XDC, YC, Z2 + PL.hap], [-XDC + T, 0, ZT], { owner: "encima" });
ANCH.FALDON_ENCIMA = [-XDC, -120, ZT - 150];
ANCH.BAJANTE = [-(XDC + 75), -5, -140];

/* ====================================================================
   3 · el líquido, en el plano del corte: el claro equivalente sobre el área activa y la espuma; en la zona de calma de la
   entrada, el líquido claro que sale bajo el faldón; en los bajantes, el líquido claro hasta el colmado y la capa aireada;
   la lámina que cae de cada vertedero
   ==================================================================== */
function liquidoPlato(nm, z, s, { bajanteLlega = true } = {}) {
  const mx = (pts) => pts.map(([x, zz]) => [s * x, zz]);
  const zs = z + PL.hw + LQ.cresta;                              // la cresta sobre el vertedero
  // el líquido claro: la capa sobre el área activa, la zona de calma de la entrada, la holgura y el bajante que llega
  const claro = [[-R, z], [XDC - T, z], [XDC - T, z + LQ.claro], [-XDC + PL.calma, z + LQ.claro], [-XDC + PL.calma, zs],
    [-XDC + T, zs], [-XDC + T, z + PL.hap], [-XDC, z + PL.hap], [-XDC, z + LQ.hb], [-R, z + LQ.hb]];
  liq(`${nm}.claro`, mx(claro));
  const bx = (x0, x1, z0, z1, dens) => { const [a, b] = s > 0 ? [x0, x1] : [-x1, -x0]; return burbujas(a, b, z0, z1, dens, -0.4); };
  liq(`${nm}.espuma`, mx(rectXZ(-XDC + PL.calma, XDC - T, z + LQ.claro, z + LQ.espuma)), { cls: "pp-espuma", extra: bx(-XDC + PL.calma, XDC - T, z + 4, z + LQ.espuma, 22) });
  // la espuma sobre la zona de calma de la entrada, más baja
  liq(`${nm}.espuma-entrada`, mx(rectXZ(-XDC + T, -XDC + PL.calma, zs, z + LQ.espuma * 0.75)), { cls: "pp-espuma" });
  if (bajanteLlega) liq(`${nm}.aireado`, mx(rectXZ(-R, -XDC, z + LQ.hb, z + LQ.hb + LQ.aireado)), { cls: "pp-espuma", extra: bx(-R, -XDC, z + LQ.hb, z + LQ.hb + LQ.aireado, 12) });
  ANCH[`${nm}.ESPUMA`] = [s * -150, -0.4, z + LQ.espuma * 0.8];
  ANCH[`${nm}.CLARO`] = [-s * (XDC + 70), -0.4, z + LQ.hb * 0.6];
}
liquidoPlato("arriba", Z2, 1);
liquidoPlato("abajo", Z1, -1);
// la lámina que rebosa: de la cresta del vertedero, curva hacia abajo, hasta la superficie del bajante (o el corte)
function lamina(nm, z, s, zFin) {
  const zs = z + PL.hw + LQ.cresta, x0 = s > 0 ? XDC : -XDC, pts = [];
  const caida = zs - zFin;
  for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([x0 + s * 75 * Math.sqrt(t), zs + 4 - caida * t * t]); }
  const poly = [[x0 - s * T, z + PL.hw], [x0 - s * T, zs + 8], ...pts, ...pts.slice().reverse().map(([x, zz]) => [x + s * 9, zz - 2]).slice(0, -1), [x0 + s * 2, z + PL.hw]];
  liq(`${nm}.lamina`, poly);
}
lamina("arriba", Z2, 1, Z1 + LQ.hb + LQ.aireado);
lamina("abajo", Z1, -1, ZB);
// la lámina del plato de encima, que cae por su bajante hasta la capa aireada sobre el plato de arriba
liq("encima.lamina", rectXZ(-XDC - 84, -XDC - 75, Z2 + LQ.hb + LQ.aireado, ZT));

/* ====================================================================
   4 · las flechas: el vapor que sube (naranja) y el líquido que cruza y baja (azul), en un plano un poco delante del corte
   ==================================================================== */
function arrow(name, pts, { head = 11, w = 4.5, cls = "pp-flujo", hcls = "pp-flecha", y = 4 } = {}) {
  const P3 = pts.map(([x, z]) => [x, y, z]);
  const sc = P3.map(at), n = sc.length;
  const hw = (w * 1.05) / KS, shapes = [];
  for (let i = 1; i < n; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], L = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / L, nz = (bx - ax) / L;
    shapes.push(A.prism(FY, [[ax + nx * hw, az + nz * hw], [bx + nx * hw, bz + nz * hw], [bx - nx * hw, bz - nz * hw], [ax - nx * hw, az - nz * hw]], y - 0.3, y, {}));
  }
  const b = sc[n - 1];
  let j = n - 2; while (j > 0 && Math.hypot(sc[j][0] - b[0], sc[j][1] - b[1]) < head) j--;
  const a = sc[j], Lh = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / Lh, uy = (b[1] - a[1]) / Lh;
  const base = [b[0] - ux * head, b[1] - uy * head];
  const d = sc.slice(0, j + 1).map(([x, yy], i) => (i ? "L" : "M") + r10(x) + " " + r10(yy)).join("") + "L" + r10(base[0]) + " " + r10(base[1]);
  const tri = `M${r10(b[0])} ${r10(b[1])}L${r10(base[0] - uy * w)} ${r10(base[1] + ux * w)}L${r10(base[0] + uy * w)} ${r10(base[1] - ux * w)}Z`;
  put(name, P3[Math.floor(n / 2)], `<path class="${cls}" d="${d}"/><path class="${hcls}" d="${tri}"/>`, shapes);
}
{
  const V = { cls: "pp-vapor", hcls: "pp-vapor-p", w: 3.6, head: 9 };
  for (const x of [-120, 70]) arrow(`vapor.abajo${x}`, [[x, ZB + 30], [x, Z1 - 30]], V);
  for (const x of [-150, 0, 150]) arrow(`vapor.medio${x}`, [[x, Z1 + LQ.espuma + 30], [x, Z2 - 40]], V);
  for (const x of [-110, 90]) arrow(`vapor.arriba${x}`, [[x, Z2 + LQ.espuma + 30], [x, ZT - 30]], V);
  const L_ = { w: 3.6, head: 9 };
  arrow("liq.arriba", [[-XDC + 70, Z2 + 62], [XDC - 60, Z2 + 62]], L_);
  arrow("liq.abajo", [[XDC - 70, Z1 + 62], [-XDC + 60, Z1 + 62]], L_);
  arrow("liq.bajante", [[XDC + 95, Z2 - 90], [XDC + 95, Z1 + LQ.hb + LQ.aireado + 20]], L_);
  arrow("liq.bajante-abajo", [[-XDC - 105, Z1 - 30], [-XDC - 105, ZB + 20]], L_);
  arrow("liq.encima", [[-XDC - 110, ZT - 30], [-XDC - 110, Z2 + LQ.hb + LQ.aireado + 20]], L_);
  ANCH.VAPOR = [0, 4, (Z1 + Z2) / 2 + 60];
}

/* ====================================================================
   4b · el detalle: el vapor que sube por las dos columnas de orificios del borde del área perforada y el líquido que
   pasa bajo el delantal, con sus anclas (las de la vista entera no van)
   ==================================================================== */
if (DET) {
  for (const key of Object.keys(ANCH)) delete ANCH[key];
  const V = { cls: "pp-vapor", hcls: "pp-vapor-p", w: 3.4, head: 9 };
  const xs = [203, 175];
  xs.forEach((x, i) => arrow(`d.vapor${i}`, [[x, Z1 - 45], [x, Z1 + 62]], V));
  arrow("d.liq", [[XDC + 70, Z1 + 20], [XDC - 45, Z1 + 20]], { w: 3.4, head: 9 });
  // la cota de la luz: del borde de abajo del delantal a la cubierta, junto al delantal
  const C_ = { cls: "pp-cota", hcls: "pp-cota-p", w: 2.6, head: 7, y: 5 }, xc = XDC + 16;
  arrow("d.cota-arriba", [[xc, Z1 + 29], [xc, Z1 + PL.hap]], C_);
  arrow("d.cota-abajo", [[xc, Z1 + 11], [xc, Z1]], C_);
  liq("d.cota-tope", rectXZ(XDC, xc + 8, Z1 + PL.hap - 0.25, Z1 + PL.hap + 0.25), { cls: "pp-cota-p", y0: 5 });
  const xa = XDC - T / 2, za = Z1 + PL.hap;                          // el borde de abajo del delantal del plato de arriba
  ANCH.D_DELANTAL = [xa, -1, za + 25];
  ANCH.D_LUZ = [XDC + 16, 5, Z1 + PL.hap / 2];
  ANCH.D_LIQ = [XDC + 8, -0.4, Z1 + 62];
  ANCH.D_SELLO = [XDC + 4, -20, Z1];
  ANCH.D_BORDE = [XDC - PL.calma + 2, -45, Z1];
  ANCH.D_ORIFICIO = [182, -4.5 - 4 * PL.paso * Math.sqrt(3) / 2, Z1];
  ANCH.D_VAPOR = [xs[0], 4, Z1 - 25];
}

/* ====================================================================
   5 · la mano de referencia, apoyada en el canto de arriba de la carcasa (../persona.mjs, manoEnBorde)
   ==================================================================== */
// en el detalle la mano queda fuera del círculo: se registra para el audit (es la que apoya el tramo), sin dibujarse
{
  const hacia = G.mul3(radial(MN.phi), -1), tg = tang(MN.phi);
  const c0 = G.add3(bordeMano, [0, 0, -CO.t / 2]);
  const m = manoEnBorde({ P, borde: bordeMano, hacia, lado: "der", mm: 1, alto: MN.alto, adentro: MN.adentro, gira: MN.gira,
    apoyo: canto(G.add3(c0, G.mul3(tg, -90)), G.add3(c0, G.mul3(tg, 90)), CO.t / 2) });
  m.shapes.forEach(record);
  if (!DET) put("mano", m.ref, m.svg, m.shapes);
  for (const q of m.aparte || []) { q.shapes.forEach(record); if (!DET) put(q.name, q.ref, q.svg, q.shapes); }
  if (!DET) ANCH.MANO = m.anclas.MANO;
}

/* ---------- orden y salida ---------- */
if (process.env.PP_ITEM) {
  for (const nm of process.env.PP_ITEM.split(",")) {
    const me = R_.items.find((it) => it.name === nm);
    for (const it of R_.items) {
      if (it === me) continue;
      const o = A.overlapsOf([me, it], PA, { step: STEP });
      for (const pp of o.pairs) console.log(nm, "|", it.name, "  ", pp.front.map((f) => f.area.toFixed(1)).join(" / "));
    }
  }
  process.exit(0);
}
if (DET) {
  const cx = W_ / 2, cy = H_ / 2, rr = RDET + 4;
  const inView = (it) => it.shapes.some((sh) => {
    const bd = A.boundsOf(sh); if (!bd) return true;
    const [lo, hi] = Array.isArray(bd) ? bd : [bd.min, bd.max];
    const cs = []; for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) cs.push(k.iso([x / U, y / U, z / U], P));
    const x0 = Math.min(...cs.map((c) => c[0])), x1 = Math.max(...cs.map((c) => c[0])), y0 = Math.min(...cs.map((c) => c[1])), y1 = Math.max(...cs.map((c) => c[1]));
    return x1 > cx - rr && x0 < cx + rr && y1 > cy - rr && y0 < cy + rr;
  });
  const keep = R_.items.filter(inView);
  R_.items.splice(0, R_.items.length, ...keep);
}
const t0 = Date.now();
if (!FAST) A.settle(R_, PA, { step: STEP });
if (!FAST) console.log("orden:", ((Date.now() - t0) / 1000).toFixed(1), "s");
R_.items.sort((a, b) => a.key - b.key);

const shades = (f, t, s) => `--anatomy-paper:${f};--anatomy-face:${f};--anatomy-top:${t};--anatomy-shade-0:${s[0]};--anatomy-shade-1:${s[1]};--anatomy-shade-2:${s[2]};--anatomy-shade-3:${s[3]}`;
const flat = (c) => shades(c, c, [c, c, c, c]);
const ACERO = ["#EEF0F2", "#F7F8F9", ["#C9CED3", "#D6DADE", "#E1E4E7", "#ECEEF0"]];
const CSS = `.pp-cut{${flat("#C9CED3")}}.pp-ss,.pp-bolt{${shades(...ACERO)}}
.pp-liq{fill:#BCD0E6;fill-opacity:.55}.pp-espuma{fill:#BCD0E6;fill-opacity:.32}.pp-burbuja{fill:#FFFFFF;fill-opacity:.75;stroke:#7FA3C9;stroke-width:.5px}
.pp-orificio{fill:#5D666E}.pp-boca-cuello{fill:#8A96A3}.pp-boca-tapa{fill:#C9CED3}
.pp-flujo{fill:none;stroke:#2E5E9E;stroke-width:1.5px;stroke-linecap:round;stroke-linejoin:round}.pp-flecha{fill:#2E5E9E;stroke:none}
.pp-vapor{fill:none;stroke:#C2410C;stroke-width:1.5px;stroke-linecap:round;stroke-linejoin:round}.pp-vapor-p{fill:#C2410C;stroke:none}
.pp-cota{fill:none;stroke:#525C64;stroke-width:1px}.pp-cota-p{fill:#525C64;stroke:none}
.pp-det-fondo{fill:#FFFFFF;stroke:none}.pp-det-marco{fill:none;stroke:#525C64;stroke-width:1px}
${CSS_PERSONA}`;
const groups = R_.items.map((item) => `<g class="it" data-name="${item.name}">${item.svg}</g>`);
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
const svg = DET
  ? k.figureSvg({ width: W_, height: H_, label: "La luz bajo el delantal, ampliada", body: [`<style>${CSS}</style><defs><clipPath id="ppDet"><circle cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/></clipPath></defs><g class="pp-items" clip-path="url(#ppDet)"><circle class="pp-det-fondo" cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/>${groups.join("")}</g><circle class="pp-det-marco" cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/>`] })
  : k.figureSvg({ width: W_, height: H_, label: "Dos platos perforados en un tramo de la columna", body: [`<style>${CSS}</style><g class="pp-items">${groups.join("")}</g>`] });
const OUTD = join(HERE, "out");
mkdirSync(OUTD, { recursive: true });
const svgOut = compact(svg);
const base = DET ? "detalle" : "fig";
writeFileSync(join(OUTD, `${base}.svg`), svgOut);
writeFileSync(join(OUTD, "fig.css"), k.ISO_CSS);
writeFileSync(DET ? join(OUTD, "preview-detalle.html") : join(HERE, "preview.html"), k.pageHtml({ title: "Platos perforados", theme: "light", width: DET ? 400 : W_, body: `<div class="iso-stage">${svgOut}</div>`, script: "" }));
console.log("items", R_.items.length, "orificios por plato (mitad de atrás)", NH / 2, "scale", KS.toFixed(4), "svg", Math.round(svgOut.length / 1024), "KB");
writeFileSync(join(OUTD, `${base}_data.json`), JSON.stringify({ P, W: W_, H: H_, ANCLAS: ANCH, CDET, MDET, RDET }));
if (!FAST && !process.argv.includes("--orden")) A.auditOrExit(R_, PA, { crowd: [] });
