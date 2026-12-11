/* ====================================================================
   La columna empacada de rectificación por lotes al vacío en isométrico (skill anatomy), para el capítulo 35 del libro.
   Concepto: el calderín del lote con su chaqueta en dos zonas, la columna de empaque estructurado de gasa encima, el
   condensador horizontal con agua helada sobre su estructura, el divisor de reflujo, los recibidores de los cortes con
   su múltiple y la trampa fría antes de la bomba de vacío. El calderín y el cuerpo de la columna van abiertos por el
   plano y = 0, sin la mitad que mira al lector; lo demás va entero.
   Uso: node build.mjs [--audit] [--fast] [--orden]
   Unidades: 1 = 1 mm (el audit, en centímetros). Medidas en geo.mjs.
   ==================================================================== */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = process.env.ANATOMY_KIT || fileURLToPath(new URL("../../../.claude/skills/anatomy", import.meta.url));
const k = await import(KIT + "/kit/iso-kit.mjs");
const G = await import(KIT + "/kit/lathe.mjs");
const A = await import(KIT + "/kit/audit.mjs");
const { tubePieces, tubeSvg } = await import(KIT + "/kit/tube.mjs");
const X = await import(join(HERE, "xprism.mjs"));
const { TS } = await import(join(HERE, "geo.mjs"));
const { personaDePie, CSS_PERSONA } = await import(join(HERE, "../persona.mjs"));
const FAST = process.argv.includes("--fast");
const STEP = Number(process.env.TS_STEP || 0.5);
const PI = Math.PI, TAU = 2 * Math.PI, D2R = PI / 180;
const XD = [1, 0, 0], YD = [0, 1, 0], ZD = [0, 0, 1], YB = [0, -1, 0];
const ANCH = {};
const radial = (phi) => [Math.cos(phi * D2R), Math.sin(phi * D2R), 0];
const tang = (phi) => [-Math.sin(phi * D2R), Math.cos(phi * D2R), 0];
const CA = TS.cal, CJ = TS.chaqueta, CO = TS.col, EM = TS.emp, DI = TS.dist, CD = TS.cond, RC = TS.rec, TR = TS.trampa;
const Rv = CA.R, Rvo = CA.R + CA.t, Rc = CO.R, Rco = CO.R + CO.t;

/* ---------- la cámara ---------- */
const W_ = 1000, H_ = 1240;
const EXT = [
  [-Rvo - 300, 0, 0], [Rvo + 200, -900, 0], [-900, -900, 0], [900, 0, 0],
  [TS.persona.x - 300, TS.persona.y + 300, 0], [TS.persona.x, TS.persona.y, 1850],
  [0, 0, TS.vapor.sube + 200], [CD.vapor.x, CD.y - 300, TS.vapor.sube + 200],
  [CD.x0 - 400, CD.y - 400, CD.z + 400], [CD.x1 + 450, CD.y - 400, CD.z + 400], [CD.x1 + 450, CD.y + 400, CD.z - 400],
  [TR.x + 900, TR.y, 2200], [TR.x + 400, TR.y + 400, 0], [RC.x[0] - 400, RC.y + 400, 0],
];
const P = k.fitProjection(EXT, W_, H_, { pad: 14, azimuth: TS.AZ, elevation: TS.EL });
const C = X.xCam(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const V3 = G.viewOf(P), L3 = G.lightOf(P);
const KS = G.scaleOf(P);
const pr = (p) => C.pr(p[0], p[1], p[2]);
const r10 = (v) => { const t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ""); return t === "-0" ? "0" : t; };
const pth1 = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "Z";
const pthO = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("");
const BAND = (s) => { const Bd = [0, 0.2, 0.42, 0.62]; let t = 0; while (t < Bd.length && s >= Bd[t]) t++; return t; };
const circ2 = (c2, q) => `M${r10(c2[0] - q)} ${r10(c2[1])}a${r10(q)} ${r10(q)} 0 1 0 ${r10(2 * q)} 0a${r10(q)} ${r10(q)} 0 1 0 ${r10(-2 * q)} 0Z`;
let seed = 23;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* El dibujo va en milímetros; el audit, en centímetros (como la línea de vapor y el ciclón). */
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
  const host = (c) => { const o = cm(c); if (!o.piece) { o.piece = "frame"; o.ride = "frame"; } return o; };
  if (sh.cut) out.cut = Array.isArray(sh.cut) ? sh.cut.map(host) : host(sh.cut);
  CMC.set(sh, out);
  return out;
}
const PA = { ...P, scale: P.scale / U };
const R_ = A.recorder(PA, { order: [], spring: {} });
const record = (sh) => { R_.solid(cm(sh)); return sh; };
const put = (name, ref, svg, shapes = [], rest = {}) => { R_.put({ piece: "frame", ride: "frame", name, at: ref.map((v) => v * U), svg, shapes: shapes.map(cm), move: [0, 0, 0], ...rest }); };
const wrap = (body, cls) => (cls ? `<g class="${cls}">${body}</g>` : body);

/* ---------- caras planas ---------- */
const keyOfN = (n) => { const b = BAND(G.dot3(n, L3)); return b >= 4 ? `<path class="iso-top" d="D"/>` : `<path class="iso-shade" data-shade="${b}" d="D"/>`; };
const faceSvg = (d, cls, tone = "mid", n = null) => `<g class="iso-solid ${cls}"><path class="iso-fill" d="${d}"/>${n ? keyOfN(n).replace("D", d) : `<path class="iso-shade" data-shade="0" d="${d}"/>`}<path class="iso-line iso-edge" data-tone="${tone}" d="${d}"/></g>`;

/* ---------- piezas sencillas ---------- */
function box(name, [x0, y0, z0], [x1, y1, z1], { cls = "cv-paint", r = 0.4, steps = 2, extra = "", inner = "", owner = name, ground, ref, rec = true, cut } = {}) {
  const plan = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r };
  const sh = A.box([x0, y0, z0], [x1, y1, z1], { name, owner, ...(ground ? { ground } : {}), ...(cut ? { cut } : {}) });
  if (rec) record(sh);
  put(name, ref || [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], wrap(S(k.slabOf(plan, z0, z1 - z0, P, steps, 0), { tone: "mid", inner }), cls) + extra, [sh]);
  return sh;
}
function fp(name, F, poly, s0, s1, { cls = "cv-paint", extra = "", cap = "auto", owner = name, ref = null, ground, rec = true, skip = null, seated, cut } = {}) {
  const sh = A.prism(F, poly, s0, s1, { name, owner, ...(ground ? { ground } : {}), ...(seated ? { seated } : {}), ...(cut ? { cut } : {}) });
  if (rec) record(sh);
  const cu = poly.reduce((q, p) => q + p[0], 0) / poly.length, cv = poly.reduce((q, p) => q + p[1], 0) / poly.length;
  const centre = ref || G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cu)), G.mul3(F.v, cv));
  put(name, centre, X.prismSvg(C, poly, s0, s1, { F, tone: "mid", cls, cap, skip }) + extra, [sh]);
  return sh;
}
const ngon = (r, m, ph = 0) => Array.from({ length: m }, (_, i) => { const t = (TAU * i) / m + ph; return [r * Math.cos(t), r * Math.sin(t)]; });
function disc(name, F, s0, s1, r, { cls = "cv-cs", extra = "", owner = name, n = 0, ground, rec = true, cap = "auto", ph = 0, ref, cut } = {}) {
  const m = n || Math.max(16, Math.min(72, Math.round((r * KS) / 1.1)));
  const sh = A.disc(F, Math.min(s0, s1), Math.max(s0, s1), r, { name, owner, ...(ground ? { ground } : {}), ...(cut ? { cut } : {}) });
  if (rec) record(sh);
  put(name, ref || G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), X.prismSvg(C, ngon(r, m, ph), Math.min(s0, s1), Math.max(s0, s1), { F, tone: "mid", cls, cap }) + extra, [sh]);
  return sh;
}
function turned(name, F, meridian, { cls = "cv-cs", extra = "", owner = name, steps = 48, rec = true, ref, cut, rims, hole } = {}) {
  const paths = G.lathe(meridian, F, P, { steps, ...(rims ? { rims } : {}), ...(hole ? { hole } : {}) });
  const sh = A.lathe(F, meridian, { name, owner, ...(cut ? { cut } : {}) });
  if (rec) record(sh);
  const s0 = Math.min(...meridian.map((q) => q[0])), s1 = Math.max(...meridian.map((q) => q[0]));
  put(name, ref || G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), wrap(S(paths, { tone: "mid" }), cls) + extra, [sh]);
  return sh;
}

/* ====================================================================
   el barrido (del ciclón y la línea de vapor): una sección (s, r) que gira alrededor de un eje, cara por cara, de
   atrás hacia adelante; cada arista se dibuja con la cara visible que va después
   ==================================================================== */
function sweepSvg({ F, profile, a0, a1, steps = 0, smooth = [], skip = [], capA = "end", capB = "end", cls = "cv-ss", cutCls = "cv-cut", tone = "mid", noEdge = [] }) {
  const m = profile.length;
  const n = steps || Math.max(2, Math.ceil(Math.abs(a1 - a0) / (5 * D2R)));
  const pt = (phi, s, r) => G.add3(G.add3(F.o, G.mul3(F.a, s)), G.add3(G.mul3(F.u, r * Math.cos(phi)), G.mul3(F.v, r * Math.sin(phi))));
  const phis = Array.from({ length: n + 1 }, (_, i) => a0 + ((a1 - a0) * i) / n);
  const Pg = phis.map((phi) => profile.map(([s, r]) => pt(phi, s, r)));
  const sc = profile.reduce((q, p) => q + p[0], 0) / m, rc = profile.reduce((q, p) => q + p[1], 0) / m;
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
    if (Math.hypot(ds, dr) < 1e-9 || (profile[j][1] < 1e-9 && profile[j2][1] < 1e-9)) { faces.push(null); continue; }
    const ns = wind * dr, nr = -wind * ds;
    const er4 = G.add3(G.mul3(F.u, Math.cos(pm)), G.mul3(F.v, Math.sin(pm)));
    let nn = G.add3(G.mul3(F.a, ns), G.mul3(er4, nr));
    if (G.len3(nn) < 1e-9) { faces.push(null); continue; }
    nn = G.unit3(nn);
    faces.push({ i, j, q, n: nn, vis: G.dot3(nn, V3) > 1e-6, d: G.dot3(cen, V3) });
  }
  const capOf = (i, mode, sign) => {
    if (mode === "none") return null;
    const pts = Pg[i], cen = pts.reduce((a, b) => G.add3(a, b), [0, 0, 0]).map((v) => v / m);
    const t = G.sub3(pt(phis[i] + sign * 1e-3, sc, rc), pt(phis[i], sc, rc));
    const nn = G.unit3(t);
    return { cap: true, i, pts, n: nn, vis: G.dot3(nn, V3) > 1e-6, d: G.dot3(cen, V3), mode };
  };
  const cA = capOf(0, capA, -Math.sign(a1 - a0)), cB = capOf(n, capB, Math.sign(a1 - a0));
  const vis = (f) => !!(f && f.vis);
  const order = faces.filter(vis).sort((p, q) => p.d - q.d);
  const caps = [cA, cB].filter((c) => c && c.vis);
  const paint = [...order, ...caps].sort((p, q) => p.d - q.d);
  const rank = new Map(paint.map((f, r) => [f, r]));
  const edges = new Map(paint.map((f) => [f, []]));
  const later = (a, b) => (!vis(a) ? b : !vis(b) ? a : rank.get(a) > rank.get(b) ? a : b);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    if (noEdge.includes(j)) continue;
    const fa = faces[fid(i, (j - 1 + m) % m)], fb = faces[fid(i, j)];
    const corner = !smooth.includes(j);
    const draw = vis(fa) !== vis(fb) || (corner && vis(fa) && vis(fb));
    if (draw) edges.get(later(fa, fb)).push([Pg[i][j], Pg[i + 1][j]]);
  }
  for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) {
    const j2 = (j + 1) % m, e = [Pg[i][j], Pg[i][j2]];
    if (i === 0 || i === n) {
      const f = faces[fid(i === 0 ? 0 : n - 1, j)], c = i === 0 ? cA : cB;
      if (!c) continue;
      if (vis(c)) edges.get(c).push(e);
      else if (vis(f)) edges.get(f).push(e);
      continue;
    }
    const fa = faces[fid(i - 1, j)], fb = faces[fid(i, j)];
    if (vis(fa) !== vis(fb)) edges.get(later(fa, fb)).push(e);
  }
  const out = [];
  const keyOf = (f) => { if (f.cap && f.mode === "cut") return `<path class="iso-shade" data-shade="0" d="D"/>`; return keyOfN(f.n); };
  let runKey = null, runCls = null, runD = [], runE = [];
  const flush = () => { if (runKey !== null) { out.push(`<g class="iso-solid ${runCls}" data-seamless="">` + runKey.replace("D", runD.join("")) + (runE.length ? `<path class="iso-line iso-edge" data-tone="${tone}" d="${runE.join("")}"/>` : "") + "</g>"); } runKey = null; runD = []; runE = []; };
  for (const f of paint) {
    const pts = f.cap ? f.pts : f.q;
    const key = keyOf(f), c2 = f.cap && f.mode === "cut" ? cutCls : cls;
    if (key !== runKey || c2 !== runCls) { flush(); runKey = key; runCls = c2; }
    runD.push(pth1(pts.map(pr)));
    for (const [p, q] of edges.get(f)) { const a = pr(p), b = pr(q); runE.push("M" + r10(a[0]) + " " + r10(a[1]) + "L" + r10(b[0]) + " " + r10(b[1])); }
  }
  flush();
  return out.join("");
}

/* ---------- los cortes del audit: semiespacios y cuñas ---------- */
const BIG = 30000;
const halfSpaceAt = (n, o) => { n = G.unit3(n); const p = G.unit3(Math.abs(n[2]) < 0.9 ? G.cross3(ZD, n) : G.cross3(XD, n)); return A.orientedBox(G.add3(o, G.mul3(n, BIG)), [n, p, G.cross3(n, p)], [BIG, BIG, BIG], { name: "corte" }); };
const wedgeCutsF = (F, a0, a1) => { const p0 = a0 * D2R, p1 = a1 * D2R; return [halfSpaceAt(G.sub3(G.mul3(F.u, Math.sin(p0)), G.mul3(F.v, Math.cos(p0))), F.o), halfSpaceAt(G.add3(G.mul3(F.u, -Math.sin(p1)), G.mul3(F.v, Math.cos(p1))), F.o)]; };
const FRONT = halfSpaceAt(YD, [0, 0, 0]);                 // lo que mira al lector: y > 0
// los marcos: un eje vertical en (x, y); el plano del corte (y = 0) para las caras planas
const FV = (x, y = 0) => ({ o: [x, y, 0], a: ZD, u: XD, v: YD });
const FY = { o: [0, 0, 0], a: YD, u: XD, v: ZD };
const FZ = { o: [0, 0, 0], a: ZD, u: XD, v: YD };
const SECT = [[180, 255], [255, 330], [330, 360]];

/* una pieza de revolución alrededor de un eje vertical, en su mitad de atrás (φ ∈ [180°, 360°]): prof en (r, z) */
function revV(name, xa, prof, { cls = "cv-ss", owner = name, sectors = SECT, skip = [], smooth = [], rec = true, ref = null, extras = null, cut = [], ya = 0, steps0 = 6, noEdge = [], ground = false } = {}) {
  const F = FV(xa, ya);
  const profile = prof.map(([r, z]) => [z, r]);
  const rmax = Math.max(...prof.map((q) => q[0])), zc = prof.reduce((q, p) => q + p[1], 0) / prof.length;
  const out = [];
  for (const [a0, a1] of sectors) {
    const steps = Math.max(3, Math.round((a1 - a0) / steps0));
    const svg = sweepSvg({ F, profile, a0: a0 * D2R, a1: a1 * D2R, cls, capA: "none", capB: "none", skip, smooth, steps, noEdge }) + (extras ? extras(a0, a1) : "");
    const full = a1 - a0 >= 360 - 1e-6;
    const sh = A.lathe(F, profile, { name: `${name}.${Math.round(a0)}`, owner, cut: [...(full ? [] : wedgeCutsF(F, a0, a1)), ...cut], ...(ground ? { ground } : {}) });
    if (rec) record(sh);
    const am = ((a0 + a1) / 2) * D2R, rr = ref ?? rmax * 0.8;
    put(sectors.length > 1 ? `${name}.${Math.round(a0)}` : name, [xa + rr * Math.cos(am), ya + rr * Math.sin(am), zc], svg, [sh]);
    out.push(sh);
  }
  return out;
}
/* una cara del corte: polígono en (x, z) en el plano y = 0 (un prisma delgado detrás del plano) */
const capPolys = [];
function cap(name, polyXZ, { cls = "cv-cut", owner = name, rec = true, tone = "mid", extra = "", y0 = 0, ground = false } = {}) {
  const d = pth1(polyXZ.map(([x, z]) => pr([x, y0, z])));
  const sh = A.prism(FY, polyXZ, y0 - 0.3, y0, { name, owner, ...(ground ? { ground } : {}) });
  if (rec) record(sh);
  const cx = polyXZ.reduce((q, p) => q + p[0], 0) / polyXZ.length, cz = polyXZ.reduce((q, p) => q + p[1], 0) / polyXZ.length;
  put(name, [cx, y0, cz], faceSvg(d, cls, tone) + extra, [sh]);
  capPolys.push({ name, poly: polyXZ });
}
const mirrorAt = (xa, polyRZ, s) => polyRZ.map(([r, z]) => [xa + s * r, z]);
function capsLR(name, xa, prof, opts = {}) { cap(`${name}.der`, mirrorAt(xa, prof, 1), opts); cap(`${name}.izq`, mirrorAt(xa, prof, -1), opts); }
// una pieza vertical cortada: la mitad de atrás y sus dos caras del corte
function vert(name, xa, prof, { cls = "cv-ss", cutCls = "cv-cut", owner = name, sectors = SECT, skip = [], smooth = [], extras = null, cut = [], noCaps = false, noEdge = [], ground = false } = {}) {
  const shapes = revV(name, xa, prof, { cls, owner, sectors, skip, smooth, extras, cut, noEdge, ground });
  if (!noCaps) capsLR(`${name}.corte`, xa, prof, { cls: cutCls, owner, ground });
  return shapes;
}
const ringRZ = (r0, r1, z0, z1) => [[r0, z0], [r1, z0], [r1, z1], [r0, z1]];

/* un tramo horizontal a lo largo de x, en el plano del corte, a la altura zc: la mitad de atrás (φ desde +z hacia −y,
   φ ∈ [0°, 180°]) y las dos caras del corte, arriba y abajo */
const FHx = (zc) => ({ o: [0, 0, zc], a: XD, u: ZD, v: YB });
const SECTX = [[0, 25], [25, 100], [100, 180]];
function horiz(name, x0, x1, zc, ri, ro, { cls = "cv-ss", cutCls = "cv-cut", owner = name, skip = [1, 3], cut = [], noCaps = false, rec = true } = {}) {
  const F = FHx(zc), profile = [[x0, ri], [x1, ri], [x1, ro], [x0, ro]];
  for (const [a0, a1] of SECTX) {
    const svg = sweepSvg({ F, profile, a0: a0 * D2R, a1: a1 * D2R, cls, capA: "none", capB: "none", skip, steps: Math.max(3, Math.round((a1 - a0) / 5)) });
    const sh = A.lathe(F, profile, { name: `${name}.${a0}`, owner, cut: [...wedgeCutsF(F, a0, a1), ...cut] });
    if (rec) record(sh);
    const am = ((a0 + a1) / 2) * D2R;
    put(`${name}.${a0}`, [(x0 + x1) / 2, -ro * Math.sin(am) * 0.8, zc + ro * Math.cos(am) * 0.8], svg, [sh]);
  }
  if (!noCaps) {
    cap(`${name}.corte-arriba`, [[x0, zc + ri], [x1, zc + ri], [x1, zc + ro], [x0, zc + ro]], { cls: cutCls, owner });
    cap(`${name}.corte-abajo`, [[x0, zc - ro], [x1, zc - ro], [x1, zc - ri], [x0, zc - ri]], { cls: cutCls, owner });
  }
}
/* un codo en el plano del corte: el toro de la mitad de atrás, alrededor del eje (paralelo a y) que pasa por c = [x, z];
   φ en el plano xz, desde +x hacia +z */
const arcXZ = (c, r, a0, a1, n = 0) => { const m = n || Math.max(6, Math.round(Math.abs(a1 - a0) / 4)); return Array.from({ length: m + 1 }, (_, i) => { const a = (a0 + ((a1 - a0) * i) / m) * D2R; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; }); };
const annXZ = (c, r0, r1, a0, a1) => [...arcXZ(c, r1, a0, a1), ...arcXZ(c, r0, a0, a1).reverse()];
function elbow(name, c, Rb, ri, ro, a0, a1, { cls = "cv-ss", cutCls = "cv-cut", owner = name, rec = true } = {}) {
  const F = { o: [c[0], 0, c[1]], a: YB, u: XD, v: ZD };
  const N = 9, prof = [];
  for (let i = 0; i <= N; i++) { const t = (PI * i) / N; prof.push([ro * Math.sin(t), Rb + ro * Math.cos(t)]); }
  for (let i = N; i >= 0; i--) { const t = (PI * i) / N; prof.push([ri * Math.sin(t), Rb + ri * Math.cos(t)]); }
  const smooth = [...Array.from({ length: N - 1 }, (_, i) => i + 1), ...Array.from({ length: N - 1 }, (_, i) => N + 2 + i)];
  const skip = [N, 2 * N + 1];
  const n = Math.max(6, Math.round(Math.abs(a1 - a0) / 6.5));
  // las facetas del toro, en dos mitades (la de adentro y la de afuera de la curva), para que cada una se ordene sola
  const am = (a0 + a1) / 2;
  for (const [b0, b1, tag] of [[a0, am, "a"], [am, a1, "b"]]) {
    const svg = sweepSvg({ F, profile: prof, a0: b0 * D2R, a1: b1 * D2R, cls, capA: "none", capB: "none", skip, smooth, steps: Math.max(3, Math.round(n / 2)) });
    const sh = A.lathe(F, prof, { name: `${name}.${tag}`, owner, cut: wedgeCutsF(F, b0, b1) });
    if (rec) record(sh);
    const ac = ((b0 + b1) / 2) * D2R;
    put(`${name}.${tag}`, [c[0] + Rb * Math.cos(ac), -ro * 0.5, c[1] + Rb * Math.sin(ac)], svg, [sh]);
  }
  cap(`${name}.corte-afuera`, annXZ(c, Rb + ri, Rb + ro, a0, a1), { cls: cutCls, owner });
  cap(`${name}.corte-adentro`, annXZ(c, Rb - ro, Rb - ri, a0, a1), { cls: cutCls, owner });
}
/* un líquido o una mezcla en el plano del corte (un poco detrás de las caras del metal): no sostiene nada */
function liq(name, polyXZ, { cls = "cv-liq", extra = "", y0 = -0.4, line = "" } = {}) {
  const d = pth1(polyXZ.map(([x, z]) => pr([x, y0, z])));
  const sh = A.prism(FY, polyXZ, y0 - 0.3, y0, { name, owner: "liquido" });
  const cx = polyXZ.reduce((q, p) => q + p[0], 0) / polyXZ.length, cz = polyXZ.reduce((q, p) => q + p[1], 0) / polyXZ.length;
  put(name, [cx, y0, cz], `<path class="${cls}" d="${d}"/>` + (line ? `<path class="${line}" d="${d}"/>` : "") + extra, [sh]);
}
const rectXZ = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/* ---------- los tubos de afuera (vapor, condensado, venteo, salida del fondo): tubos del kit con sus codos ---------- */
// la forma de un trozo, sin los puntos casi repetidos (un tramo de una fracción de milímetro, con su tapa plana torcida,
// sobresale del trozo tanto como su radio)
function tubeShape(part) {
  const pts = [], rr = [];
  part.points.forEach((q, i) => { if (!pts.length || G.len3(G.sub3(q, pts[pts.length - 1])) > 1 || i === part.points.length - 1) { if (pts.length > 1 && i === part.points.length - 1 && G.len3(G.sub3(q, pts[pts.length - 1])) <= 1) { pts.pop(); rr.pop(); } pts.push(q); rr.push(part.radii[i]); } });
  return A.tube(pts, rr);
}
function tubeItems(name, route, r, { cls = "cv-cs", owner = name, gaps = [], ends = [true, true], free = [false, false], maxLength = 300, caps = true, breaks = [], spacing = 0 } = {}) {
  R_.route(name, route.map((p) => p.map((v) => v * U)), r * U, { owner: name, gaps: gaps.map(([a, b]) => [a * U, b * U]), ends, free, piece: "frame", move: [0, 0, 0], ride: "frame" });
  tubePieces(route, r, P, { maxLength, spacing: spacing || Math.max(2, Math.min(40, r * 0.5)), gaps, caps, breaks }).forEach((part, index) => {
    const svg = tubeSvg(part, { tone: "mid" });
    if (process.env.TS_CHUNKS && name === process.env.TS_CHUNKS) { const t = tubeShape(part); console.log(name, index, t.points.length, JSON.stringify(t.points.slice(-3).map((q) => q.map((v) => +v.toFixed(1)))), JSON.stringify(t.points.slice(0, 2).map((q) => q.map((v) => +v.toFixed(1)))), t.radii.slice(-2)); }
    R_.put({ piece: "frame", ride: "frame", at: part.mid.map((v) => v * U), svg: wrap(svg, cls), move: [0, 0, 0], name: `${name}:${index}`, route: name, chunk: index, shapes: [cm(tubeShape(part))] });
  });
}
function route(name, ctl, r, bend, opts = {}) {
  const line = G.fillet(ctl, bend, 12, { P, tube: r });
  // breakAt: una función de un punto; el tubo se parte donde cambia de signo (donde cruza una pared)
  const breaks = [...(opts.breaks || [])];
  for (const fn of opts.breakAt || []) { let walked = 0; for (let i = 1; i < line.length; i++) { const a = fn(line[i - 1]), b = fn(line[i]); const L = G.len3(G.sub3(line[i], line[i - 1])); if (Math.sign(a) !== Math.sign(b)) breaks.push(walked + (L * a) / (a - b)); walked += L; } }
  tubeItems(name, line, r, { ...opts, breaks });
  return line;
}


/* ---------- piezas comunes ---------- */
const SECTF = [[0, 90], [90, 180], [180, 270], [270, 360]];   // una pieza entera alrededor de un eje vertical
const SEMI = [[180, 360]];                                     // una cara plana de la mitad de atrás, en un solo trozo
const ell = (R, h, zc, sg) => (r) => zc + sg * h * Math.sqrt(Math.max(0, 1 - (r / R) ** 2));
// los puntos de un cuarto de elipse (r, z) de r = ra a r = rb
const ellPts = (f, ra, rb, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * (PI / 2); const r = ra + (rb - ra) * Math.sin(t); return [r, f(r)]; });
const smoothIdx = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
const fz = (x, y, z) => ({ o: [x, y, z], a: ZD, u: XD, v: YD });
// las bridas: los puntos de los pernos sobre la cara de arriba, en la mitad que se ve
function bolts(F, s, r, n, { all = false } = {}) {
  const pts = [];
  for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * TAU; if (all || G.dot3(G.radialOf(F, t), V3) > -0.25) pts.push(at(G.pointOf(F, s + 0.5, r, t))); }
  return Dots(pts, { size: 0.7, tone: "mid" });
}
// un par de bridas con su junta a lo largo de F.a, desde s0; devuelve la s de la cara de afuera
function flanges(name, F, s0, R, T, { cls = "cv-ss", owner = name, n = 8, rb = 0 } = {}) {
  disc(`${name}.brida0`, F, s0, s0 + T, R, { cls, owner });
  disc(`${name}.junta`, F, s0 + T, s0 + T + 3, R - Math.min(25, R * 0.2), { cls: "cv-gasket", owner });
  disc(`${name}.brida1`, F, s0 + T + 3, s0 + 2 * T + 3, R, { cls, owner, extra: bolts(F, s0 + 2 * T + 3, rb || R * 0.8, n) });
  return s0 + 2 * T + 3;
}
// la boquilla vertical sobre una cabeza de revolución (eje en x = 0, y = 0): de la superficie z = surf(r) hasta zf
function neckOn(name, x, y, ro, zf, surf, hosts, { cls = "cv-ss", owner = name, down = false, axis = [0, 0] } = {}) {
  const sg = down ? -1 : 1;
  const F = { o: [x, y, 0], a: [0, 0, sg], u: XD, v: [0, sg, 0] };
  const start = (t) => { const p = G.pointOf(F, 0, ro, t); return sg * surf(Math.hypot(p[0] - axis[0], p[1] - axis[1])); };
  let low = 1e9; for (let i = 0; i < 48; i++) low = Math.min(low, start((i / 48) * TAU));
  const s1 = sg * zf;
  put(`${name}.cuello`, [x, y, (sg * low + zf) / 2], wrap(S(G.saddleOf(F, ro, start, s1, P), { tone: "mid" }), cls), [record(A.disc(F, low - 12, s1, ro, { name: `${name}.cuello`, owner, seated: true, cut: hosts }))]);
  return F;
}
// la válvula de bola: el cuerpo (una esfera), el vástago y la palanca; c el centro, ax el sentido del tubo
function valve(name, c, ax, Rb, { owner = name, lever = null } = {}) {
  const sh = record(A.ball(c, Rb, { name: `${name}.cuerpo`, owner }));
  put(`${name}.cuerpo`, c, wrap(S(G.sphereOf(c, Rb, P), { tone: "mid" }), "cv-cast"), [sh]);
  const up = Math.abs(ax[2]) > 0.9 ? (lever || XD) : ZD;
  const Fs = { o: c, a: up, u: G.unit3(G.cross3(up, ax)), v: ax };
  disc(`${name}.vastago`, Fs, Math.sqrt(Rb * Rb - 64) - 2, Rb + 18, 8, { cls: "cv-cast", owner });
  const lv = G.unit3(G.cross3(up, Fs.u));
  const FL = { o: G.add3(c, G.mul3(up, Rb + 18)), a: up, u: lv, v: Fs.u };
  fp(`${name}.palanca`, FL, [[-8, -7], [Rb * 3.4, -7], [Rb * 3.4, 7], [-8, 7]], 0, 6, { cls: "cv-lever", owner });
  return { c, Rb };
}
const entry = (Rb, r) => Math.sqrt(Math.max(0, Rb * Rb - r * r)) - 0.3;
// un punto sobre la superficie de una esfera, en el sentido d desde su centro, donde entra un tubo de radio r
const onBall = (c, Rb, d, r) => G.add3(c, G.mul3(G.unit3(d), entry(Rb, r)));
// una esfera de unión (una te o un codo) que reciben los tubos
function tee(name, c, Rb, { owner = name } = {}) {
  const sh = record(A.ball(c, Rb, { name, owner }));
  put(name, c, wrap(S(G.sphereOf(c, Rb, P), { tone: "mid" }), "cv-ss"), [sh]);
  return { c, Rb };
}
// una cara plana horizontal de la mitad de atrás (un líquido, una rejilla): media elipse a la altura z, radio r, en (xa, ya)
function halfDisk(name, xa, z, r, { cls = "cv-aceite-sup", extra = "", y0 = 0, rec = false, owner = name } = {}) {
  const pts = []; for (let i = 0; i <= 48; i++) { const f = (180 + (i * 180) / 48) * D2R; pts.push(pr([xa + r * Math.cos(f), y0 + r * Math.sin(f), z])); }
  const sh = A.prism(FZ, [[xa - r, y0], [xa + r, y0], [xa + r, y0 - r], [xa - r, y0 - r]], z - 0.3, z, { name, owner, cut: [A.ring(fz(xa, y0, z - 5), 0, 10, r, r + 9000, {})] });
  if (rec) record(sh);
  put(name, [xa, y0 - r * 0.5, z], `<path class="${cls}" d="${pth1(pts)}"/>` + extra, [sh]);
}

/* ====================================================================
   1 · la losa del calderín, cortada por el plano y = 0, y las patas con su oreja sobre la chaqueta
   ==================================================================== */
// una pata cuadrada con su placa de base, de lados radial y tangencial, en el ángulo phi alrededor de (cx, cy): la cara de
// adentro a r0 del eje
function pataRad(name, cx, cy, phi, r0, w, z0, z1, { owner = name, base = 0, baseT = 12 } = {}) {
  const rd = radial(phi), tg = tang(phi), F = { o: [cx, cy, 0], a: ZD, u: rd, v: tg };
  const sq = (a, b) => [[r0 + w - a, -b], [r0 + w + a, -b], [r0 + w + a, b], [r0 + w - a, b]];
  if (base) {
    const c = G.add3([cx, cy, 0], G.mul3(rd, r0 + w));
    fp(`${name}.base`, F, sq(base, base), z0, z0 + baseT, { cls: "cv-paint", owner, ground: z0 <= 0.01,
      extra: Dots([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => at(G.add3(G.add3(c, G.mul3(rd, a * base * 0.74)), [tg[0] * b * base * 0.74, tg[1] * b * base * 0.74, z0 + baseT + 0.5]))), { size: 0.8, tone: "mid" }) });
  }
  fp(name, F, sq(w, w), z0 + (base ? baseT : 0), z1, { cls: "cv-paint", owner });
}
const PT = TS.patas, ZLOSA = PT.losa;
{
  const own = "losa", L = 860;
  const sh = record(A.box([-L, -L, 0], [L, 0, ZLOSA], { name: "losa", owner: own, ground: true }));
  put("losa", [0, -L / 2, ZLOSA / 2], wrap(S(k.slabOf({ x: -L, y: -L, w: 2 * L, d: L, r: 0 }, 0, ZLOSA, P, 1, 0), { tone: "mid" }), "cv-conc"), [sh]);
  cap("losa.corte", rectXZ(-L, L, 0, ZLOSA), { cls: "cv-conc-cut", owner: own, ground: true });
  ANCH.LOSA = [L * 0.7, -L * 0.3, ZLOSA];
}
const RJo = CJ.R + CJ.t;                                         // la chaqueta por fuera
{
  const own = "patas", h = PT.lado / 2;
  for (const phi of PT.phi) {
    const rd = radial(phi), tg = tang(phi), rc = RJo + h + 2, c = [rc * rd[0], rc * rd[1]];
    const sq = (w, z0, z1) => [[c[0] - w, c[1] - w, z0], [c[0] + w, c[1] + w, z1]];
    void sq; void c;
    pataRad(`pata${phi}`, 0, 0, phi, RJo + 2, h, ZLOSA, PT.zTop - 18, { owner: own, base: 105, baseT: 16 });
    // la oreja: la placa de arriba, soldada a la chaqueta, que descansa sobre la pata
    const Fo = { o: [0, 0, 0], a: ZD, u: rd, v: tg };
    fp(`oreja${phi}`, Fo, [[RJo - 1, -95], [rc + h + 16, -95], [rc + h + 16, 95], [RJo - 1, 95]], PT.zTop - 18, PT.zTop, { cls: "cv-ss", owner: "calderin" });
  }
  const c0 = radial(PT.phi[0]).map((v) => v * (RJo + h + 2));
  ANCH.PATA = [c0[0] - h, c0[1], 700];
}

/* ====================================================================
   2 · el calderín: cuerpo, cabeza de abajo y cabeza de arriba con la boca de la columna, cortados por y = 0; la chaqueta
   en dos zonas con el agua caliente; el aceite del lote, a media carga
   ==================================================================== */
const zBotIn = ell(Rv, Rv / 2, CA.z0, -1), zBotOut = ell(Rvo, Rv / 2 + CA.t, CA.z0, -1);
const zTopIn = ell(Rv, Rv / 2, CA.z1, 1), zTopOut = ell(Rvo, Rv / 2 + CA.t, CA.z1, 1);
const zJIn = ell(CJ.R, CJ.hIn, CA.z0, -1), zJOut = ell(RJo, CJ.hIn + CJ.t, CA.z0, -1);
const CAL = [];
{
  const own = "calderin";
  CAL.push(...vert("cal.cuerpo", 0, ringRZ(Rv, Rvo, CA.z0, CA.z1), { owner: own, skip: [0, 2], noEdge: [0, 1, 2, 3] }));
  // la cabeza de abajo: del vértice (r = 0) a la tangente, por dentro y por fuera
  // partida a la altura del residuo, para que la superficie se ordene sola con la pared de abajo y la de arriba
  const N = 14, lv = CA.nivel;
  const rl = Rv * Math.sqrt(1 - ((CA.z0 - lv) / (Rv / 2)) ** 2), ro = Rvo * Math.sqrt(1 - ((CA.z0 - lv) / (Rv / 2 + CA.t)) ** 2);
  CAL.push(...vert("cal.fondo", 0, [...ellPts(zBotIn, 0, rl, N), ...ellPts(zBotOut, 0, ro, N).reverse()], { owner: own, skip: [N], smooth: [...smoothIdx(1, N), ...smoothIdx(N + 2, 2 * N + 1)] }));
  CAL.push(...vert("cal.fondo-arriba", 0, [...ellPts(zBotIn, rl, Rv, N), ...ellPts(zBotOut, ro, Rvo, N).reverse()], { owner: own, skip: [N, 2 * N + 1], smooth: [...smoothIdx(1, N), ...smoothIdx(N + 2, 2 * N + 1)] }));
  // la cabeza de arriba, con la boca de la columna en el centro: de r = Rc a la tangente
  const inT = ellPts(zTopIn, Rc, Rv, N), outT = ellPts(zTopOut, Rco, Rvo, N).reverse();
  CAL.push(...vert("cal.tapa", 0, [...inT, ...outT], { owner: own, skip: [N, 2 * N + 1], smooth: [...smoothIdx(1, N), ...smoothIdx(N + 2, 2 * N + 1)] }));
  ANCH.CALDERIN = [Rvo * Math.cos(250 * D2R), Rvo * Math.sin(250 * D2R), 1900];
  ANCH.TAPA_CAL = [Rvo * 0.7 * Math.cos(215 * D2R), Rvo * 0.7 * Math.sin(215 * D2R), zTopOut(Rvo * 0.7)];
}
const CAL_IN = A.lathe(FV(0), [[CA.z0 - Rv / 2 - CA.t - 2, 0], ...ellPts(zBotOut, 0, Rvo, 20).map(([r, z]) => [z, r]).slice(1), [CA.z1, Rvo], ...ellPts(zTopOut, 0, Rvo, 20).reverse().map(([r, z]) => [z, r])].map(([s, r]) => [s, Math.max(r, 0)]), { name: "calderin.lleno" });
{
  // la chaqueta: la zona de abajo (la cabeza y un tramo corto del cuerpo), el anillo que separa las zonas, la zona de
  // arriba y el anillo de cierre
  const own = "chaqueta", N = 14;
  const inn = ellPts(zJIn, 0, CJ.R, N), out = ellPts(zJOut, 0, RJo, N).reverse();
  vert("chaq.a", 0, [...inn, [CJ.R, CJ.zA], [RJo, CJ.zA], ...out], { cls: "cv-ss", owner: own, skip: [N + 1], smooth: [...smoothIdx(1, N), ...smoothIdx(N + 4, 2 * N + 3)] });
  vert("chaq.sep", 0, ringRZ(Rvo, RJo, CJ.zA, CJ.zA + CJ.sep), { owner: own, skip: [3] });
  vert("chaq.b", 0, ringRZ(CJ.R, RJo, CJ.zA + CJ.sep, CJ.zB), { owner: own, skip: [0, 2], noEdge: [0, 1] });
  vert("chaq.cierre", 0, ringRZ(Rvo, RJo, CJ.zB, CJ.zB + CJ.sep), { owner: own, skip: [3] });
  // el agua caliente en el corte: la zona de abajo (en U) y la de arriba (a cada lado)
  const ua = [...ellPts(zJIn, -CJ.R, 0, 1).slice(0, 0)];
  void ua;
  const jIn = Array.from({ length: 41 }, (_, i) => { const r = -CJ.R + (2 * CJ.R * i) / 40; return [r, zJIn(Math.abs(r))]; });
  const vOut = Array.from({ length: 41 }, (_, i) => { const r = Rvo - (2 * Rvo * i) / 40; return [r, zBotOut(Math.abs(r))]; });
  liq("chaq.agua-a", [[-CJ.R, CJ.zA], ...jIn, [CJ.R, CJ.zA], [Rvo, CJ.zA], ...vOut, [-Rvo, CJ.zA]], { cls: "cv-agua" });
  for (const s of [1, -1]) liq(`chaq.agua-b${s > 0 ? "d" : "i"}`, rectXZ(s > 0 ? Rvo : -CJ.R, s > 0 ? CJ.R : -Rvo, CJ.zA + CJ.sep, CJ.zB), { cls: "cv-agua" });
  ANCH.CHAQUETA_A = [RJo * Math.cos(300 * D2R), RJo * Math.sin(300 * D2R), CA.z0 + 40];
  ANCH.CHAQUETA_B = [-RJo, 0, (CJ.zA + CJ.zB) / 2 + 60];
  ANCH.AGUA_CHAQ = [-(Rvo + CJ.R) / 2, 0, CJ.zA + 150];
}
{
  // el residuo al final del lote, dentro de la cabeza de abajo: la cara en el corte y la superficie, que se ve por arriba
  const lv = CA.nivel;
  const rl = lv >= CA.z0 ? Rv : Rv * Math.sqrt(1 - ((CA.z0 - lv) / (Rv / 2)) ** 2);
  const bot = Array.from({ length: 41 }, (_, i) => { const r = rl - (2 * rl * i) / 40; return [r, Math.min(lv, zBotIn(Math.abs(r)))]; });
  liq("cal.aceite", [[rl, lv], ...bot.slice(1, -1), [-rl, lv]], { cls: "cv-aceite" });
  // la superficie, en tajadas como las de la cabeza, para que cada una se ordene sola con su pared
  for (const [a0, a1] of SECT) {
    const pie = [[0, 0]]; const n = Math.max(4, Math.round((a1 - a0) / 5));
    for (let i = 0; i <= n; i++) { const f = (a0 + ((a1 - a0) * i) / n) * D2R; pie.push([(rl - 1) * Math.cos(f), (rl - 1) * Math.sin(f)]); }
    const sh = A.prism(FZ, pie, lv - 0.3, lv, { name: `cal.aceite-sup.${a0}`, owner: "liquido" });
    const am = ((a0 + a1) / 2) * D2R;
    put(`cal.aceite-sup.${a0}`, [rl * 0.6 * Math.cos(am), rl * 0.6 * Math.sin(am), lv], `<path class="cv-aceite-sup" d="${pth1(pie.map(([x, y]) => pr([x, y, lv])))}"/>`, [sh]);
  }
  ANCH.ACEITE = [rl * 0.35, 0, (lv + zBotIn(0)) / 2 + 10];
  ANCH.NIVEL = [-rl * 0.6, -rl * 0.3, lv];
}
// las boquillas de la chaqueta (agua caliente a presión): horizontales, con su brida y un tramo de tubo
function chaqNozzle(name, phi, zc, { owner = "chaqueta" } = {}) {
  const ro = 30.15, F = { o: [0, 0, zc], a: radial(phi), u: tang(phi), v: ZD };
  const s1 = RJo + 90;
  put(`${name}.cuello`, G.add3([0, 0, zc], G.mul3(radial(phi), RJo + 40)), wrap(S(G.saddleOf(F, ro, RJo, s1, P), { tone: "mid" }), "cv-ss"),
    [record(A.disc(F, Math.sqrt(RJo * RJo - ro * ro) - 6, s1, ro, { name: `${name}.cuello`, owner, seated: true, cut: [A.disc(FV(0), CA.z0 - 500, CJ.zB + 20, RJo, {})] }))]);
  const se = flanges(name, F, s1, 76, 16, { owner, n: 4 });
  route(`${name}.tubo`, [G.pointOf(F, se, 0, 0), G.pointOf(F, se + 150, 0, 0)], ro, 60, { cls: "cv-ss", owner, ends: [true, false], free: [false, true] });
  return G.pointOf(F, se + 150, 0, 0);
}
{
  ANCH.AGUA_ENTRA = chaqNozzle("chaq.ea", 245, 1050);
  chaqNozzle("chaq.sa", 295, 1050);
  chaqNozzle("chaq.eb", 228, 1190);
  ANCH.AGUA_SALE = chaqNozzle("chaq.sb", 312, 1470);
}
{
  // la salida del residuo: una boquilla en la cabeza de abajo, atrás, que baja por la chaqueta a su válvula
  const own = "residuo", FO = TS.fondo;
  const host = [A.lathe(FV(0), [[CA.z0 + 50, 0], [CA.z0 + 50, RJo], ...ellPts(zJOut, RJo, 0, 20).slice(1).map(([r, z]) => [z, r]).map(([z, r]) => [z, r])].map(([a, b]) => [a, b]), { name: "chaqueta.llena" })];
  const F = neckOn("residuo", FO.x, FO.y, FO.ro, FO.zBrida, zJOut, host, { owner: own, down: true });
  const Fd = { o: [FO.x, FO.y, 0], a: [0, 0, -1], u: XD, v: YB };
  const se = flanges("residuo", Fd, -FO.zBrida, FO.bridaR, FO.bridaT, { owner: own, n: 4 });
  const zs = -se;                                                  // la cara de abajo del par de bridas
  const cV = [FO.x, FO.y, zs - 95];
  const vv = valve("residuo.valvula", cV, ZD, 42, { owner: own, lever: YD });
  route("residuo.tubo1", [[FO.x, FO.y, zs], onBall(cV, 42, ZD, FO.ro)], FO.ro, 40, { cls: "cv-ss", owner: own });
  route("residuo.tubo2", [onBall(cV, 42, [0, 0, -1], FO.ro), [FO.x, FO.y, ZLOSA + 210], [FO.x + 380, FO.y, ZLOSA + 210]], FO.ro, 60, { cls: "cv-ss", owner: own, ends: [true, false], free: [false, true] });
  void vv;
  // la boca de la salida, vista por dentro bajo el aceite
  const bpts = []; for (let i = 0; i < 28; i++) { const t = (i / 28) * TAU; const x = FO.x + (FO.ri) * Math.cos(t), y = FO.y + FO.ri * Math.sin(t); bpts.push(pr([x, y, zBotIn(Math.hypot(x, y)) + 0.6])); }
  put("residuo.boca", [FO.x, FO.y, zBotIn(200) + 1], `<path class="cv-boca" d="${pth1(bpts)}"/>`, [A.disc(fz(FO.x, FO.y, zBotIn(200)), 0, 1, FO.ri, {})]);
  ANCH.RESIDUO = [FO.x + 300, FO.y, ZLOSA + 210 + FO.ro];
  ANCH.RESIDUO_VALV = G.add3(cV, [-42, 0, 0]);
}
const TOP_HOST = () => [...CAL, A.lathe(FV(0), [[CA.z1 - 5, 0], [CA.z1 - 5, Rvo], ...ellPts(zTopOut, Rvo, 0, 22).slice(1).map(([r, z]) => [z, r])], { name: "calderin.arriba" })];
{
  // la mirilla de la cabeza: el cuello, la brida, el vidrio y el anillo apernado
  const own = "mirilla", M = TS.mirilla;
  neckOn("mirilla", M.x, M.y, M.ro, M.z, zTopOut, TOP_HOST(), { owner: own });
  const F = fz(M.x, M.y, 0);
  disc("mirilla.brida", F, M.z, M.z + M.bridaT, M.bridaR, { cls: "cv-ss", owner: own });
  disc("mirilla.vidrio", F, M.z + M.bridaT, M.z + M.bridaT + 16, M.ro + 14, { cls: "cv-glass", owner: own });
  disc("mirilla.anillo", F, M.z + M.bridaT + 16, M.z + 2 * M.bridaT + 16, M.bridaR, { cls: "cv-ss", owner: own, extra: `<path class="cv-glass-hole" d="${pth1(Array.from({ length: 40 }, (_, i) => pr(G.pointOf(F, M.z + 2 * M.bridaT + 16.4, M.ro - 4, (i / 40) * TAU))))}"/>` + bolts(F, M.z + 2 * M.bridaT + 16, M.bridaR - 16, 8) });
  ANCH.MIRILLA = [M.x, M.y + M.bridaR, M.z + M.bridaT];
}
{
  // el rompe-vacío: una boquilla chica con su válvula y la línea del nitrógeno
  const own = "rompe", Rm = TS.rompe;
  neckOn("rompe", Rm.x, Rm.y, Rm.ro, Rm.z, zTopOut, TOP_HOST(), { owner: own });
  const F = fz(Rm.x, Rm.y, 0);
  const se = flanges("rompe", F, Rm.z, Rm.bridaR, Rm.bridaT, { owner: own, n: 4 });
  const cV = [Rm.x, Rm.y, se + 80];
  valve("rompe.valvula", cV, ZD, 30, { owner: own, lever: YD });
  route("rompe.tubo1", [[Rm.x, Rm.y, se], onBall(cV, 30, [0, 0, -1], Rm.ro)], Rm.ro, 30, { cls: "cv-ss", owner: own });
  route("rompe.tubo2", [onBall(cV, 30, ZD, Rm.ro), [Rm.x, Rm.y, se + 330], [Rm.x + 600, Rm.y, se + 330]], Rm.ro, 50, { cls: "cv-ss", owner: own, ends: [true, false], free: [false, true] });
  ANCH.ROMPE = [Rm.x + 420, Rm.y, se + 330 + Rm.ro];
}
{
  // el termopozo: un cuello, la brida, el pozo que baja hasta el fondo y la cabeza del transmisor
  const own = "termopozo", T = TS.termo;
  neckOn("termo", T.x, T.y, T.ro, T.z, zTopOut, TOP_HOST(), { owner: own });
  const F = fz(T.x, T.y, 0);
  disc("termo.brida", F, T.z, T.z + T.bridaT, T.bridaR, { cls: "cv-ss", owner: own, extra: bolts(F, T.z + T.bridaT, T.bridaR - 14, 4) });
  // el pozo: un tubo cerrado que cuelga dentro del calderín
  const zt = zTopIn(Math.hypot(T.x, T.y));
  turned("termo.pozo", F, [[T.punta, 0], [T.punta, T.pozo * 0.7, 1], [T.punta + 6, T.pozo], [CA.nivel - 0.5, T.pozo], [CA.nivel - 0.5, 0]], { cls: "cv-ss", owner: own, steps: 24 });
  turned("termo.pozo-arriba", F, [[CA.nivel + 0.5, 0], [CA.nivel + 0.5, T.pozo], [zt - 4, T.pozo], [zt - 4, 0]], { cls: "cv-ss", owner: own, steps: 24 });
  // la cabeza: un cuello corto, la caja redonda con su tapa
  const z0 = T.z + T.bridaT;
  disc("termo.niple", F, z0, z0 + 60, 11, { cls: "cv-ss", owner: own });
  turned("termo.cabeza", F, [[z0 + 60, 0], [z0 + 60, 42], [z0 + 66, 46, 1], [z0 + 118, 46], [z0 + 124, 40, 1], [z0 + 128, 0]], { cls: "cv-cast", owner: own, steps: 36 });
  ANCH.TERMOPOZO = [T.x, T.y, 1250];
  ANCH.TERMO_CABEZA = [T.x - 46, T.y, z0 + 95];
}

/* ====================================================================
   3 · la columna: la boca del calderín y su brida, la brida de abajo, el cuerpo y la brida de arriba (cortados por
   y = 0), el aislamiento y la cabeza de arriba (entera)
   ==================================================================== */
const ZC0 = CO.z0, ZC1 = CO.z1, BT = CO.bridaT;
const holeReflujo = A.disc({ o: [0, TS.reflujo.y, TS.reflujo.z], a: XD, u: YD, v: ZD }, 0, 600, TS.reflujo.ro + 10, { name: "hueco" });
const COL = [];
{
  const own = "columna";
  // la boca del calderín: el cuello hasta la brida
  vert("cal.boca", 0, [[Rc, zTopIn(Rc)], [Rco, zTopOut(Rco)], [Rco, CO.cuello], [Rc, CO.cuello]], { owner: own, skip: [0, 2] });
  vert("cal.boca-brida", 0, ringRZ(Rc, CO.bridaR, CO.cuello, CO.cuello + BT), { owner: own });
  vert("col.junta0", 0, ringRZ(Rc, CO.bridaR - 25, CO.cuello + BT, CO.cuello + BT + 3), { cls: "cv-gasket", cutCls: "cv-gasket-cut", owner: own });
  vert("col.brida0", 0, ringRZ(Rc, CO.bridaR, ZC0 - BT, ZC0), { owner: own });
  const seam = (z) => (a0, a1) => Ln(G.arcOf(FV(0), z, Rc - 0.3, P, { inward: true, from: Math.max(a0, 180) * D2R, to: Math.min(a1, 360) * D2R, least: -1 }), { tone: "lo" });
  COL.push(...vert("col.cuerpo", 0, ringRZ(Rc, Rco, ZC0, ZC1), { owner: own, skip: [0, 2], noEdge: [0, 1, 2, 3], cut: [holeReflujo], extras: (a0, a1) => seam((ZC0 + ZC1) / 2)(a0, a1) }));
  vert("col.brida1", 0, ringRZ(Rc, CO.bridaR, ZC1, ZC1 + BT), { owner: own });
  vert("col.junta1", 0, ringRZ(Rc, CO.bridaR - 25, ZC1 + BT, ZC1 + BT + 3), { cls: "cv-gasket", cutCls: "cv-gasket-cut", owner: own });
  ANCH.COLUMNA = [Rco * Math.cos(255 * D2R), Rco * Math.sin(255 * D2R), 3300];
  ANCH.BRIDA_COL = [CO.bridaR * Math.cos(300 * D2R), CO.bridaR * Math.sin(300 * D2R), ZC0];
}
const RA = Rco + TS.aisl.t;
{
  // el aislamiento: la lana en el corte, la lámina por fuera con sus juntas
  const own = "aislamiento", AI = TS.aisl;
  const seams = (a0, a1) => [3200, 3800, 4400].map((z) => Ln(G.arcOf(FV(0), z, RA, P, { from: a0 * D2R, to: a1 * D2R, least: 0.05 }), { tone: "lo" })).join("");
  vert("aisl", 0, ringRZ(Rco, RA, AI.z0, AI.z1), { cls: "cv-clad", cutCls: "cv-wool-cut", owner: own, skip: [3], cut: [holeReflujo], extras: seams });
  ANCH.AISLAMIENTO = [RA * Math.cos(330 * D2R), RA * Math.sin(330 * D2R), 4150];
}
// la cabeza de arriba, entera, con su brida
const ZH0 = ZC1 + BT + 3, ZHT = ZH0 + BT + CO.recto;            // la cara de abajo de la brida de la cabeza; la tangente
const zColTop = ell(Rco, Rc / 2 + CO.t, ZHT, 1);
const COLTOP = [];
{
  const own = "cabeza";
  COLTOP.push(disc("cabeza.brida", FV(0), ZH0, ZH0 + BT, CO.bridaR, { cls: "cv-ss", owner: own, extra: bolts(FV(0), ZH0 + BT, CO.bridaR - 28, 16) }));
  const mer = [[ZH0 + BT, 0], [ZH0 + BT, Rco], [ZHT, Rco], ...ellPts(zColTop, Rco, 0, 16).slice(1).map(([r, z], i, a) => (i < a.length - 1 ? [z, r, 1] : [z, r]))];
  COLTOP.push(turned("cabeza", FV(0), mer, { cls: "cv-ss", owner: own, steps: 56 }));
  ANCH.CABEZA = [Rco * Math.cos(250 * D2R), Rco * Math.sin(250 * D2R), ZHT - 10];
}

/* ====================================================================
   4 · adentro: el anillo y la rejilla de soporte, el empaque de gasa en diez secciones, el retenedor, el distribuidor de
   plato con chimeneas y el líquido que gotea de él
   ==================================================================== */
const ZS = EM.soporte, ZE1 = ZS + EM.alto;
{
  const own = "internos";
  // el anillo de apoyo soldado a la pared y la rejilla de barras encima
  vert("soporte.anillo", 0, ringRZ(Rc - 22, Rc, ZS - EM.rejilla - EM.anillo, ZS - EM.rejilla), { owner: own, skip: [1] });
  const barras = [];
  for (let x = -Rc + 24; x <= Rc - 24; x += 34) barras.push(rectXZ(x - 3, x + 3, ZS - EM.rejilla, ZS));
  revV("soporte.rejilla", 0, [[0, ZS - EM.rejilla], [Rc - 1, ZS - EM.rejilla], [Rc - 1, ZS], [0, ZS]], { cls: "cv-ss", owner: own, sectors: SEMI, skip: [1, 2] });
  cap("soporte.rejilla.corte", rectXZ(-Rc + 1, Rc - 1, ZS - EM.rejilla + 4, ZS - EM.rejilla + 10), { owner: own });
  barras.forEach((b, i) => cap(`soporte.barra${i}`, b, { owner: own }));
  ANCH.SOPORTE = [Rc * 0.55, 0, ZS - EM.rejilla / 2];
  // el empaque: un cilindro de gasa en el corte, con el dibujo de cada sección (las láminas giradas 90° de una a otra)
  const hs = EM.alto / EM.n;
  revV("empaque", 0, [[0, ZS], [Rc - 1, ZS], [Rc - 1, ZE1], [0, ZE1]], { cls: "cv-gasa-top", owner: own, sectors: SEMI, skip: [0, 1] });
  for (let i = 0; i < EM.n; i++) {
    const z0 = ZS + i * hs, z1 = z0 + hs, x0 = -Rc + 1, x1 = Rc - 1;
    let d = "";
    if (i % 2 === 0) {
      // las láminas paralelas al corte: las ondas a 60°, cruzadas de una lámina a la siguiente
      const step = 30, tn = Math.tan(60 * D2R);
      for (const sg of [1, -1]) for (let c = -2 * Rc - hs; c < 2 * Rc + hs; c += step) {
        // la recta x = c + sg·(z − z0)/tan60, recortada al rectángulo
        const pts = [];
        for (const zz of [z0, z1]) { const x = c + (sg * (zz - z0)) / tn; if (x >= x0 && x <= x1) pts.push([x, zz]); }
        for (const xx of [x0, x1]) { const zz = z0 + ((xx - c) * tn) / sg; if (zz > z0 && zz < z1) pts.push([xx, zz]); }
        if (pts.length >= 2) d += `M${pr([pts[0][0], 0.3, pts[0][1]]).map(r10).join(" ")}L${pr([pts[1][0], 0.3, pts[1][1]]).map(r10).join(" ")}`;
      }
    } else {
      // las láminas de canto: una línea por lámina
      for (let x = x0 + 13; x < x1; x += 26) d += `M${pr([x, 0.3, z0]).map(r10).join(" ")}L${pr([x, 0.3, z1]).map(r10).join(" ")}`;
    }
    cap(`empaque.s${i}`, rectXZ(x0, x1, z0, z1), { cls: "cv-gasa", owner: own, extra: Ln(d, { tone: "lo" }) });
  }
  ANCH.EMPAQUE = [Rc * 0.4, 0, ZS + hs * 4.5];
  ANCH.SECCION = [-Rc * 0.5, 0, ZS + hs * 7];
  // el retenedor: una rejilla liviana sobre el empaque
  const ZR0 = ZE1, ZR1 = ZE1 + 18;
  let lines = "";
  for (let y = -26; y > -Rc; y -= 34) { const w = Math.sqrt(Rc * Rc - y * y) - 2; lines += `M${pr([-w, y, ZR1 + 0.4]).map(r10).join(" ")}L${pr([w, y, ZR1 + 0.4]).map(r10).join(" ")}`; }
  revV("retenedor", 0, [[0, ZR0], [Rc - 1, ZR0], [Rc - 1, ZR1], [0, ZR1]], { cls: "cv-ss", owner: own, sectors: SEMI, skip: [0, 1], extras: () => Ln(lines, { tone: "lo" }) });
  cap("retenedor.corte", rectXZ(-Rc + 1, Rc - 1, ZR0, ZR1), { owner: own });
  ANCH.RETENEDOR = [Rc * 0.3, -Rc * 0.5, ZR1];
  // el distribuidor: el anillo de apoyo, el plato con su borde, las chimeneas (una en el corte) y el líquido
  vert("dist.anillo", 0, ringRZ(Rc - 26, Rc, DI.piso - 20, DI.piso - 4), { owner: own, skip: [1] });
  vert("dist.plato", 0, [[0, DI.piso - 4], [DI.r, DI.piso - 4], [DI.r, DI.piso + DI.borde], [DI.r - 4, DI.piso + DI.borde], [DI.r - 4, DI.piso], [0, DI.piso]], { owner: own, skip: [5] });
  liq("dist.liquido", rectXZ(-DI.r + 4, DI.r - 4, DI.piso, DI.liq), { cls: "cv-aceite" });
  halfDisk("dist.liquido-sup", 0, DI.liq, DI.r - 5, { cls: "cv-aceite-sup" });
  for (const [tag, za, zb] of [["", DI.liq + 0.5, DI.chim.alto], ["-abajo", DI.piso, DI.liq - 0.5]]) {
    vert(`dist.chim0${tag}`, 0, ringRZ(DI.chim.r - 3, DI.chim.r, za, zb), { owner: own });
    DI.chim.en.forEach(([x, y], i) => revV(`dist.chim${i + 1}${tag}`, x, ringRZ(DI.chim.r - 3, DI.chim.r, za, zb), { owner: own, ya: y, sectors: SECTF }));
  }
  // las gotas: de los agujeros del plato al retenedor
  let gotas = "";
  for (const x of [-150, -105, -60, 60, 105, 150]) { const a = pr([x, 0.5, DI.piso - 10]), b = pr([x, 0.5, ZR1 + 8]); gotas += `M${r10(a[0])} ${r10(a[1])}L${r10(b[0])} ${r10(b[1])}`; }
  put("dist.gotas", [0, 0.5, (DI.piso + ZR1) / 2], `<path class="cv-chorro" d="${gotas}"/>`, [A.prism(FY, rectXZ(-155, 155, ZR1 + 8, DI.piso - 10), 0.3, 0.6, {})]);
  ANCH.DISTRIBUIDOR = [DI.r - 2, 0, DI.piso + DI.borde * 0.6];
  ANCH.CHIMENEA = [DI.chim.r, 0, DI.chim.alto - 30];
}

/* ====================================================================
   5 · la boquilla del reflujo: entra de lado (fuera del eje, detrás del corte), cruza la pared y baja al plato
   ==================================================================== */
const RF = TS.reflujo;
const OUTR = {};
{
  const own = "reflujo";
  const F = { o: [0, RF.y, RF.z], a: XD, u: YD, v: ZD };
  const xw = Math.sqrt(Rc * Rc - RF.y * RF.y);
  // el tubo entra por la brida, cruza la pared y el aislamiento y baja sobre el plato
  route("reflujo.adentro", [[RF.x1, RF.y, RF.z], [0, RF.y, RF.z], [0, RF.y, DI.piso + DI.borde + 30]], RF.ro, 45, { cls: "cv-ss", owner: own, ends: [true, false], free: [false, true] });
  void xw;
  const se = flanges("reflujo", F, RF.x1, RF.bridaR, RF.bridaT, { owner: own, n: 4 });
  OUTR.reflujo = [se, RF.y, RF.z];
  ANCH.REFLUJO_ENTRA = [RA + 40, RF.y, RF.z + RF.ro];
}

/* ====================================================================
   6 · la boquilla del vapor y su línea, ancha y corta, al condensador; el transmisor de presión de la cima
   ==================================================================== */
const VP = TS.vapor;
const ZVF = VP.z;
{
  const own = "vapor";
  neckOn("vapor", 0, 0, VP.ro, ZVF, zColTop, [...COLTOP, A.lathe(FV(0), [[ZHT - 5, 0], [ZHT - 5, Rco], ...ellPts(zColTop, Rco, 0, 22).slice(1).map(([r, z]) => [z, r])], { name: "cabeza.llena" })], { owner: own });
  const se = flanges("vapor", FV(0), ZVF, VP.bridaR, VP.bridaT, { owner: own, n: 12 });
  OUTR.vaporIni = [0, 0, se];
  ANCH.VAPOR_BOCA = [VP.bridaR, 0, ZVF + VP.bridaT];
}

/* ====================================================================
   7 · el condensador horizontal sobre su estructura: coraza, bridas, dos cabezales con las boquillas del agua helada,
   la boquilla del vapor arriba, la del condensado abajo y la del venteo en el extremo frío; las sillas, la viga y los postes
   ==================================================================== */
const FX = (x, y, z) => ({ o: [x, y, z], a: XD, u: YD, v: ZD });
const _dom = (R, hd, rN, s0, sg, n = 10) => {
  const out = [];
  for (let i = 0; i <= n; i++) { const r = R - ((R - rN) * i) / n; out.push([s0 + sg * hd * Math.sqrt(Math.max(0, 1 - (r / R) ** 2)), r, i > 0 && i < n ? 1 : 0]); }
  return out;
};
function boquillaH(nombre, host, x, y, zc, R, a, ro, bridaR, bridaT, largo, { cls = "cv-ss", owner = nombre } = {}) {
  const F = { o: [x, y, zc], a: [0, 0, a], u: XD, v: [0, a, 0] };
  const start = (t) => Math.sqrt(Math.max(0, R * R - (ro * Math.sin(t)) ** 2));
  const s1 = R + largo;
  put(`${nombre}.cuello`, [x, y, zc + a * (R + largo) / 2], wrap(S(G.saddleOf(F, ro, start, s1, P), { tone: "mid" }), cls), [record(A.disc(F, Math.sqrt(R * R - ro * ro) - 12, s1, ro, { name: `${nombre}.cuello`, owner, seated: true, cut: [host] }))]);
  const se = flanges(nombre, F, s1, bridaR, bridaT, { cls, owner, n: 8 });
  return { pta: [x, y, zc + a * se], F };
}
const OUT = { cond: {} };
const CRo = CD.R + CD.t;
{
  const own = "condensador", R = CRo, L = CD.x1 - CD.x0, xc = (CD.x0 + CD.x1) / 2, F = FX(xc, CD.y, CD.z);
  // la coraza, partida en las sillas para que cada tramo se ordene solo con ellas; la forma de toda la coraza recibe las
  // boquillas
  const shell = A.lathe(F, [[-L / 2, 0], [-L / 2, R], [L / 2, R], [L / 2, 0]], { name: "cond.coraza", owner: own });
  const cortes = [-L / 2, ...CD.silla.map((x) => x - xc), L / 2];
  for (let i = 0; i < 3; i++) {
    const sa = cortes[i], sb = cortes[i + 1];
    const paths = G.lathe([[sa, R], [sb, R]], F, P, { steps: 64 });
    const sh = record(A.lathe(F, [[sa, 0], [sa, R], [sb, R], [sb, 0]], { name: `cond.coraza.${i}`, owner: own }));
    const seams = [-L / 2 + 30, L / 2 - 30].filter((q) => q > sa && q < sb).map((q) => Ln(G.arcOf(F, q, R, P, { least: 0.05 }), { tone: "lo" })).join("");
    put(`cond.coraza.${i}`, G.add3(F.o, G.mul3(F.a, (sa + sb) / 2)), wrap(S(paths, { tone: "mid" }), "cv-ss") + seams, [sh]);
  }
  const Tb = CD.bridaT, AW = CD.agua;
  for (const sg of [1, -1]) {
    const e = sg * L / 2;
    disc(`cond.brida${sg > 0 ? "-der" : "-izq"}`, F, sg > 0 ? e : e - Tb, sg > 0 ? e + Tb : e, CD.bridaR, { cls: "cv-ss", owner: own });
    // el canal: un cilindro con sus dos bridas, la tapa plana apernada y la boquilla del agua en el eje de la tapa
    const s0 = e + sg * Tb, len = CD.canal, tT = 34, tag = sg > 0 ? "-der" : "-izq";
    const s1 = s0 + sg * len, s2 = s1 + sg * tT, sN = s2 + sg * AW.cuello;
    const ord = (m) => (sg > 0 ? m : m.map(([q, r]) => [q, r]).reverse());
    turned(`cond.canal${tag}`, F, ord([[s0, 0], [s0, CD.bridaR], [s0 + sg * 30, CD.bridaR], [s0 + sg * 30, R], [s1 - sg * 30, R], [s1 - sg * 30, CD.bridaR], [s1, CD.bridaR], [s1, 0]]), { cls: "cv-ss", owner: own, steps: 56,
      extra: bolts(F, sg > 0 ? s1 - 0.5 : s1, CD.bridaR - 22, 16, {}) });
    disc(`cond.tapa${tag}`, F, Math.min(s1, s2), Math.max(s1, s2), CD.bridaR, { cls: "cv-ss", owner: own, extra: bolts(F, sg > 0 ? s2 : s2 - 1, CD.bridaR - 22, 16, {}) });
    turned(`cond.boq${tag}`, F, ord([[s2, 0], [s2, AW.ro], [sN, AW.ro], [sN, AW.bridaR], [sN + sg * AW.bridaT, AW.bridaR], [sN + sg * AW.bridaT, 0]]), { cls: "cv-ss", owner: own, steps: 40 });
    OUT.cond[sg > 0 ? "aguaDer" : "aguaIzq"] = [xc + sN + sg * AW.bridaT, CD.y, CD.z];
  }
  OUT.cond.vapor = boquillaH("cond.vapor", shell, CD.vapor.x, CD.y, CD.z, R, 1, VP.ro, VP.bridaR, VP.bridaT, CD.vapor.alto, { owner: own });
  OUT.cond.liquido = boquillaH("cond.liquido", shell, CD.liquido.x, CD.y, CD.z, R, -1, CD.liquido.ro, 76, 16, CD.liquido.baja, { owner: own });
  OUT.cond.venteo = boquillaH("cond.venteo", shell, CD.venteo.x, CD.y, CD.z, R, 1, CD.venteo.ro, 100, 18, CD.venteo.alto, { owner: own });
  // las boquillas del agua: un tramo corto con su brida
  for (const [nm, p, sg] of [["agua.entra", OUT.cond.aguaDer, 1], ["agua.sale", OUT.cond.aguaIzq, -1]]) {
    const Fw = FX(p[0], p[1], p[2]);
    disc(`${nm}.junta`, Fw, sg > 0 ? 0 : -3, sg > 0 ? 3 : 0, AW.bridaR - 18, { cls: "cv-gasket", owner: own });
    disc(`${nm}.brida`, Fw, sg > 0 ? 3 : -3 - AW.bridaT, sg > 0 ? 3 + AW.bridaT : -3, AW.bridaR, { cls: "cv-ss", owner: own });
    route(`${nm}.tubo`, [[p[0] + sg * (3 + AW.bridaT), p[1], p[2]], [p[0] + sg * (3 + AW.bridaT + 160), p[1], p[2]]], AW.ro, 80, { cls: "cv-ss", owner: own, ends: [true, false], free: [false, true] });
    ANCH[nm === "agua.entra" ? "AGUA_HELADA_ENTRA" : "AGUA_HELADA_SALE"] = [p[0] + sg * (3 + AW.bridaT + 120), p[1], p[2] + AW.ro];
  }
  ANCH.CONDENSADOR = [xc + 300, CD.y + R * Math.cos(30 * D2R) * 0.2, CD.z + R];
  ANCH.CONDENSADOR = [xc - 200, CD.y + R * 0.5, CD.z + R * 0.85];
  ANCH.CABEZAL = [CD.x1 + Tb + 120, CD.y + R * 0.4, CD.z + R * 0.6];
  ANCH.VENTEO_BOCA = [CD.venteo.x + CD.venteo.ro, CD.y, CD.z + R + 60];
  // las sillas: placas que abrazan la coraza por abajo, sobre la viga
  const ES = TS.estr, zv = CD.z - R - 140;
  for (const xs of CD.silla) {
    const arc = Array.from({ length: 13 }, (_, i) => { const t = (-45 + (90 * i) / 12) * D2R; return [CD.y + R * Math.sin(t), CD.z - R * Math.cos(t)]; });
    const Fs = { o: [xs, 0, 0], a: XD, u: YD, v: ZD };
    const yL = CD.y + R * Math.sin(-60 * D2R), yR = CD.y + R * Math.sin(60 * D2R);
    // en dos mitades (la de atrás y la de adelante del eje), para que cada una se ordene sola con la coraza
    for (const [tag, half] of [["atras", arc.slice(0, 7)], ["adelante", arc.slice(6)]]) {
      const poly = [[half[0][0], zv], [half[half.length - 1][0], zv], ...half.slice().reverse()];
      const strips = half.slice(0, -1).map((q, i) => record(A.prism(Fs, [[q[0], zv], [half[i + 1][0], zv], [half[i + 1][0], half[i + 1][1]], [q[0], q[1]]], -10, 10, { name: `silla${xs}.${tag}.${i}`, owner: "estructura" })));
      put(`silla${xs}.${tag}`, [xs, (half[0][0] + half[half.length - 1][0]) / 2, zv + 60], X.prismSvg(C, poly, -10, 10, { F: Fs, tone: "mid", cls: "cv-paint", cap: "auto" }), strips);
    }
    void yL; void yR;
  }
  // la viga y los postes
  const h = ES.lado / 2;
  box("viga", [CD.silla[0] - 110, ES.y - 80, zv - ES.viga], [CD.silla[1] + 110, ES.y + 80, zv], { cls: "cv-paint", owner: "estructura", r: 0, steps: 1 });
  for (const xp of ES.x) {
    box(`poste${xp}.base`, [xp - 120, ES.y - 120, 0], [xp + 120, ES.y + 120, 18], { cls: "cv-paint", owner: "estructura", r: 0, steps: 1, ground: true, extra: Dots([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => at([xp + a * 90, ES.y + b * 90, 18.5])), { size: 0.8, tone: "mid" }) });
    box(`poste${xp}`, [xp - h, ES.y - h, 18], [xp + h, ES.y + h, zv - ES.viga], { cls: "cv-paint", owner: "estructura", r: 0, steps: 1 });
  }
  ANCH.ESTRUCTURA = [ES.x[1] + h, ES.y + h, 3600];
  OUT.zViga = zv;
}
{
  // la línea del vapor: sube de la boquilla, cruza en diagonal hasta encima del condensador y baja a su boquilla
  const own = "vapor", a = OUTR.vaporIni, b = OUT.cond.vapor.pta;
  // el carrete de la toma del transmisor: un tramo corto más grueso, soldado a la línea
  const zP = 6000, Rt = VP.ro + 12, hM = 110;
  const manguito = disc("vapor.carrete", FV(0), zP - hM, zP + hM, Rt, { cls: "cv-ss", owner: own, extra: [zP - hM + 14, zP + hM - 14].map((z) => Ln(G.arcOf(FV(0), z, Rt, P, { least: 0.05 }), { tone: "lo" })).join("") });
  route("vapor.linea0", [a, [0, 0, zP - hM]], VP.ro, 1.5 * VP.ro, { cls: "cv-ss", owner: own });
  route("vapor.linea", [[0, 0, zP + hM], [a[0], a[1], VP.sube], [b[0], b[1], VP.sube], b], VP.ro, 1.5 * VP.ro, { cls: "cv-ss", owner: own });
  ANCH.VAPOR_LINEA = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, VP.sube + VP.ro];
  // el transmisor de presión, en el tramo que sube: cuello, brida, sello de diafragma y la caja
  const PTn = TS.pt;
  const F = { o: [0, 0, zP], a: [-1, 0, 0], u: YD, v: ZD };
  const s1 = Rt + 70;
  put("pt.cuello", [-(Rt + 35), 0, zP], wrap(S(G.saddleOf(F, PTn.ro, (t) => Math.sqrt(Rt ** 2 - (PTn.ro * Math.cos(t)) ** 2), s1, P), { tone: "mid" }), "cv-ss"),
    [record(A.disc(F, Math.sqrt(Rt ** 2 - PTn.ro ** 2) - 6, s1, PTn.ro, { name: "pt.cuello", owner: "pt", seated: true, cut: [manguito] }))]);
  disc("pt.brida", F, s1, s1 + PTn.bridaT, PTn.bridaR, { cls: "cv-ss", owner: "pt" });
  disc("pt.sello", F, s1 + PTn.bridaT, s1 + PTn.bridaT + 22, 44, { cls: "cv-ss", owner: "pt" });
  const c0 = G.pointOf(F, s1 + PTn.bridaT + 22, 0, 0);
  disc("pt.niple", fz(c0[0] - 30, c0[1], 0), c0[2] + 14, c0[2] + 70, 11, { cls: "cv-ss", owner: "pt" });
  fp("pt.puente", { o: c0, a: [-1, 0, 0], u: YD, v: ZD }, [[-14, -14], [14, -14], [14, 14], [-14, 14]], 0, 42, { cls: "cv-ss", owner: "pt" });
  const Fc = fz(c0[0] - 30, c0[1], 0);
  turned("pt.caja", Fc, [[c0[2] + 70, 0], [c0[2] + 70, 50], [c0[2] + 76, 56, 1], [c0[2] + 150, 56], [c0[2] + 156, 50, 1], [c0[2] + 160, 0]], { cls: "cv-paint", owner: "pt", steps: 40 });
  ANCH.PT = [c0[0] - 30 - 56, c0[1], c0[2] + 115];
}

/* ====================================================================
   8 · el divisor de reflujo: el cuerpo bajo el condensador, la bobina del embudo, la mirilla y las dos salidas
   ==================================================================== */
const DV = TS.divisor;
{
  const own = "divisor", F = fz(DV.x, DV.y, 0);
  turned("div.cuerpo", F, [[DV.z0, 0], [DV.z0, DV.ro], [DV.z1, DV.ro], [DV.z1, 0]], { cls: "cv-ss", owner: own, steps: 40 });
  disc("div.tapa", F, DV.z1, DV.z1 + 20, DV.tapaR, { cls: "cv-ss", owner: own, extra: bolts(F, DV.z1 + 20, DV.tapaR - 14, 8) });
  disc("div.fondo", F, DV.z0 - 18, DV.z0, DV.ro + 18, { cls: "cv-ss", owner: own });
  // la bobina que mueve el embudo: una caja a un lado
  const divBody = A.disc(F, DV.z0, DV.z1, DV.ro, {});
  box("div.bobina", [DV.x + DV.ro - 10, DV.y - 50, DV.z0 + 110], [DV.x + DV.ro + 96, DV.y + 50, DV.z0 + 220], { cls: "cv-paint", owner: own, r: 2, steps: 2, cut: [divBody] });
  disc("div.prensa", FX(DV.x + DV.ro + 96, DV.y, DV.z0 + 165), 0, 26, 12, { cls: "cv-cast", owner: own });
  // la mirilla, de frente: el embudo se ve por ella
  const ph = 100, Fm = { o: [DV.x, DV.y, DV.z0 + 160], a: radial(ph), u: tang(ph), v: ZD };
  put("div.mirilla.cuello", G.pointOf(Fm, DV.ro + 12, 0, 0), wrap(S(G.saddleOf(Fm, 34, DV.ro, DV.ro + 22, P), { tone: "mid" }), "cv-ss"), [record(A.disc(Fm, Math.sqrt(DV.ro ** 2 - 34 ** 2) - 4, DV.ro + 22, 34, { name: "div.mirilla.cuello", owner: own, seated: true, cut: [A.disc(F, DV.z0, DV.z1, DV.ro, {})] }))]);
  disc("div.mirilla", Fm, DV.ro + 22, DV.ro + 36, 46, { cls: "cv-ss", owner: own, extra: `<path class="cv-glass-hole" d="${pth1(Array.from({ length: 32 }, (_, i) => pr(G.pointOf(Fm, DV.ro + 36.4, 30, (i / 32) * TAU))))}"/>` });
  // del condensador al divisor
  const pl = OUT.cond.liquido.pta;
  route("condensado", [pl, [DV.x, DV.y, DV.z1 + 20]], CD.liquido.ro, 60, { cls: "cv-ss", owner: own });
  ANCH.DIVISOR = [DV.x - DV.ro, DV.y, DV.z0 + 230];
  ANCH.BOBINA = [DV.x + DV.ro + 96, DV.y - 50, DV.z0 + 190];
}
{
  // el reflujo vuelve por gravedad a la boquilla de la columna; el destilado baja al múltiple de los recibidores
  const own = "lineas", r = RF.ro, zd = DV.z0 - 18;
  const [x0, dxR] = [DV.x, DV.salidas[0]];
  const xr = x0 + dxR, b = OUTR.reflujo;
  route("reflujo.linea", [[xr, DV.y, zd], [xr, DV.y, RF.z], [xr, b[1], RF.z], b], r, 50, { cls: "cv-ss", owner: own });
  ANCH.REFLUJO = [(xr + b[0]) / 2, b[1], RF.z + r];
}

/* ====================================================================
   9 · los recibidores de los cortes, con el múltiple del destilado arriba, el del vacío detrás, sus válvulas, el visor de
   nivel de cada uno y la válvula del fondo
   ==================================================================== */
const RRo = RC.R + RC.t;
const zRecTop = ell(RRo, RC.R / 2 + RC.t, RC.z1, 1), zRecBot = ell(RRo, RC.R / 2 + RC.t, RC.z0, -1);
const NIVELES = [0.25, 0.85, 0.45];
const REC = {};
RC.x.forEach((xr, ir) => {
  const own = `rec${ir}`, F = fz(xr, RC.y, 0);
  const h = RC.R / 2 + RC.t;
  const mer = [[RC.z0 - h, 0], ...ellPts(zRecBot, 0, RRo, 14).slice(1, -1).map(([r, z]) => [z, r, 1]), [RC.z0, RRo], [RC.z1, RRo], ...ellPts(zRecTop, RRo, 0, 14).slice(1, -1).map(([r, z]) => [z, r, 1]), [RC.z1 + h, 0]];
  const body = turned(`rec${ir}.cuerpo`, F, mer, { cls: "cv-ss", owner: own, steps: 64 });
  const host = [body];
  // las patas: tres, soldadas al cuerpo
  for (const phi of [90, 210, 330]) {
    pataRad(`rec${ir}.pata${phi}`, xr, RC.y, phi, RRo + 0.5, 28, 0, RC.z0 + 170, { owner: own, base: 55 });
  }
  // la entrada del destilado (arriba, al centro) y la del vacío (detrás)
  const sIn = 1900;
  neckOn(`rec${ir}.entrada`, xr, RC.y, 16.7, sIn, zRecTop, host, { owner: own, axis: [xr, RC.y] });
  const eIn = flanges(`rec${ir}.entrada`, F, sIn, 50, 14, { owner: own, n: 4 });
  const Fv = fz(xr, RC.y + RC.vac.dy, 0);
  neckOn(`rec${ir}.vacio`, xr, RC.y + RC.vac.dy, 16.7, sIn, zRecTop, host, { owner: own, axis: [xr, RC.y] });
  const eVac = flanges(`rec${ir}.vacio`, Fv, sIn, 50, 14, { owner: own, n: 4 });
  // el visor de nivel: dos boquillas cortas, el tubo de vidrio con su líquido y las dos llaves
  const phV = 55, rd = radial(phV), zA = RC.z0 + 60, zB = RC.z1 - 60, rV = RRo + 70;
  for (const [tag, zz] of [["abajo", zA], ["arriba", zB]]) {
    const Fn = { o: [xr, RC.y, zz], a: rd, u: tang(phV), v: ZD };
    put(`rec${ir}.visor-${tag}`, G.pointOf(Fn, RRo + 30, 0, 0), wrap(S(G.saddleOf(Fn, 12, RRo, rV - 18, P), { tone: "mid" }), "cv-ss"),
      [record(A.disc(Fn, Math.sqrt(RRo ** 2 - 144) - 4, rV - 18, 12, { name: `rec${ir}.visor-${tag}`, owner: own, seated: true, cut: host }))]);
  }
  const cv = [xr + rV * rd[0], RC.y + rV * rd[1]];
  const Fg = fz(cv[0], cv[1], 0);
  disc(`rec${ir}.visor-tapa0`, Fg, zA - 40, zA + 14, 19, { cls: "cv-cast", owner: own });
  disc(`rec${ir}.visor-tapa1`, Fg, zB - 14, zB + 40, 19, { cls: "cv-cast", owner: own });
  const zl = zA + 14 + (zB - zA - 28) * NIVELES[ir];
  disc(`rec${ir}.visor-liq`, Fg, zA + 14, zl, 11, { cls: "cv-visor-liq", owner: own });
  disc(`rec${ir}.visor-vidrio`, Fg, zl, zB - 14, 11, { cls: "cv-glass", owner: own });
  // la salida del fondo con su válvula
  const zb = RC.z0 - (RC.R / 2 + RC.t);
  const Fb = { o: [xr, RC.y, 0], a: [0, 0, -1], u: XD, v: YB };
  const zf = zb - 70;
  put(`rec${ir}.fondo.cuello`, [xr, RC.y, zb - 35], wrap(S(G.saddleOf(Fb, 16.7, (t) => -zRecBot(Math.hypot(16.7 * Math.cos(t), 16.7 * Math.sin(t))), -zf, P), { tone: "mid" }), "cv-ss"),
    [record(A.disc(Fb, -zb - 12, -zf, 16.7, { name: `rec${ir}.fondo.cuello`, owner: own, seated: true, cut: host }))]);
  const cB = [xr, RC.y, zf - 45];
  valve(`rec${ir}.vfondo`, cB, ZD, 30, { owner: own, lever: XD });
  route(`rec${ir}.fondo1`, [[xr, RC.y, zf], onBall(cB, 30, ZD, 16.7)], 16.7, 30, { cls: "cv-ss", owner: own });
  route(`rec${ir}.fondo2`, [onBall(cB, 30, [0, 0, -1], 16.7), [xr, RC.y, 150]], 16.7, 30, { cls: "cv-ss", owner: own, ends: [true, false], free: [false, true] });
  REC[ir] = { eIn, eVac, Fv };
  ANCH[`REC${ir}`] = [xr + RRo * Math.cos(100 * D2R), RC.y + RRo * Math.sin(100 * D2R), RC.z0 + 300];
  if (ir === 0) {
    ANCH.RECIBIDOR = [xr - RRo * 0.98, RC.y - RRo * 0.2, 1200];
    ANCH.VISOR_REC = [cv[0] + 11, cv[1], (zA + zB) / 2 + 80];
    ANCH.VFONDO = [xr + 30, RC.y, zf - 45];
  }
});
{
  // el múltiple del destilado: baja del divisor, pasa por encima de los recibidores y entra a cada uno por su válvula
  const own = "destilado", r = 16.7, zH = RC.dest, Rb = 26, Rv2 = 30;
  const xs = RC.x, xd = DV.x + DV.salidas[1];
  const T = xs.map((x, i) => tee(`dest.te${i}`, [x, RC.y, zH], Rb, { owner: own }));
  route("dest.baja", [[xd, DV.y, DV.z0 - 18], [xd, DV.y, zH], [xd, RC.y, zH], onBall(T[2].c, Rb, XD, r)], r, 60, { cls: "cv-ss", owner: own });
  route("dest.m1", [onBall(T[2].c, Rb, [-1, 0, 0], r), onBall(T[1].c, Rb, XD, r)], r, 40, { cls: "cv-ss", owner: own });
  route("dest.m2", [onBall(T[1].c, Rb, [-1, 0, 0], r), onBall(T[0].c, Rb, XD, r)], r, 40, { cls: "cv-ss", owner: own });
  xs.forEach((x, i) => {
    const cV = [x, RC.y, 2200];
    valve(`dest.v${i}`, cV, ZD, Rv2, { owner: own, lever: [1, 0, 0] });
    route(`dest.b${i}a`, [onBall(T[i].c, Rb, [0, 0, -1], r), onBall(cV, Rv2, ZD, r)], r, 30, { cls: "cv-ss", owner: own });
    route(`dest.b${i}b`, [onBall(cV, Rv2, [0, 0, -1], r), [x, RC.y, REC[i].eIn]], r, 30, { cls: "cv-ss", owner: own });
  });
  ANCH.MULTIPLE = [(xs[0] + xs[1]) / 2, RC.y, zH + r];
  ANCH.VALV_DEST = [xs[1] - Rv2, RC.y, 2200];
  ANCH.DESTILADO = [xd, DV.y, 4000];
}
{
  // el múltiple del vacío: une la parte de arriba de cada recibidor con la trampa fría, para cambiar de recibidor sin
  // romper el vacío
  const own = "vacio", r = 21.1, zH = RC.vac.z, Rb = 30, yv = RC.y + RC.vac.dy;
  const xs = RC.x;
  const T = xs.map((x, i) => tee(`vac.te${i}`, [x, yv, zH], Rb, { owner: own }));
  xs.forEach((x, i) => {
    const cV = [x, yv, 2080];
    valve(`vac.v${i}`, cV, ZD, 30, { owner: own, lever: [1, 0, 0] });
    route(`vac.b${i}a`, [onBall(T[i].c, Rb, [0, 0, -1], 16.7), onBall(cV, 30, ZD, 16.7)], 16.7, 30, { cls: "cv-ss", owner: own });
    route(`vac.b${i}b`, [onBall(cV, 30, [0, 0, -1], 16.7), [x, yv, REC[i].eVac]], 16.7, 30, { cls: "cv-ss", owner: own });
  });
  route("vac.m1", [onBall(T[0].c, Rb, XD, r), onBall(T[1].c, Rb, [-1, 0, 0], r)], r, 40, { cls: "cv-ss", owner: own });
  route("vac.m2", [onBall(T[1].c, Rb, XD, r), onBall(T[2].c, Rb, [-1, 0, 0], r)], r, 40, { cls: "cv-ss", owner: own });
  OUT.vacIni = onBall(T[2].c, Rb, XD, r);
  ANCH.MULT_VACIO = [(xs[1] + xs[2]) / 2, yv, zH + r];
  ANCH.VALV_VAC = [xs[2] + 30, yv, 2080];
}

/* ====================================================================
   10 · la trampa fría: un recipiente con su serpentín de glicol, la entrada del venteo arriba, la del múltiple del vacío
   de lado, la salida a la bomba de vacío y la purga
   ==================================================================== */
{
  const own = "trampa", F = fz(TR.x, TR.y, 0), Ro = TR.R + TR.t, h = TR.R / 2 + TR.t;
  const zT = ell(Ro, h, TR.z1, 1), zB = ell(Ro, h, TR.z0, -1);
  const mer = [[TR.z0 - h, 0], ...ellPts(zB, 0, Ro, 12).slice(1, -1).map(([r, z]) => [z, r, 1]), [TR.z0, Ro], [TR.z1, Ro], ...ellPts(zT, Ro, 0, 12).slice(1, -1).map(([r, z]) => [z, r, 1]), [TR.z1 + h, 0]];
  const body = turned("trampa.cuerpo", F, mer, { cls: "cv-ss", owner: own, steps: 56, extra: [TR.z0 + 300, TR.z0 + 700].map((z) => Ln(G.arcOf(F, z, Ro, P, { least: 0.05 }), { tone: "lo" })).join("") });
  const host = [body];
  for (const phi of [90, 210, 330]) {
    pataRad(`trampa.pata${phi}`, TR.x, TR.y, phi, Ro + 0.5, 26, 0, TR.z0 + 160, { owner: own, base: 50 });
  }
  // arriba: la entrada del venteo al centro y las dos boquillas del serpentín
  const sTop = TR.z1 + h + 90;
  neckOn("trampa.entrada", TR.x, TR.y, CD.venteo.ro, sTop, zT, host, { owner: own, axis: [TR.x, TR.y] });
  OUT.trampaTop = [TR.x, TR.y, flanges("trampa.entrada", F, sTop, 100, 18, { owner: own, n: 8 })];
  for (const [tag, phi] of [["glicol-entra", 200], ["glicol-sale", 340]]) {
    const x = TR.x + 140 * Math.cos(phi * D2R), y = TR.y + 140 * Math.sin(phi * D2R);
    neckOn(`trampa.${tag}`, x, y, 13.4, TR.z1 + h + 40, zT, host, { owner: own, axis: [TR.x, TR.y] });
    const se = flanges(`trampa.${tag}`, fz(x, y, 0), TR.z1 + h + 40, 44, 12, { owner: own, n: 4 });
    route(`trampa.${tag}.tubo`, [[x, y, se], [x, y, se + 120]], 13.4, 30, { cls: "cv-ss", owner: own, ends: [true, false], free: [false, true] });
    if (tag === "glicol-entra") ANCH.GLICOL = [x, y, se + 100];
  }
  // de lado: la entrada del múltiple del vacío (hacia −x) y la salida a la bomba (hacia +x)
  const side = (nm, dir, zc, ro, len, fR, fT) => {
    const Fn = { o: [TR.x, TR.y, zc], a: dir, u: G.unit3(G.cross3(ZD, dir)), v: ZD };
    const s1 = Ro + len;
    put(`${nm}.cuello`, G.pointOf(Fn, Ro + len / 2, 0, 0), wrap(S(G.saddleOf(Fn, ro, Ro, s1, P), { tone: "mid" }), "cv-ss"),
      [record(A.disc(Fn, Math.sqrt(Ro * Ro - ro * ro) - 6, s1, ro, { name: `${nm}.cuello`, owner: own, seated: true, cut: host }))]);
    return { Fn, pta: G.pointOf(Fn, flanges(nm, Fn, s1, fR, fT, { owner: own, n: 4 }), 0, 0) };
  };
  const eV = side("trampa.vacio", [-1, 0, 0], RC.vac.z, 21.1, 90, 60, 14);
  route("vac.trampa", [OUT.vacIni, eV.pta], 21.1, 40, { cls: "cv-ss", owner: "vacio" });
  const sB = side("trampa.salida", XD, TR.z0 + 380, 44.45, 110, 100, 18);
  route("bomba.linea", [sB.pta, G.add3(sB.pta, [520, 0, 0])], 44.45, 80, { cls: "cv-ss", owner: own, ends: [true, false], free: [false, true] });
  ANCH.A_BOMBA = G.add3(sB.pta, [400, 0, 44.45]);
  // la purga del fondo
  const zb = TR.z0 - h, Fb = { o: [TR.x, TR.y, 0], a: [0, 0, -1], u: XD, v: YB }, zf = zb - 70;
  put("trampa.purga.cuello", [TR.x, TR.y, zb - 35], wrap(S(G.saddleOf(Fb, 16.7, (t) => -zB(Math.hypot(16.7 * Math.cos(t), 16.7 * Math.sin(t))), -zf, P), { tone: "mid" }), "cv-ss"),
    [record(A.disc(Fb, -zb - 12, -zf, 16.7, { name: "trampa.purga.cuello", owner: own, seated: true, cut: host }))]);
  const cB = [TR.x, TR.y, zf - 45];
  valve("trampa.vpurga", cB, ZD, 30, { owner: own, lever: XD });
  route("trampa.purga1", [[TR.x, TR.y, zf], onBall(cB, 30, ZD, 16.7)], 16.7, 30, { cls: "cv-ss", owner: own });
  route("trampa.purga2", [onBall(cB, 30, [0, 0, -1], 16.7), [TR.x, TR.y, 150]], 16.7, 30, { cls: "cv-ss", owner: own, ends: [true, false], free: [false, true] });
  ANCH.TRAMPA = [TR.x - Ro, TR.y, TR.z0 + 500];
  // el venteo del condensador: sube, pasa a la vertical de la trampa y baja a su entrada
  const v0 = OUT.cond.venteo.pta, top = TS.vapor.sube - 150;
  const yb = CD.y - 400;
  route("venteo.linea", [v0, [v0[0], v0[1], top], [v0[0], yb, top], [TR.x, yb, top], [TR.x, yb, 3100], [TR.x, TR.y, 3100], OUT.trampaTop], CD.venteo.ro, 3 * CD.venteo.ro, { cls: "cv-ss", owner: "venteo" });
  ANCH.VENTEO = [TR.x - CD.venteo.ro, yb, 4400];
}

/* ====================================================================
   11 · las flechas: el vapor que sube por el empaque y el líquido que baja; la persona de referencia
   ==================================================================== */
{
  arrow("flujo.vapor-cal", [[-260, CA.nivel + 130], [-260, CA.z1 + 40]], { cls: "cv-flujo-v", hcls: "cv-flecha-v", y: 1 });
  arrow("flujo.vapor-col", [[120, 3000], [120, 4300]], { cls: "cv-flujo-v", hcls: "cv-flecha-v", y: 1 });
  arrow("flujo.liq-col", [[-120, 4300], [-120, 3000]], { y: 1 });
  arrow("flujo.vapor-sale", [[-60, DI.piso + DI.borde + 20], [-60, ZC1 - 20]], { cls: "cv-flujo-v", hcls: "cv-flecha-v", y: 1 });
}
{
  const PS = TS.persona;
  const per = personaDePie({ P, pie: [PS.x, PS.y, 0], rumbo: PS.rumbo, mm: 1, adelante: "der" });
  per.shapes.forEach(record);
  put("persona", per.ref, per.svg, per.shapes);
  ANCH.PERSONA = per.anclas.CABEZA;
}
function arrow(name, pts, { r = 3, head = 13, w = 5.5, cls = "cv-flujo", hcls = "cv-flecha", y = 4, bias = 0, two = false } = {}) {
  const P3 = pts.map(([x, z]) => [x, y, z]);
  const sc = P3.map(at), n = sc.length;
  // la forma: una cinta plana en su plano, tan ancha como la punta (así cubre lo que se dibuja)
  const hw = (w * 1.05) / KS, shapes = [];
  for (let i = 1; i < n; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], L = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / L, nz = (bx - ax) / L;
    shapes.push(A.prism(FY, [[ax + nx * hw, az + nz * hw], [bx + nx * hw, bz + nz * hw], [bx - nx * hw, bz - nz * hw], [ax - nx * hw, az - nz * hw]], y - 0.3, y, {}));
  }
  void r;
  const headAt = (pts2) => {
    const b = pts2[pts2.length - 1];
    let j = pts2.length - 2; while (j > 0 && Math.hypot(pts2[j][0] - b[0], pts2[j][1] - b[1]) < head) j--;
    const a = pts2[j], Lh = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / Lh, uy = (b[1] - a[1]) / Lh;
    const base = [b[0] - ux * head, b[1] - uy * head];
    return { j, base, tri: `M${r10(b[0])} ${r10(b[1])}L${r10(base[0] - uy * w)} ${r10(base[1] + ux * w)}L${r10(base[0] + uy * w)} ${r10(base[1] - ux * w)}Z` };
  };
  const hA = headAt(sc);
  let body = sc.slice(0, hA.j + 1);
  let tris = hA.tri;
  if (two) { const hB = headAt(sc.slice().reverse()); body = body.slice(n - 1 - hB.j); body[0] = hB.base; tris += hB.tri; }
  const d = body.map(([x, yy], i) => (i ? "L" : "M") + r10(x) + " " + r10(yy)).join("") + "L" + r10(hA.base[0]) + " " + r10(hA.base[1]);
  put(name, P3[Math.floor(n / 2)], `<path class="${cls}" d="${d}"/><path class="${hcls}" d="${tris}"/>`, shapes, { bias });
}
// las flechas fuera del plano del corte (el vapor, el condensado): en su propia vertical o a lo largo de su línea
function arrow3(name, P3, { r = 3, head = 13, w = 5.5, cls = "cv-vapor", hcls = "cv-vapor-p" } = {}) {
  const sc = P3.map(at), n = sc.length;
  const b = sc[n - 1];
  let j = n - 2; while (j > 0 && Math.hypot(sc[j][0] - b[0], sc[j][1] - b[1]) < head) j--;
  const a = sc[j], Lh = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / Lh, uy = (b[1] - a[1]) / Lh;
  const base = [b[0] - ux * head, b[1] - uy * head];
  const d = sc.slice(0, j + 1).map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "L" + r10(base[0]) + " " + r10(base[1]);
  put(name, P3[Math.floor(n / 2)], `<path class="${cls}" d="${d}"/><path class="${hcls}" d="M${r10(b[0])} ${r10(b[1])}L${r10(base[0] - uy * w)} ${r10(base[1] + ux * w)}L${r10(base[0] + uy * w)} ${r10(base[1] - ux * w)}Z"/>`, [A.tube(P3, Math.max(r, (w * 1.05) / KS))]);
}
const XCOTA = 0;

/* ---------- orden y salida ---------- */
if (process.env.TS_SDF) {
  const [nm, ...xyz] = process.env.TS_SDF.split(","); const q = xyz.map(Number).map((v) => v * U);
  for (const it of R_.items.filter((i) => i.name === nm)) for (const sh of it.shapes) console.log(nm, sh.kind, "sdf", A.sdf(sh, q).toFixed(3), "cuts", (sh.cut || []).length, (sh.cut || []).map((c) => c.name + ":" + A.sdf(c, q).toFixed(2)).join(" "));
  process.exit(0);
}
if (process.env.TS_PROBE) {
  const [sx, sy, ...names] = process.env.TS_PROBE.split(",");
  const cam = A.cameraBasis(PA), kk = cam.k;
  for (const nm of names) {
    const it = R_.items.find((q) => q.name === nm);
    const base = G.add3(G.mul3(cam.R, (Number(sx) - cam.origin[0]) / kk), G.mul3(cam.D, (Number(sy) - cam.origin[1]) / kk));
    it.shapes.forEach((sh, si) => { let hit = null; for (let t = 1500; t > -1500; t -= 0.05) { const q = G.add3(base, G.mul3(cam.V, t)); if (A.sdf(sh, q) < 0) { hit = q; break; } } console.log(nm, si, sh.kind, hit ? hit.map((v) => (v / U).toFixed(0)).join(", ") + "  depth " + G.dot3(hit, cam.V).toFixed(2) : "no hit"); });
  }
  process.exit(0);
}
if (process.env.TS_ITEM) {
  for (const nm of process.env.TS_ITEM.split(",")) {
    const me = R_.items.find((it) => it.name === nm);
    for (const it of R_.items) {
      if (it === me) continue;
      const o = A.overlapsOf([me, it], PA, { step: STEP });
      for (const pp of o.pairs) console.log(nm, "|", it.name, "  ", pp.front.map((f) => f.area.toFixed(1) + (f.at ? " @" + f.at.map((v) => v.toFixed(1)).join(",") : "")).join(" / "));
    }
  }
  process.exit(0);
}
const t0 = Date.now();
if (!FAST) A.settle(R_, PA, { step: STEP });
if (!FAST) console.log("orden:", ((Date.now() - t0) / 1000).toFixed(1), "s");
R_.items.sort((a, b) => a.key - b.key);

const shades = (f, t, s) => `--anatomy-paper:${f};--anatomy-face:${f};--anatomy-top:${t};--anatomy-shade-0:${s[0]};--anatomy-shade-1:${s[1]};--anatomy-shade-2:${s[2]};--anatomy-shade-3:${s[3]}`;
const flat = (c) => shades(c, c, [c, c, c, c]);
const ACERO = ["#EEF0F2", "#F7F8F9", ["#C9CED3", "#D6DADE", "#E1E4E7", "#ECEEF0"]];
const FUND = ["#DFE2E5", "#E9EBED", ["#C1C6CB", "#CACFD3", "#D3D7DA", "#DADDE0"]];
const PINT = ["#E4E8EA", "#EDF0F1", ["#C7CDD1", "#D0D5D8", "#D8DCDF", "#DFE2E4"]];
const CONC = ["#E8E6E1", "#EFEDE9", ["#D2CFC8", "#D9D6D0", "#DFDDD7", "#E4E2DC"]];
const CAUC = ["#5D666E", "#6B747C", ["#3E464D", "#475057", "#505960", "#576067"]];
const LANA = ["#F2DC8C", "#F7E7AE", ["#D9BE5E", "#E2C970", "#EAD383", "#F0DC95"]];
const VIDRIO = ["#DCEAF2", "#E9F2F7", ["#BCD0DE", "#C8DAE6", "#D3E2EC", "#DCE8F0"]];
const CSS = `.cv-cut{${flat("#C9CED3")}}.cv-cs-cut{${flat("#C1C6CB")}}.cv-paint-cut{${flat("#C7CDD1")}}.cv-conc-cut{${flat("#D2CFC8")}}.cv-gasket-cut{${flat("#3E464D")}}.cv-wool-cut{${flat("#EAD383")}}
.cv-ss,.cv-bolt,.cv-clad{${shades(...ACERO)}}.cv-cs,.cv-cast{${shades(...FUND)}}.cv-paint{${shades(...PINT)}}.cv-conc{${shades(...CONC)}}.cv-gasket{${shades(...CAUC)}}.cv-lever{${shades("#E0A526", "#EDBE4F", ["#B9861A", "#C89320", "#D49D24", "#DCA428"])}}
.cv-glass{${shades(...VIDRIO)}}.cv-glass-hole{fill:#BCD0DE}.cv-gasa{${flat("#D7DBDF")}}.cv-gasa-top{${shades("#D7DBDF", "#E3E6E9", ["#C4C9CE", "#CCD1D5", "#D3D7DB", "#D9DDE0"])}}
.cv-aceite{fill:#E8B84A;fill-opacity:.55}.cv-aceite-sup{fill:#E8B84A;fill-opacity:.4}.cv-visor-liq{${flat("#EDC56A")}}.cv-agua{fill:#BCD0E6;fill-opacity:.55}.cv-boca{fill:#8A96A3}
.cv-chorro{fill:none;stroke:#C98F1C;stroke-width:1px;stroke-dasharray:3 4;stroke-linecap:round}
.cv-flujo{fill:none;stroke:#B07A10;stroke-width:1.8px;stroke-linecap:round;stroke-linejoin:round}.cv-flecha{fill:#B07A10;stroke:none}
.cv-flujo-v{fill:none;stroke:#C2410C;stroke-width:1.8px;stroke-linecap:round;stroke-linejoin:round}.cv-flecha-v{fill:#C2410C;stroke:none}
.cv-vapor{fill:none;stroke:#C2410C;stroke-width:1.8px;stroke-linecap:round;stroke-linejoin:round}.cv-vapor-p{fill:#C2410C;stroke:none}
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
const svg = k.figureSvg({ width: W_, height: H_, label: "Columna empacada al vacío", body: [`<style>${CSS}</style><g class="cv-items">${groups.join("")}</g>`] });
const OUTD = join(HERE, "out");
mkdirSync(OUTD, { recursive: true });
const svgOut = compact(svg);
writeFileSync(join(OUTD, "fig.svg"), svgOut);
writeFileSync(join(OUTD, "fig.css"), k.ISO_CSS);
writeFileSync(join(HERE, "preview.html"), k.pageHtml({ title: "Columna empacada al vacío", theme: "light", width: W_, body: `<div class="iso-stage">${svgOut}</div>`, script: "" }));
console.log("items", R_.items.length, "scale", KS.toFixed(4), "svg", Math.round(svgOut.length / 1024), "KB");
writeFileSync(join(OUTD, "fig_data.json"), JSON.stringify({ P, W: W_, H: H_, ANCLAS: ANCH }));
if (!FAST && !process.argv.includes("--orden")) A.auditOrExit(R_, PA, { crowd: [["reflujo.adentro", "col.cuerpo*"], ["reflujo.adentro", "aisl*"]] });
