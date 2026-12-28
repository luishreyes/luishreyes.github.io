/* ====================================================================
   El silo del carbonato en isométrico (skill anatomy), para el capítulo 8 del libro de operaciones unitarias: un silo
   cilíndrico de fondo cónico, cortado por el plano de su eje (y = 0) sin la mitad que mira al lector.
   Concepto: el camión sopla el polvo con aire por el tubo de llenado, que sube por fuera y entra por el centro del
   techo; el polvo cae y el aire sube al filtro de venteo, pasa por la tela de las mangas y sale limpio; todo el lecho
   baja a la vez por un cono muy inclinado; en el pie, el tornillo saca polvo de toda la salida porque su paso crece.
   Corte: el plano y = 0; se quita la mitad que mira al lector (y > 0) del techo, el cilindro, el cono, la viga anular,
   el filtro, la compuerta, la boca y el canal del tornillo, con dos de las cuatro columnas. Quedan enteros el tornillo,
   el motorreductor, el tubo de llenado, las mangas y lo que está detrás del plano.
   Uso: node build.mjs [--audit] [--fast] [--check] [--detalle]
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
const { tubePieces, tubeSvg } = await import(KIT + "/kit/tube.mjs");
const X = await import(join(HERE, "xprism.mjs"));
const { SI, G0, rIn, zTecho, MANGAS } = await import(join(HERE, "geo.mjs"));
const { personaDePie, CSS_PERSONA } = await import(join(HERE, "../persona.mjs"));
const FAST = process.argv.includes("--fast");
const DET = process.argv.includes("--detalle");
const CHECK = process.argv.includes("--check");
const STEP = Number(process.env.SLO_STEP || (DET ? 1 : 0.5));
const PI = Math.PI, TAU = 2 * Math.PI, D2R = PI / 180;
const XD = [1, 0, 0], YD = [0, 1, 0], ZD = [0, 0, 1];
const ANCH = {};
const { R, t: TW } = SI, { RO, zj: ZJ, zt: ZT, T: TC, tc: TCH } = G0;
const ZO = SI.zo, RB = SI.ro;

/* ---------- la cámara ---------- */
const DD = SI.detalle, RDET = DD.RDET;
const W_ = DET ? 2 * RDET + 20 : 900, H_ = DET ? 2 * RDET + 20 : 1500;
const TB = SI.tubo, TR = SI.tor, FI = SI.filt, PS = SI.persona;
const EXT = [
  [PS.x - 190, PS.y, 0], [PS.x, PS.y + 160, 0], [TB.xEnd - 420, TB.y, TB.zc], [TB.x, 0, TB.top + TB.Rc + 100], [FI.x, 0, FI.zt + 60], [FI.x, -FI.r, FI.zt + 60],
  [TR.xB + 80, 60, TR.z], [TR.xB, 0, 60], [2630, 60, 60], [0, 0, 0], [SI.viga.r, 0, SI.viga.z0],
];
const PMAIN = k.fitProjection(EXT, 900, 1500, { pad: 14, azimuth: SI.AZ, elevation: SI.EL });
// el detalle: el pie de la tolva, en el plano del corte, MDET veces más grande, dentro de un círculo de RDET
const CDET = DD.c, MDET = RDET / (DD.r * G.scaleOf(PMAIN));
const P = DET ? (() => { const Q = { origin: [0, 0], scale: PMAIN.scale * MDET, azimuth: SI.AZ, elevation: SI.EL }; const c = k.iso(CDET, Q); Q.origin = [W_ / 2 - c[0], H_ / 2 - c[1]]; return Q; })() : PMAIN;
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
const inPoly = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const BAND = (s) => { const Bd = [0, 0.2, 0.42, 0.62]; let t = 0; while (t < Bd.length && s >= Bd[t]) t++; return t; };
const circ2 = (c2, q) => `M${r10(c2[0] - q)} ${r10(c2[1])}a${r10(q)} ${r10(q)} 0 1 0 ${r10(2 * q)} 0a${r10(q)} ${r10(q)} 0 1 0 ${r10(-2 * q)} 0Z`;
const toneOf = (n) => { const b = BAND(G.dot3(G.unit3(n), L3)); return b >= 4 ? `<path class="iso-top" d="D"/>` : `<path class="iso-shade" data-shade="${b}" d="D"/>`; };

/* El dibujo va en milímetros; el audit, en centímetros (como el ciclón). */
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

/* ---------- caras planas ---------- */
const faceSvg = (d, cls, tone = "mid") => `<g class="iso-solid ${cls}"><path class="iso-fill" d="${d}"/><path class="iso-shade" data-shade="0" d="${d}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${d}"/></g>`;
const FY = { o: [0, 0, 0], a: YD, u: XD, v: ZD };
const FV = { o: [0, 0, 0], a: ZD, u: XD, v: YD };
const FZs = { o: [0, 0, 0], a: ZD, u: XD, v: YD };

/* ---------- piezas ---------- */
function box(name, [x0, y0, z0], [x1, y1, z1], { cls = "slo-ss", r = 0.4, steps = 2, extra = "", inner = "", owner = name, ground, ref, rec = true } = {}) {
  const plan = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r };
  const sh = A.box([x0, y0, z0], [x1, y1, z1], { name, owner, ...(ground ? { ground } : {}) });
  if (rec) record(sh);
  put(name, ref || [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], wrap(S(k.slabOf(plan, z0, z1 - z0, P, steps, 0), { tone: "mid", inner }), cls) + extra, [sh]);
  return sh;
}
function fp(name, F, poly, s0, s1, { cls = "slo-ss", extra = "", cap = "auto", owner = name, ref = null, ground, rec = true, skip = null, seated, cut } = {}) {
  const sh = A.prism(F, poly, s0, s1, { name, owner, ...(ground ? { ground } : {}), ...(seated ? { seated } : {}), ...(cut ? { cut } : {}) });
  if (rec) record(sh);
  const cu = poly.reduce((q, p) => q + p[0], 0) / poly.length, cv = poly.reduce((q, p) => q + p[1], 0) / poly.length;
  const centre = ref || G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cu)), G.mul3(F.v, cv));
  put(name, centre, X.prismSvg(C, poly, s0, s1, { F, tone: "mid", cls, cap, skip }) + extra, [sh]);
  return sh;
}
const ngon = (r, m, ph = 0) => Array.from({ length: m }, (_, i) => { const t = (TAU * i) / m + ph; return [r * Math.cos(t), r * Math.sin(t)]; });
function disc(name, F, s0, s1, r, { cls = "slo-ss", extra = "", owner = name, n = 0, ground, rec = true, cap = "auto" } = {}) {
  const m = n || Math.max(16, Math.min(72, Math.round((r * KS) / 1.1)));
  const sh = A.disc(F, Math.min(s0, s1), Math.max(s0, s1), r, { name, owner, ...(ground ? { ground } : {}) });
  if (rec) record(sh);
  put(name, G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), X.prismSvg(C, ngon(r, m), Math.min(s0, s1), Math.max(s0, s1), { F, tone: "mid", cls, cap }) + extra, [sh]);
  return sh;
}
function turned(name, F, meridian, { cls = "slo-ss", extra = "", owner = name, steps = 48, rec = true } = {}) {
  const paths = G.lathe(meridian, F, P, { steps });
  const sh = A.lathe(F, meridian, { name, owner });
  if (rec) record(sh);
  const s0 = Math.min(...meridian.map((q) => q[0])), s1 = Math.max(...meridian.map((q) => q[0]));
  put(name, G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), wrap(S(paths, { tone: "mid" }), cls) + extra, [sh]);
  return sh;
}

/* ---------- semilla ---------- */
let seed = 20;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ====================================================================
   el barrido (del ciclón): una sección (s, r) que gira alrededor de un eje. Se pinta cara
   por cara, de atrás hacia adelante; cada arista se dibuja con la cara visible que va después.
   ==================================================================== */
// shadePhi: si se da, el tono de cada cara sale de su normal en ese ángulo (las bandas siguen la sección, como en un
// tubo, sin escalones donde una banda cruza la malla); la visibilidad sigue saliendo de la normal de verdad
function sweepSvg({ F, profile, a0, a1, steps = 0, smooth = [], skip = [], capA = "end", capB = "end", cls = "slo-ss", cutCls = "slo-cut", tone = "mid", shadePhi = null }) {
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
    let ns2 = nn;
    if (shadePhi !== null) { const e2 = G.add3(G.mul3(F.u, Math.cos(shadePhi)), G.mul3(F.v, Math.sin(shadePhi))); ns2 = G.unit3(G.add3(G.mul3(F.a, ns), G.mul3(e2, nr))); }
    faces.push({ i, j, q, n: nn, ns: ns2, vis: G.dot3(nn, V3) > 1e-6, d: G.dot3(cen, V3) });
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
  const keyOf = (f) => { if (f.cap && f.mode === "cut") return `<path class="iso-shade" data-shade="0" d="D"/>`; const b = BAND(G.dot3(f.ns || f.n, L3)); return b >= 4 ? `<path class="iso-top" d="D"/>` : `<path class="iso-shade" data-shade="${b}" d="D"/>`; };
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

/* ====================================================================
   las piezas de revolución de eje vertical: la mitad de atrás (180° a 360°) en sectores, sin tapas, y las caras del
   corte en el plano y = 0 aparte
   ==================================================================== */
const BIG = 20000;
const halfSpace = (n) => A.orientedBox(G.mul3(n, BIG), [n, G.cross3(ZD, n), ZD], [BIG, BIG, BIG], { name: "corte" });
const wedgeCuts = (a0, a1) => { const p0 = a0 * D2R, p1 = a1 * D2R; return [halfSpace([Math.sin(p0), -Math.cos(p0), 0]), halfSpace([-Math.sin(p1), Math.cos(p1), 0])]; };
// el semiespacio n·(x − o) > 0, para quitarlo de una forma (con una base ortonormal cualquiera)
const halfSpaceAt = (n, o) => { n = G.unit3(n); const p = G.unit3(Math.abs(n[2]) < 0.9 ? G.cross3(ZD, n) : G.cross3(XD, n)); return A.orientedBox(G.add3(o, G.mul3(n, BIG)), [n, p, G.cross3(n, p)], [BIG, BIG, BIG], { name: "corte" }); };
// la cuña de ángulos [a0, a1] alrededor del eje de un marco F (ángulo medido de F.u hacia F.v)
const wedgeCutsF = (F, a0, a1) => { const p0 = a0 * D2R, p1 = a1 * D2R; return [halfSpaceAt(G.sub3(G.mul3(F.u, Math.sin(p0)), G.mul3(F.v, Math.cos(p0))), F.o), halfSpaceAt(G.add3(G.mul3(F.u, -Math.sin(p1)), G.mul3(F.v, Math.cos(p1))), F.o)]; };
const SECT = [[180, 255], [255, 330], [330, 360]];
const SECT2 = [[180, 300], [300, 360]];
// prof: polígono cerrado en (r, z); se gira alrededor del eje vertical (o del eje de F)
function revBack(name, prof, { cls = "slo-ss", owner = name, sectors = SECT, skip = [], smooth = [], rec = true, ref = null, tone = "mid", extras = null, F = FV, caps = null } = {}) {
  const profile = prof.map(([r, z]) => [z, r]);
  const rmax = Math.max(...prof.map((q) => q[0])), zc = prof.reduce((q, p) => q + p[1], 0) / prof.length;
  const out = [];
  for (const [a0, a1] of sectors) {
    const steps = Math.max(3, Math.round((a1 - a0) / 6));
    const cp = caps ? caps(a0, a1) : ["none", "none"];
    const svg = sweepSvg({ F, profile, a0: a0 * D2R, a1: a1 * D2R, cls, capA: cp[0], capB: cp[1], skip, smooth, steps, tone }) + (extras ? extras(a0, a1) : "");
    const sh = A.lathe(F, profile, { name: `${name}.${Math.round(a0)}`, owner, cut: F === FV ? wedgeCuts(a0, a1) : wedgeCutsF(F, a0, a1) });
    if (rec) record(sh);
    const am = ((a0 + a1) / 2) * D2R, rr = ref ? ref : rmax * 0.8;
    const c3 = G.add3(G.add3(F.o, G.mul3(F.a, zc)), G.add3(G.mul3(F.u, rr * Math.cos(am)), G.mul3(F.v, rr * Math.sin(am))));
    put(`${name}.${Math.round(a0)}`, c3, svg, [sh]);
    out.push(sh);
  }
  return out;
}
// los puntos de un círculo de pernos que caen en un sector
const boltsIn = (r, z, step, phase = 0, size = 0.55) => (a0, a1) => { const pts = []; for (let a = 180 + phase; a < 360; a += step) if (a >= a0 && a < a1) pts.push(at([r * Math.cos(a * D2R), r * Math.sin(a * D2R), z])); return pts.length ? Dots(pts, { size, tone: "mid" }) : ""; };
// una cara del corte: polígono en (x, z) en y = 0
const capPolys = [];
function cap(name, polyXZ, { cls = "slo-cut", owner = name, rec = true, tone = "mid", extra = "", kind = "metal" } = {}) {
  const d = pth1(polyXZ.map(([x, z]) => pr([x, 0, z])));
  const sh = A.prism(FY, polyXZ, -0.3, 0, { name, owner });
  if (rec) record(sh);
  const cx = polyXZ.reduce((q, p) => q + p[0], 0) / polyXZ.length, cz = polyXZ.reduce((q, p) => q + p[1], 0) / polyXZ.length;
  put(name, [cx, 0, cz], faceSvg(d, cls, tone) + extra, [sh]);
  capPolys.push({ name, poly: polyXZ, kind });
}
const mirror = (polyRZ, s) => polyRZ.map(([r, z]) => [s * r, z]);
function capsLR(name, right, left = right, opts = {}) {
  if (right) cap(`${name}.der`, mirror(right, 1), opts);
  if (left) cap(`${name}.izq`, mirror(left, -1), opts);
}
// una cara de polvo en el plano del corte (no sostiene nada)
function powder(name, polyXZ, { cls = "slo-polvo-c", extra = "", line = "slo-polvo-line", front = 0, grains = 0, zona } = {}) {
  const d = pth1(polyXZ.map(([x, z]) => pr([x, 0, z])));
  const sh = A.prism(FY, polyXZ, front - 0.3, front, { name, owner: "polvo" });
  const cx = polyXZ.reduce((q, p) => q + p[0], 0) / polyXZ.length, cz = polyXZ.reduce((q, p) => q + p[1], 0) / polyXZ.length;
  let gr = "";
  if (grains) {
    const xs = polyXZ.map((q) => q[0]), zs = polyXZ.map((q) => q[1]);
    const [x0, x1, z0, z1] = zona || [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    for (let tries = 0, c = 0; tries < grains * 40 && c < grains; tries++) {
      const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0), q = 9;
      if (!inPoly(polyXZ, x, z) || !inPoly(polyXZ, x + q, z) || !inPoly(polyXZ, x - q, z) || !inPoly(polyXZ, x, z + q) || !inPoly(polyXZ, x, z - q)) continue;
      gr += circ2(pr([x, 0, z]), DET ? 0.5 + rnd() * 0.45 : 0.4 + rnd() * 0.35); c++;
    }
  }
  put(name, [cx, 0, cz], `<path class="${cls}" d="${d}"/>` + (gr ? `<path class="slo-grano" d="${gr}"/>` : "") + extra + (line ? `<path class="${line}" d="${d}"/>` : ""), [sh]);
  capPolys.push({ name, poly: polyXZ, kind: "polvo" });
}
const arcPts = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + ((a1 - a0) * i) / n) * D2R; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; });
function line(name, pts, { r = 5, head = 12, w = 5.5, cls = "slo-flujo", hcls = "slo-flecha", arrow = true } = {}) {
  const sc = pts.map(at), n = sc.length;
  let body;
  const shapes = [A.tube(pts, r)];
  if (arrow) {
    const b = sc[n - 1];
    let j = n - 2; while (j > 0 && Math.hypot(sc[j][0] - b[0], sc[j][1] - b[1]) < head) j--;
    const a = sc[j], Lh = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / Lh, uy = (b[1] - a[1]) / Lh;
    const base = [b[0] - ux * head, b[1] - uy * head];
    const keep = sc.slice(0, j + 1);
    body = keep.map(([x, yy], i) => (i ? "L" : "M") + r10(x) + " " + r10(yy)).join("") + "L" + r10(base[0]) + " " + r10(base[1]);
    body = `<path class="${cls}" d="${body}"/><path class="${hcls}" d="M${r10(b[0])} ${r10(b[1])}L${r10(base[0] - uy * w)} ${r10(base[1] + ux * w)}L${r10(base[0] + uy * w)} ${r10(base[1] - ux * w)}Z"/>`;
    const tip = pts[n - 1], q0 = pts[j], fr = Math.min(1, head / Lh), pB = [0, 1, 2].map((q) => tip[q] + (q0[q] - tip[q]) * fr * 0.72);
    shapes.push(A.ball(tip, r * 1.5), A.ball(pB, (w * 0.92) / KS));
  } else body = `<path class="${cls}" d="${sc.map(([x, yy], i) => (i ? "L" : "M") + r10(x) + " " + r10(yy)).join("")}"/>`;
  put(name, pts[Math.floor(n / 2)], body, shapes);
}
// una curva por puntos de control (Catmull-Rom)
function spline(ctl, per = 14) {
  const pts = [];
  for (let i = 0; i < ctl.length - 1; i++) {
    const p0 = ctl[Math.max(0, i - 1)], p1 = ctl[i], p2 = ctl[i + 1], p3 = ctl[Math.min(ctl.length - 1, i + 2)];
    for (let j = 0; j < per; j++) { const t = j / per, t2 = t * t, t3 = t2 * t; pts.push([0, 1, 2].map((q) => 0.5 * (2 * p1[q] + (-p0[q] + p2[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * t3))); }
  }
  pts.push(ctl[ctl.length - 1]);
  return pts;
}
const PSC = DET ? 1.5 / MDET : 1;      // en el detalle, las partículas no crecen con el dibujo
const PHV = Math.atan2(V3[1], V3[0]) / D2R;                      // el lado del lector, alrededor de un eje vertical
function particles(name, list, cls, ref) {
  // list: [[x, y, z, r]]; cada partícula es un círculo, y una esfera para el orden
  let d = "";
  const shapes = [];
  for (const [x, y, z, r] of list) { d += circ2(at([x, y, z]), r * KS * PSC); shapes.push(A.ball([x, y, z], r * PSC)); }
  if (!d) return;
  put(name, ref || list[Math.floor(list.length / 2)].slice(0, 3), `<path class="${cls}" d="${d}"/>`, shapes);
}

/* ---------- más ayudas: caras del corte de una pieza fuera del eje, medias piezas, tubos y arcos ---------- */
// las dos caras del corte de una pieza de revolución de eje vertical en (xa, 0): la derecha y la izquierda
function capsAt(name, xa, polyRZ, opts = {}) {
  cap(`${name}.der`, polyRZ.map(([r, z]) => [xa + r, z]), opts);
  cap(`${name}.izq`, polyRZ.map(([r, z]) => [xa - r, z]), opts);
}
const FXa = (y, z, x = 0) => ({ o: [x, y, z], a: XD, u: YD, v: ZD });
const FYa = (x, z, y = 0) => ({ o: [x, y, z], a: YD, u: XD, v: ZD });
const FZa = (x, y, z = 0) => ({ o: [x, y, z], a: ZD, u: XD, v: YD });
const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
// media pieza de revolución (y ≤ 0) alrededor de un eje horizontal paralelo a x: prof en (x, r)
function revX(name, F, prof, { cls = "slo-ss", owner = name, extra = "", ref, steps = 18 } = {}) {
  const svg = sweepSvg({ F, profile: prof, a0: PI / 2, a1: 1.5 * PI, capA: "none", capB: "none", cls, steps }) + extra;
  const sh = record(A.lathe(F, prof, { name, owner, cut: [A.box([-BIG, 0, -BIG], [BIG, BIG, BIG])] }));
  put(name, ref, svg, [sh]);
}
// un arco de curva de tubo en el plano que pasa por dos direcciones unitarias: del centro c, radio Rc
const arco3 = (c, e0, e1, Rc, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = ((PI / 2) * i) / n; return G.add3(c, G.add3(G.mul3(e0, Rc * Math.cos(a)), G.mul3(e1, Rc * Math.sin(a)))); });
function tubeShape(part) {
  const pts = [], rs = [];
  part.points.forEach((q, i) => { if (!pts.length || G.len3(G.sub3(q, pts[pts.length - 1])) > 1 || i === part.points.length - 1) { if (pts.length > 1 && i === part.points.length - 1 && G.len3(G.sub3(q, pts[pts.length - 1])) <= 1) { pts.pop(); rs.pop(); } pts.push(q); rs.push(part.radii[i]); } });
  return A.tube(pts, rs);
}
// un tubo por una línea de puntos ya lisa
function tubo(name, line3, r, { cls = "slo-ss", owner = name, ends = [true, true], free = [false, false], maxLength = 420, gaps = [], touch, caps = true, breaks = [] } = {}) {
  R_.route(name, line3.map((p) => p.map((v) => v * U)), r * U, { owner, gaps: gaps.map(([a, b]) => [a * U, b * U]), ends, free, touch, piece: "frame", move: [0, 0, 0], ride: "frame" });
  tubePieces(line3, r, P, { maxLength, spacing: Math.max(3, Math.min(40, r * 0.5)), gaps, caps, breaks }).forEach((part, index) => {
    R_.put({ piece: "frame", ride: "frame", at: part.mid.map((v) => v * U), svg: wrap(tubeSvg(part, { tone: "mid" }), cls), move: [0, 0, 0], name: `${name}:${index}`, route: name, chunk: index, shapes: [cm(tubeShape(part))] });
  });
}
// una manija: una varilla doblada con las dos puntas en la tapa
const asa = (x, y, z) => G.fillet([[x - 85, y, z], [x - 85, y, z + 90], [x + 85, y, z + 90], [x + 85, y, z]], 40, 6, { P, tube: 9 });
// un tubo vertical que sale del techo cónico: abajo, la curva donde corta el techo; arriba, su tapa
const techoLleno = A.lathe(FV, [[0, 0], [0, SI.techo.r], [ZT, SI.techo.r], [zTecho(0), 0]], { name: "techo", owner: "silo", piece: "frame", ride: "frame", move: [0, 0, 0] });
function caraTubo(xc, yc, rr, a0, a1, zb, zt, dentro) {
  // la cara de un cilindro vertical entre dos ángulos (grados), de zb(x, y) a zt, por fuera o por dentro
  const n = Math.max(3, Math.round((a1 - a0) / 5)), pt = (i, z) => { const a = (a0 + ((a1 - a0) * i) / n) * D2R, x = xc + rr * Math.cos(a), y = yc + rr * Math.sin(a); return at([x, y, typeof z === "function" ? z(x, y) : z]); };
  let out = "", key = null, dd = "";
  const flush = () => { if (key !== null) out += key.replace("D", dd); dd = ""; };
  const vis = [];
  for (let i = 0; i < n; i++) { const am = (a0 + ((a1 - a0) * (i + 0.5)) / n) * D2R, s = dentro ? -1 : 1, nn = [s * Math.cos(am), s * Math.sin(am), 0]; if (G.dot3(nn, V3) <= 1e-6) continue; vis.push(i); const t = toneOf(nn); if (t !== key) { flush(); key = t; } dd += pth1([pt(i, zb), pt(i + 1, zb), pt(i + 1, zt), pt(i, zt)]); }
  flush();
  if (!vis.length) return "";
  const i0 = vis[0], i1 = vis[vis.length - 1] + 1, ab = [], ar = [];
  for (let i = i0; i <= i1; i++) { ab.push(pt(i, zb)); ar.push(pt(i, zt)); }
  return out + `<path class="iso-line iso-edge" data-tone="mid" d="${pthO([ar[0], ...ab, ar[ar.length - 1]])}${pthO(ar)}"/>`;
}
function montante(name, xc, yc, rr, zt, { cls = "slo-ss", owner = name } = {}) {
  const F = FZa(xc, yc), zc = zTecho(Math.hypot(xc, yc)), sh = record(A.disc(F, zc - rr * G0.tr - 12, zt, rr, { name, owner, cut: techoLleno, seated: true }));
  const tapa = pth1(ngon(rr, 40).map(([u, v]) => at([xc + u, yc + v, zt])));
  put(name, [xc, yc, (zc + zt) / 2], `<g class="iso-solid ${cls}" data-seamless="">${caraTubo(xc, yc, rr, PHV - 90, PHV + 90, (x, y) => zTecho(Math.hypot(x, y)), zt, false)}<path class="iso-top" d="${tapa}"/><path class="iso-line iso-edge" data-tone="mid" d="${tapa}"/></g>`, [sh]);
}
// el largo recorrido hasta la altura z en un tramo vertical de una línea (el primero que la cruza)
function largoZ(line3, z) { let s = 0; for (let i = 1; i < line3.length; i++) { const a = line3[i - 1], b = line3[i], L = G.len3(G.sub3(b, a)); if ((z - a[2]) * (z - b[2]) <= 0 && Math.abs(b[2] - a[2]) > 0.99 * L) return s + Math.abs(z - a[2]); s += L; } return s; }

/* ====================================================================
   1 · la envolvente: el cilindro con su faldón hasta la viga anular, el cono de 24° con la vertical, el ángulo de
   remate y el techo cónico con las bocas del tubo de llenado y del filtro
   ==================================================================== */
const VI = SI.viga, RM = SI.remate, TE = SI.techo;
const ZCF = ZJ - TCH / TC;                    // donde la cara de afuera del cono llega a la pared por dentro
{
  const own = "silo";
  const anillo = (z, r, a0, a1) => { const pts = []; const n = Math.max(3, Math.round((a1 - a0) / 3)); for (let i = 0; i <= n; i++) { const a = (a0 + ((a1 - a0) * i) / n) * D2R; pts.push(at([r * Math.cos(a), r * Math.sin(a), z])); } return pthO(pts); };
  const costuras = (zs, tv, zv0, zv1) => (a0, a1) => {
    const afuera = a0 >= 330 - 1e-6;
    let d = zs.map((z) => anillo(z, afuera ? RO : R, a0, a1)).join("");
    if (tv >= a0 && tv < a1) { const p = at([R * Math.cos(tv * D2R), R * Math.sin(tv * D2R), zv0]), q = at([R * Math.cos(tv * D2R), R * Math.sin(tv * D2R), zv1]); d += pthO([p, q]); }
    return Ln(d, { tone: "faint" });
  };
  // el faldón, debajo de la unión: solo se ve por fuera, a la derecha
  revBack("faldon", [[R, VI.z0], [RO, VI.z0], [RO, ZJ], [R, ZJ]], { owner: own, sectors: [[180, 255], [255, 330], [330, 360]] });
  const zc1 = ZJ + 1590, zc2 = ZJ + 3180;
  const bajo = (q) => zTecho(q) - TE.t - 1;                   // la cara de abajo del techo
  revBack("cilindro", [[R, ZJ], [RO, ZJ], [RO, bajo(RO)], [R, bajo(R)]], { owner: own, extras: (a0, a1) => costuras([zc1, zc2], 222, ZJ, zc1)(a0, a1) + costuras([], 276, zc1, zc2)(a0, a1) + costuras([], 238, zc2, ZT)(a0, a1) });
  capsLR("cilindro.corte", [[R, VI.z0], [RO, VI.z0], [RO, bajo(RO)], [R, bajo(R)]], undefined, { owner: own });
  revBack("cono", [[RB, ZO], [R, ZJ], [R, ZCF], [RB + TCH, ZO]], { owner: own, extras: (a0, a1) => { if (a0 < 330 - 1e-6 || DET) return ""; const z = ZO + 1650, rr = rIn(z) + TCH; return Ln(anillo(z, rr, a0, a1), { tone: "faint" }); } });
  capsLR("cono.corte", [[RB, ZO], [R, ZJ], [R, ZCF], [RB + TCH, ZO]], undefined, { owner: own });
  // el ángulo de remate, por fuera, en el borde de arriba
  const RA = [[RO, RM.z], [RM.r, RM.z], [RM.r, bajo(RM.r)], [RO, bajo(RO)]];
  revBack("remate", RA, { owner: own });
  capsLR("remate.corte", RA, undefined, { owner: own });
  // el techo: la cara de arriba, con el agujero de la boca de llenado y el del filtro, y su cara del corte
  const N = 90, borde = [], z3 = (x, y) => [x, y, zTecho(Math.hypot(x, y))];
  for (let i = 0; i <= N; i++) { const a = (360 - (180 * i) / N) * D2R; borde.push(z3(TE.r * Math.cos(a), TE.r * Math.sin(a))); }
  const rec = (xa, xb) => Array.from({ length: 13 }, (_, i) => z3(xa + ((xb - xa) * i) / 12, 0));
  const rf = FI.r + FI.t;
  const hueco = (xc, r) => Array.from({ length: 33 }, (_, i) => { const a = (180 + (180 * i) / 32) * D2R; return z3(xc + r * Math.cos(a), r * Math.sin(a)); });
  const cara = [...borde, ...rec(-TE.r, -TE.boq), ...hueco(0, TE.boq), ...rec(TE.boq, FI.x - rf), ...hueco(FI.x, rf), ...rec(FI.x + rf, TE.r)];
  const d = pth1(cara.map(pr));
  const n = [0, -Math.sin(TE.ang * D2R), Math.cos(TE.ang * D2R)];
  // los nervios del techo: las juntas radiales de las láminas
  const jun = [205, 235, 262, 292, 318, 342].map((a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); let r0 = 420; for (let r = TE.r; r > 420; r -= 5) if (Math.hypot(r * c - FI.x, r * s) < rf + 4) { r0 = r + 5; break; } return r0 < TE.r - 60 ? pthO([at(z3(r0 * c, r0 * s)), at(z3(TE.r * c, TE.r * s))]) : ""; }).join("");
  // la placa del centro, donde terminan las juntas
  const corona = (() => { const pts = []; for (let a = 180; a <= 360; a += 3) { const c = Math.cos(a * D2R), sn = Math.sin(a * D2R); if (Math.hypot(420 * c - FI.x, 420 * sn) < rf) break; pts.push(at(z3(420 * c, 420 * sn))); } return pthO(pts); })();
  const labio = Ln(anillo(ZT - TE.t, TE.r, 330, 360), { tone: "mid" });
  const roofM = [[zTecho(0) - TE.t, 0], [ZT - TE.t, TE.r], [ZT, TE.r], [zTecho(0), 0]];
  const quita = [A.box([-BIG, 0, -BIG], [BIG, BIG, BIG]), A.disc(FZa(FI.x, 0), 0, 12000, rf), A.disc(FZa(0, 0), 0, 12000, TE.boq)];
  const roof = A.lathe(FV, roofM, { name: "techo", owner: own, cut: quita });
  record(roof);
  put("techo", [-300, -600, ZT + 160], `<g class="iso-solid slo-ss">${toneOf(n).replace("D", d)}<path class="iso-line iso-edge" data-tone="mid" d="${d}"/></g>` + Ln(jun + corona, { tone: "faint" }) + labio, [roof]);
  const banda = (xa, xb) => { const p = []; for (let i = 0; i <= 10; i++) { const x = xa + ((xb - xa) * i) / 10; p.push([x, zTecho(Math.abs(x))]); } for (let i = 10; i >= 0; i--) { const x = xa + ((xb - xa) * i) / 10; p.push([x, zTecho(Math.abs(x)) - TE.t]); } return p; };
  cap("techo.corte.izq", banda(-TE.r, -TE.boq), { owner: own });
  cap("techo.corte.med", banda(TE.boq, FI.x - rf), { owner: own });
  cap("techo.corte.der", banda(FI.x + rf, TE.r), { owner: own });
  ANCH.CILINDRO = [RO * Math.cos(345 * D2R), RO * Math.sin(345 * D2R), 7900];
  ANCH.CONO = [(rIn(3730) + TCH) * Math.cos(346 * D2R), (rIn(3730) + TCH) * Math.sin(346 * D2R), 3730];
}

/* ====================================================================
   2 · el polvo: 25 t. La cara del corte, con las franjas que muestran cómo baja el lecho (planas en el cilindro, que
   baja parejo; hundidas en el cono, donde el centro va más rápido, y cada vez más separadas), hasta el tornillo; y la
   superficie, un cono suave bajo la entrada
   ==================================================================== */
const XT0 = TR.x0 - 60;                                      // donde empieza el polvo en el canal
const CO_ = SI.comp;
const limites = (() => { const out = [TR.x0]; for (const p of TR.pasos) out.push(out[out.length - 1] + p); while (out[out.length - 1] < TR.xB - 60) out.push(out[out.length - 1] + TR.paso); return out; })();
const zFondo = TR.z - TR.canal;
{
  const xw = G0.zPared, lad = (s) => [[s * R, xw], [s * R, ZJ], [s * RB, ZO], [s * RB, TR.tapa]];
  const cuerpo = [[0, G0.zPico], ...lad(1), ...lad(-1).reverse()];
  // las franjas: capas de igual volumen, y por eso de igual tiempo; en el cilindro cada 220 mm
  const paso = 220, H0 = R / TC, gr = 34, franjas = [];
  const capa = (zc, hunde) => { const pts = []; const n = 24; const r = rIn(zc); for (let i = 0; i <= n; i++) { const u = -1 + (2 * i) / n; pts.push([u, zc - hunde * (1 - Math.abs(u) ** 1.6)]); } return pts.map(([u, z]) => [u * rIn(Math.min(z + hunde * 0, zc)) * 1, z]); };
  const franja = (zc, hunde, g) => {
    // el borde sigue la pared: cada punto va a su fracción del radio a su propia altura
    const up = [], dn = [], n = 28;
    for (let i = 0; i <= n; i++) { const u = -1 + (2 * i) / n, z = zc - hunde * (1 - Math.abs(u) ** 1.5); up.push([u * rIn(z), z]); }
    for (let i = n; i >= 0; i--) { const u = -1 + (2 * i) / n, z = zc - g - hunde * 1.03 * (1 - Math.abs(u) ** 1.5); dn.push([u * rIn(z), z]); }
    return [...up, ...dn];
  };
  void capa;
  for (let z = ZJ + 60; z < G0.zPared - 140; z += paso) franjas.push(franja(z, z < ZJ + 200 ? 26 : 0, gr));
  const f0 = (paso * 3) / H0;                               // la fracción del volumen del cono completo por capa
  for (let i = 1; i < 6; i++) { const q = ((ZJ + 60 - ZJ + H0) / H0) ** 3 - i * f0; if (q <= 0.012) break; const h = H0 * Math.cbrt(q), zc = ZJ - (H0 - h); franjas.push(franja(zc, 40 + 95 * i ** 1.35, gr * (H0 / h) ** 0.6)); }
  const bandas = franjas.map((p) => `<path class="slo-polvo-b" d="${pth1(p.map(([x, z]) => pr([x, 0, z])))}"/>`).join("");
  powder("polvo", cuerpo, { extra: DET ? "" : bandas, grains: DET ? 190 : 620, zona: DET ? [-420, 420, ZO - 240, ZO + 420] : undefined });
  revBack("polvo.superficie", [[0, xw - 8], [R, xw - 8], [R, xw], [0, G0.zPico]], { cls: "slo-polvo", owner: "polvo", skip: [0, 1], rec: false });
  // el polvo del canal: lleno bajo la salida; después, hasta un tercio de la sección
  const y0 = zFondo + 1, canal = [[XT0, y0], [XT0, TR.tapa], [limites[6] + 40, TR.tapa]];
  const nivel = TR.z - 38;
  canal.push([limites[6] + 95, TR.z + 30], [limites[7] - 10, nivel], [TR.rot[0], nivel], [TR.rot[0], y0]);
  powder("polvo.canal", canal, { grains: DET ? 90 : 40, zona: DET ? [XT0, 640, y0, TR.tapa] : undefined });
  // después de la rotura: hasta la boca de descarga
  const fin = rect(TR.rot[1], y0, TR.desc[0] + 40, nivel);
  powder("polvo.canal2", fin, { grains: DET ? 0 : 6 });
  ANCH.POLVO = [1290, 0, ZJ + 1160];
  ANCH.SUPERFICIE = [600, -300, G0.zPico - 120];
}

/* ====================================================================
   3 · el apoyo: la viga anular que refuerza la unión, las celdas de carga sobre las columnas, las columnas y el
   arriostramiento de atrás. Las columnas van a 190° y 280° (las de 10° y 100° se van con el corte): así el tornillo
   pasa entre dos de ellas
   ==================================================================== */
{
  const own = "apoyo", CL = SI.col, a = VI.ala, w = VI.alma / 2;
  // la viga en I curvada: ala de abajo, alma y ala de arriba
  const AB = [[RO, VI.z0], [VI.r, VI.z0], [VI.r, VI.z0 + a], [RO, VI.z0 + a]], AR = [[RO, VI.z1 - a], [VI.r, VI.z1 - a], [VI.r, VI.z1], [RO, VI.z1]];
  const AL = [[VI.rAlma - w, VI.z0 + a], [VI.rAlma + w, VI.z0 + a], [VI.rAlma + w, VI.z1 - a], [VI.rAlma - w, VI.z1 - a]];
  revBack("viga.abajo", AB, { owner: own }); revBack("viga.alma", AL, { owner: own }); revBack("viga.arriba", AR, { owner: own });
  const I = [[RO, VI.z0], [VI.r, VI.z0], [VI.r, VI.z0 + a], [VI.rAlma + w, VI.z0 + a], [VI.rAlma + w, VI.z1 - a], [VI.r, VI.z1 - a], [VI.r, VI.z1], [RO, VI.z1], [RO, VI.z1 - a], [VI.rAlma - w, VI.z1 - a], [VI.rAlma - w, VI.z0 + a], [RO, VI.z0 + a]];
  capsLR("viga.corte", I, undefined, { owner: own });
  for (const ang of CL.angs) {
    const ph = ang * D2R, cx = CL.r * Math.cos(ph), cy = CL.r * Math.sin(ph), h = CL.w / 2, bp = CL.base / 2, n = `col${ang}`;
    box(`${n}.dado`, [cx - bp - 60, cy - bp - 60, 0], [cx + bp + 60, cy + bp + 60, CL.z0], { cls: "slo-conc", owner: own, ground: true, r: 4 });
    box(`${n}.base`, [cx - bp, cy - bp, CL.z0], [cx + bp, cy + bp, CL.z0 + CL.placa], { cls: "slo-paint", owner: own, r: 2, steps: 1, extra: Dots([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => at([cx + u * (bp - 34), cy + v * (bp - 34), CL.z0 + CL.placa])), { size: 0.6, tone: "mid" }) });
    box(n, [cx - h, cy - h, CL.z0 + CL.placa], [cx + h, cy + h, CL.top], { cls: "slo-paint", owner: own, r: 3 });
    box(`${n}.tapa`, [cx - h - 25, cy - h - 25, CL.top], [cx + h + 25, cy + h + 25, CL.celda[0]], { cls: "slo-paint", owner: own, r: 2, steps: 1 });
    // la celda de carga: el cuerpo de acero entre dos placas, con su cable
    const [c0, c1] = CL.celda;
    disc(`${n}.celda.pie`, FZa(cx, cy), c0, c0 + 26, 82, { cls: "slo-cast", owner: own });
    disc(`${n}.celda`, FZa(cx, cy), c0 + 26, c1 - 26, 62, { cls: "slo-celda", owner: own });
    disc(`${n}.celda.cabeza`, FZa(cx, cy), c1 - 26, c1, 46, { cls: "slo-cast", owner: own });
    box(`${n}.oreja`, [cx - h - 20, cy - h - 20, c1], [cx + h + 20, cy + h + 20, VI.z0], { cls: "slo-ss", owner: own, r: 2, steps: 1 });
  }
  const [p, q] = CL.angs.map((g) => [CL.r * Math.cos(g * D2R), CL.r * Math.sin(g * D2R)]);
  const u = G.unit3([q[0] - p[0], q[1] - p[1], 0]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), nn = [-u[1], u[0], 0];
  // el puntal, un tubo cuadrado entre las dos columnas, con los extremos cortados a ras de la cara de cada una
  const ent = CL.w / 2 / Math.max(Math.abs(u[0]), Math.abs(u[1]));
  const PU = SI.puntal, hw = PU.w / 2;
  const enCara = (off) => { const xa = p[0] + CL.w / 2, ya = q[0] - CL.w / 2, g = (x) => { const t = (x - p[0] - nn[0] * off) / u[0]; return [x, p[1] + nn[1] * off + u[1] * t]; }; return [g(xa), g(ya)]; };
  const [P1, P2] = enCara(-hw), [P4, P3] = enCara(hw);
  fp("puntal", FZa(0, 0), [P1, P2, P3, P4], PU.z - hw, PU.z + hw, { cls: "slo-paint", owner: own });
  // la cruz de varillas, entre el puntal y la cabeza de las columnas, con sus cartelas
  const e3 = (s, z) => G.add3([p[0], p[1], z], G.mul3(u, s));
  const za = PU.z + hw + 60, zb = PU.zt;
  for (const [i, s, z] of [[0, ent, za], [1, L - ent, za], [2, ent, zb], [3, L - ent, zb]]) {
    const sg = i % 2 ? -1 : 1, up = i < 2 ? 1 : -1;
    fp(`cartela${i}`, { o: e3(s, z), a: nn, u: G.mul3(u, sg), v: [0, 0, up] }, [[0, -50], [150, 20], [110, 110], [0, 190]], -6, 6, { cls: "slo-paint", owner: own });
  }
  // cada varilla va de un terminal a otro, soldados a las cartelas, una por cada lado
  const varilla = (nm, s0, z0, s1, z1, off) => {
    const A0 = G.add3(e3(s0, z0), G.mul3(nn, off)), A1 = G.add3(e3(s1, z1), G.mul3(nn, off)), w = G.unit3(G.sub3(A1, A0)), Lv = G.len3(G.sub3(A1, A0)), Fw = { o: A0, a: w, u: nn, v: G.cross3(w, nn) }, h = 95;
    disc(`${nm}.terminal0`, Fw, 0, h, 26, { cls: "slo-paint", owner: own }); disc(`${nm}.terminal1`, Fw, Lv - h, Lv, 26, { cls: "slo-paint", owner: own });
    tubo(nm, [G.add3(A0, G.mul3(w, h)), G.add3(A0, G.mul3(w, Lv - h))], PU.r, { cls: "slo-paint", maxLength: 2600, touch: ["cartela0", "cartela1", "cartela2", "cartela3"] });
  };
  varilla("cruz1", ent + 60, za + 70, L - ent - 60, zb - 70, 32);
  varilla("cruz2", L - ent - 60, za + 70, ent + 60, zb - 70, -32);
  ANCH.VIGA = [VI.r * Math.cos(340 * D2R), VI.r * Math.sin(340 * D2R), VI.z1 - 12];
  const ph = CL.angs[0] * D2R;
  ANCH.CELDA = [CL.r * Math.cos(ph) - 48, CL.r * Math.sin(ph) + 38, CL.celda[0] + 70];
  ANCH.COLUMNA = [CL.r * Math.cos(ph) - 60, CL.r * Math.sin(ph) + 75, 2900];
}

/* ====================================================================
   4 · el pie: la brida del cono, la compuerta de corredera (abierta, con la hoja corrida a la izquierda), la boca y el
   canal del tornillo, con su tapa, sus tapas de extremo, sus patas y la boca de descarga; interrumpido por una rotura
   ==================================================================== */
{
  const own = "pie", BR = SI.brida, c = CO_, T2 = c.pl, HO = c.hoja;
  revBack("cono.brida", [[RB, BR.z0], [BR.r, BR.z0], [BR.r, ZO], [RB, ZO]], { owner: "silo", extras: boltsIn(BR.r - 26, ZO, 30, 15) });
  capsLR("cono.brida.corte", [[RB, BR.z0], [BR.r, BR.z0], [BR.r, ZO], [RB, ZO]], undefined, { owner: "silo" });
  // el marco de la compuerta: el larguero de atrás, las placas de arriba y de abajo, el tope de la derecha
  box("comp.larguero", [c.cola, -c.y, c.z0], [c.x, -RB, c.z1], { cls: "slo-paint", owner: own, r: 0, steps: 1 });
  box("comp.arriba", [c.cola, -RB, c.z1 - T2], [-RB, 0, c.z1], { cls: "slo-paint", owner: own, r: 0, steps: 1 });
  box("comp.abajo", [c.cola, -RB, c.z0], [-RB, 0, c.z0 + T2], { cls: "slo-paint", owner: own, r: 0, steps: 1 });
  box("comp.tope", [RB, -RB, c.z0], [c.x, 0, c.z1], { cls: "slo-paint", owner: own, r: 0, steps: 1 });
  cap("comp.arriba.corte", rect(c.cola, c.z1 - T2, -RB, c.z1), { cls: "slo-cut-p", owner: own });
  cap("comp.abajo.corte", rect(c.cola, c.z0, -RB, c.z0 + T2), { cls: "slo-cut-p", owner: own });
  cap("comp.tope.corte", rect(RB, c.z0, c.x, c.z1), { cls: "slo-cut-p", owner: own });
  // los empaques que sellan la hoja, junto a la salida, y los del extremo
  for (const [i, x0, x1] of [[0, -RB - 44, -RB], [1, c.cola, c.cola + 34]]) {
    cap(`comp.empaque.a${i}`, rect(x0, HO[1], x1, c.z1 - T2), { cls: "slo-goma", owner: own });
    cap(`comp.empaque.b${i}`, rect(x0, c.z0 + T2, x1, HO[0]), { cls: "slo-goma", owner: own });
  }
  // la hoja, abierta, con su manija
  box("comp.hoja", [c.hojaX[0], -RB + 4, HO[0]], [c.hojaX[1], 0, HO[1]], { cls: "slo-ss", owner: own, r: 0, steps: 1 });
  cap("comp.hoja.corte", rect(c.hojaX[0], HO[0], c.hojaX[1], HO[1]), { cls: "slo-cut", owner: own });
  const zh = (HO[0] + HO[1]) / 2, xh = c.hojaX[0];
  box("comp.manija.placa", [xh - 14, -RB + 4, HO[0] - 24], [xh, 60, HO[1] + 24], { cls: "slo-ss", owner: own, r: 0, steps: 1 });
  disc("comp.manija.bra", FXa(-34, zh), xh - 74, xh - 14, 9, { cls: "slo-ss", owner: own, n: 10 });
  disc("comp.manija.bra2", FXa(44, zh), xh - 74, xh - 14, 9, { cls: "slo-ss", owner: own, n: 10 });
  disc("comp.manija", FYa(xh - 84, zh), -70, 80, 13, { cls: "slo-goma3", owner: own, n: 14 });
  ANCH.COMPUERTA = [-420, 0, c.z1 - T2 / 2];
  ANCH.HOJA = [-520, 0, zh];

  // la boca: las paredes que bajan de la compuerta a la tapa del canal
  const zb = TR.tapa + TR.tt, yb = -TR.canal, e = 11;
  box("boca.atras", [-RB - e, yb - e, zb], [RB + e, yb, c.z0], { cls: "slo-ss", owner: own, r: 0, steps: 1 });
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -RB - e : RB, x1 = x0 + e;
    box(`boca.lado${s > 0 ? "der" : "izq"}`, [x0, yb, zb], [x1, 0, c.z0], { cls: "slo-ss", owner: own, r: 0, steps: 1 });
    cap(`boca.corte.${s > 0 ? "der" : "izq"}`, rect(x0, zb, x1, c.z0), { owner: own });
  }

  // el canal: la U de atrás en cada tramo, su tapa y sus caras del corte
  const rc = TR.canal, w = TR.pared, zt = TR.tapa, U_ = [];
  for (let i = 0; i <= 12; i++) { const a = (-90 - (90 * i) / 12) * D2R; U_.push([rc * Math.cos(a), rc * Math.sin(a)]); }
  U_[0][0] = 0; U_.push([-rc, zt - TR.z], [-rc - 46, zt - TR.z], [-rc - 46, zt - TR.z - w], [-rc - w, zt - TR.z - w]);
  for (let i = 12; i >= 0; i--) { const a = (-90 - (90 * i) / 12) * D2R; U_.push([i === 0 ? 0 : (rc + w) * Math.cos(a), (rc + w) * Math.sin(a)]); }
  const nU = U_.length, skipU = new Set([nU - 1]);
  const DS = TR.desc, tramos = [["a", TR.xA, TR.rot[0]], ["b", TR.rot[1], DS[0]], ["c", DS[1], TR.xB]];
  for (const [t, a, b] of tramos) { fp(`canal.${t}`, FXa(0, TR.z), U_, a, b, { owner: own, skip: skipU, ref: [(a + b) / 2, -rc, TR.z], cap: t === "a" ? "auto" : "auto" }); cap(`canal.${t}.corte`, rect(a, zFondo - w, b, zFondo), { owner: own }); }
  // en la descarga, el canal no tiene fondo: queda la pared de atrás, hasta la boca
  box("descarga.pared", [DS[0], -rc - w, 640], [DS[1], -rc, zt], { owner: own, r: 0, steps: 1 });
  for (const [n, x0, x1] of [["izq", DS[0] - w, DS[0]], ["der", DS[1], DS[1] + w]]) { box(`descarga.${n}`, [x0, -rc - w, 640], [x1, 0, zFondo - w], { owner: own, r: 0, steps: 1 }); cap(`descarga.${n}.corte`, rect(x0, 640, x1, zFondo - w), { owner: own }); }
  // el fuelle de la descarga
  const fx0 = DS[0] - w - 16, fx1 = DS[1] + w + 16;
  box("descarga.fuelle", [fx0, -rc - w - 16, 500], [fx1, -rc - w + 4, 640], { cls: "slo-goma3", owner: own, r: 0, steps: 1 });
  cap("descarga.fuelle.izq", rect(fx0, 500, fx0 + 18, 640), { cls: "slo-goma", owner: own });
  cap("descarga.fuelle.der", rect(fx1 - 18, 500, fx1, 640), { cls: "slo-goma", owner: own });
  // la tapa, con su hueco en la boca, y sus pernos sobre el labio de atrás
  const tapas = [["a", TR.xA, -RB], ["b", RB, TR.rot[0]], ["c", TR.rot[1], TR.xB]];
  for (const [t, a, b] of tapas) {
    const pn = []; for (let x = Math.ceil((a + 60) / 220) * 220; x < b - 20; x += 220) pn.push(at([x, -rc - 26, zt + TR.tt]));
    box(`tapa.${t}`, [a, -rc - 46, zt], [b, 0, zt + TR.tt], { owner: own, r: 0, steps: 1, extra: pn.length ? Dots(pn, { size: 0.45, tone: "mid" }) : "" });
    cap(`tapa.${t}.corte`, rect(a, zt, b, zt + TR.tt), { owner: own });
  }
  // las tapas de los extremos
  for (const [n, a, b] of [["atras", TR.xA - 14, TR.xA], ["fin", TR.xB, TR.xB + 14]]) {
    box(`extremo.${n}`, [a, -rc - 46, zFondo - w - 26], [b, 0, zt + TR.tt], { cls: "slo-paint", owner: own, r: 0, steps: 1 });
    cap(`extremo.${n}.corte`, rect(a, zFondo - w - 26, b, zt + TR.tt), { cls: "slo-cut-p", owner: own });
  }
  // las patas del canal: un travesaño bajo la U y la pata de atrás (la de adelante se va con el corte)
  for (const [i, x] of [[0, 640], [1, 1760], [2, 2390]]) {
    box(`pata${i}.trav`, [x - 32, -rc - 90, zFondo - w - 60], [x + 32, 0, zFondo - w], { cls: "slo-paint", owner: own, r: 0, steps: 1 });
    cap(`pata${i}.corte`, rect(x - 32, zFondo - w - 60, x + 32, zFondo - w), { cls: "slo-cut-p", owner: own });
    box(`pata${i}`, [x - 32, -rc - 90, 12], [x + 32, -rc - 30, zFondo - w - 60], { cls: "slo-paint", owner: own, r: 0, steps: 1 });
    box(`pata${i}.pie`, [x - 70, -rc - 130, 0], [x + 70, -rc + 10, 12], { cls: "slo-paint", owner: own, ground: true, r: 0, steps: 1 });
  }
  ANCH.DESCARGA = [DS[1] + w / 2, 0, 700];
}

/* ====================================================================
   5 · el tornillo, entero: el tubo central y la hélice, con el paso que crece bajo la salida; el sello, el reductor y
   el motor en el extremo de atrás
   ==================================================================== */
// la x de la hélice a un ángulo (una vuelta por cada paso de la lista)
const xHel = (phi) => { const v = phi / TAU, i = Math.max(0, Math.min(limites.length - 2, Math.floor(v))); return limites[i] + (limites[i + 1] - limites[i]) * (v - i); };
const PHF = Math.atan2(V3[2], V3[1]) / D2R;                    // hacia el lector, alrededor del eje del tornillo
function aleta(name, a0, a1) {
  // la sección de la aleta (s a lo largo del eje, r): más gruesa en la raíz
  const pf = [[-3.6, TR.rs - 0.5], [3.6, TR.rs - 0.5], [2.6, TR.r], [-2.6, TR.r]], m = 4;
  const n = Math.max(2, Math.ceil((a1 - a0) / (8 * D2R)));
  const pt = (phi, s, r) => [xHel(phi) + s, r * Math.cos(phi), TR.z + r * Math.sin(phi)];
  const ph = Array.from({ length: n + 1 }, (_, i) => a0 + ((a1 - a0) * i) / n), Pg = ph.map((q) => pf.map(([s, r]) => pt(q, s, r)));
  const caras = [];
  for (let i = 0; i < n; i++) for (let j = 1; j < m; j++) {
    const j2 = (j + 1) % m, q = [Pg[i][j], Pg[i + 1][j], Pg[i + 1][j2], Pg[i][j2]];
    let nn = G.unit3(G.cross3(G.sub3(q[2], q[0]), G.sub3(q[3], q[1])));
    const cen = q.reduce((a, b) => G.add3(a, b), [0, 0, 0]).map((v) => v / 4), pm = (ph[i] + ph[i + 1]) / 2, c0 = pt(pm, 0, (TR.r + TR.rs) / 2);
    if (G.dot3(nn, G.sub3(cen, c0)) < 0) nn = G.mul3(nn, -1);
    caras.push({ i, j, q, n: nn, vis: G.dot3(nn, V3) > 1e-6, d: G.dot3(cen, V3) });
  }
  caras.filter((f) => f.vis).sort((p, q) => p.d - q.d);
  const vis = caras.filter((f) => f.vis).sort((p, q) => p.d - q.d);
  let out = "", key = null, dd = "";
  const flush = () => { if (key !== null) out += key.replace("D", dd); dd = ""; };
  for (const f of vis) { const t = toneOf(f.n); if (t !== key) { flush(); key = t; } dd += pth1(f.q.map(pr)); }
  flush();
  // las aristas: el borde de afuera por las dos caras y la raíz donde se ve
  const curva = (j) => pthO(Pg.map((g) => pr(g[j])));
  const shapes = [];
  const pas = Math.max(1, Math.ceil((a1 - a0) / ((DET ? 5 : 9) * D2R)));
  for (let i = 0; i < pas; i++) {
    const p0 = a0 + ((a1 - a0) * i) / pas, p1 = a0 + ((a1 - a0) * (i + 1)) / pas, pm = (p0 + p1) / 2, h = ((TR.r + TR.rs) / 2) * ((p1 - p0) / 2);
    shapes.push(record(A.prism({ o: [xHel(pm), 0, TR.z], a: [0, -Math.sin(pm), Math.cos(pm)], u: XD, v: [0, Math.cos(pm), Math.sin(pm)] }, pf, -h, h, { name: `${name}.${i}`, owner: "tornillo" })));
  }
  const pm = (a0 + a1) / 2;
  put(name, pt(pm, 0, (TR.r + TR.rs) / 2), `<g class="iso-solid slo-ss" data-seamless="">${out}<path class="iso-line iso-edge" data-tone="mid" d="${curva(2)}${curva(3)}"/></g>`, shapes);
}
{
  const own = "tornillo", FT = FXa(0, TR.z);
  disc("tubo.a", FT, TR.xA, TR.rot[0], TR.rs, { cls: "slo-eje", owner: own });
  disc("tubo.b", FT, TR.rot[1], TR.xB, TR.rs, { cls: "slo-eje", owner: own });
  // los cuatro arcos de cada vuelta: delante del tubo y del polvo; arriba, detrás del polvo y delante del tubo; detrás;
  // y abajo, delante del polvo y detrás del tubo
  const arcos = [[PHF - 90, 90], [90, PHF + 90], [PHF + 90, 270], [270, PHF + 270]];
  const ultima = limites.length - 1;
  for (let i = 0; i < ultima; i++) arcos.forEach(([a, b], j) => {
    // la vuelta 0 arranca en el plano del corte, arriba (90°)
    const base = i * 360, a0 = (base + a + 360) * D2R - TAU, a1 = (base + b + 360) * D2R - TAU;
    let p0 = Math.max(0, a0), p1 = Math.min(TAU * ultima, a1);
    if (p1 - p0 < 0.05) return;
    // la rotura: lo que cae en el hueco no se dibuja
    const parte = (q0, q1, nm) => { if (q1 - q0 > 0.05) aleta(nm, q0, q1); };
    const enX = (x) => { let lo = p0, hi = p1; for (let q = 0; q < 40; q++) { const mm = (lo + hi) / 2; if (xHel(mm) < x) lo = mm; else hi = mm; } return (lo + hi) / 2; };
    const xa = xHel(p0), xb = xHel(p1);
    if (xb <= TR.rot[0] - 4 || xa >= TR.rot[1] + 4) { if (xb < TR.xB - 6) parte(p0, p1, `aleta${i}.${j}`); return; }
    if (xa < TR.rot[0] - 4) parte(p0, enX(TR.rot[0] - 4), `aleta${i}.${j}`);
    if (xb > TR.rot[1] + 4) parte(enX(TR.rot[1] + 4), p1, `aleta${i}.${j}b`);
  });
  // el sello, el reductor de eje hueco y el motor
  const M = SI.mot;
  disc("sello", FT, M.sello[0], M.sello[1], 62, { cls: "slo-cast", owner: "motor" });
  box("reductor", [M.caja[0], -M.rCaja, TR.z - M.rCaja - 20], [M.caja[1], M.rCaja, TR.z + M.rCaja], { cls: "slo-paint", owner: "motor", r: 16, steps: 3 });
  const Fm = { o: [0, 0, TR.z], a: [-1, 0, 0], u: YD, v: ZD }, m0 = -M.motor[1], m1 = -M.motor[0], mv = -M.vent, rm = M.rMot;
  disc("motor.brida", Fm, m0, m0 + 18, rm + 20, { cls: "slo-paint", owner: "motor" });
  const fins = G.ribsOf(Fm, m0 + 50, m1 - 20, rm, 28, P, { fade: [0.05, 0.45], seams: true });
  turned("motor", Fm, [[m0 + 18, 0], [m0 + 18, rm - 10], [m0 + 34, rm], [m1 - 14, rm], [m1, rm - 8], [m1, 0]], { cls: "slo-paint", owner: "motor", steps: 56, extra: k.fadedSvg(fins, { tone: "lo" }) });
  turned("motor.ventilador", Fm, [[m1, 0], [m1, rm - 4], [mv - 12, rm - 10], [mv, rm - 24], [mv, 0]], { cls: "slo-paint", owner: "motor", steps: 56 });
  const bw = 48, sec = [];
  for (let j = 0; j <= 10; j++) { const y = -bw + (2 * bw * j) / 10; sec.push([y, Math.sqrt(rm * rm - y * y) - 2]); }
  sec.push([bw, rm + 52], [-bw, rm + 52]);
  fp("motor.bornes", FXa(0, TR.z), sec.reverse(), M.motor[0] + 150, M.motor[1] - 90, { cls: "slo-paint", owner: "motor" });
  // la base del motorreductor
  box("motor.base", [-450, -90, 14], [-370, 90, TR.z - M.rCaja - 20], { cls: "slo-paint", owner: "motor", r: 4 });
  box("motor.base.pie", [-520, -150, 0], [-300, 150, 14], { cls: "slo-paint", owner: "motor", ground: true, r: 2, steps: 1, extra: Dots([[-495, -120], [-325, -120], [-325, 120], [-495, 120]].map(([x, y]) => at([x, y, 14])), { size: 0.5, tone: "mid" }) });
  // el cojinete del otro extremo
  disc("cojinete", FT, TR.xB + 14, TR.xB + 64, 62, { cls: "slo-cast", owner: "pie" });
  disc("cojinete.eje", FT, TR.xB + 64, TR.xB + 84, 24, { cls: "slo-eje", owner: "pie" });
  ANCH.MOTOR = [-690, rm * Math.cos(-0.35), TR.z + rm * Math.sin(-0.35)];
  ANCH.TORNILLO = [xHel(8.1 * TAU), TR.r * 0.8 * Math.cos(0.1 * TAU), TR.z + TR.r * 0.8 * Math.sin(0.1 * TAU)];
}

/* ====================================================================
   6 · el tubo de llenado: la conexión del camión a la altura de la mano, con su válvula de mariposa; la curva de abajo,
   la subida por fuera con sus abrazaderas, las dos curvas de radio largo de arriba y la entrada por el centro del techo
   ==================================================================== */
{
  const own = "llenado", B = TB, d1 = G.unit3([-B.x, -B.y, 0]), rx = Math.hypot(B.x, B.y);
  const base = [B.x, B.y, 0], z0 = B.zc + B.Rb;
  const abajo = arco3([B.x - B.Rb, B.y, z0], [0, 0, -1], [1, 0, 0], B.Rb, 14);
  const arr1 = arco3(G.add3([B.x, B.y, B.top], G.mul3(d1, B.Rc)), G.mul3(d1, -1), ZD, B.Rc, 18);
  const arr2 = arco3(G.add3([B.x, B.y, B.top], G.mul3(d1, rx - B.Rc)), ZD, d1, B.Rc, 18);
  const xv0 = -2640, xv1 = -2590;                                // la válvula, entre bridas
  const recta = [[xv1 + 16, B.y, B.zc], ...abajo, ...arr1, ...arr2, [0, 0, B.zin]];
  // las bandas de las abrazaderas parten el tubo
  const partes = B.brz.map((z) => largoZ(recta, z));
  const col2 = largoZ(recta, 2420);
  const zr = zTecho(0) + 190, sBrida = recta.reduce((q, p, i) => (i ? q + G.len3(G.sub3(p, recta[i - 1])) : 0), 0) - (zr - B.zin);
  tubo("llenado", recta, B.r, { owner: "llenado.linea", ends: [true, false], touch: ["techo", "entrada", "abrazadera0", "abrazadera1", "abrazadera2", "abrazadera", "brazo", "brazo0", "brazo1", "brazo2"], gaps: [...partes, col2].map((s) => [s - 28, s + 28]).concat([[sBrida, sBrida + zr - zTecho(TE.boq) + 8]]).sort((a, b) => a[0] - b[0]), maxLength: 520 });
  // la válvula de mariposa y la conexión del camión, con sus orejas y su tapa colgada
  const Fh = { o: [0, B.y, B.zc], a: XD, u: YD, v: ZD };
  disc("valvula.brida1", Fh, xv1, xv1 + 16, 140, { owner: own });
  disc("valvula.cuerpo", Fh, xv0, xv1, 118, { cls: "slo-cast", owner: own });
  disc("valvula.brida0", Fh, xv0 - 16, xv0, 140, { owner: own });
  disc("valvula.vastago", FZa((xv0 + xv1) / 2, B.y), B.zc + 114, B.zc + 190, 15, { cls: "slo-cast", owner: own });
  box("valvula.palanca", [(xv0 + xv1) / 2 - 16, B.y - 14, B.zc + 190], [(xv0 + xv1) / 2 + 250, B.y + 14, B.zc + 206], { cls: "slo-cast", owner: own, r: 6 });
  tubo("conexion.tubo", [[xv0 - 16, B.y, B.zc], [B.xEnd + 90, B.y, B.zc]], B.r, { caps: [false, false] });
  turned("conexion", { o: [B.xEnd + 90, B.y, B.zc], a: [-1, 0, 0], u: YD, v: ZD }, [[0, 0], [0, 108], [34, 108], [44, 84], [90, 84], [90, 66], [60, 60], [60, 0]], { cls: "slo-cast", owner: own, steps: 40 });
  for (const s of [1, -1]) box(`conexion.leva${s > 0 ? 1 : 0}`, [B.xEnd - 10, B.y + (s > 0 ? 100 : -122), B.zc - 16], [B.xEnd + 82, B.y + (s > 0 ? 122 : -100), B.zc + 16], { cls: "slo-cast", owner: own, r: 6 });
  // la brida y el cuello de la entrada, en el centro del techo
  const zc = zTecho(TE.boq) - 8;
  disc("entrada.cuello", FZa(0, 0), zc, zr - 40, TE.boq - 1.3, { owner: own });
  disc("entrada.brida0", FZa(0, 0), zr - 40, zr - 17, 150, { owner: own });
  disc("entrada.brida1", FZa(0, 0), zr - 17, zr, 150, { owner: own, extra: Dots(ngon(126, 8, PI / 8).map(([u, v]) => at([u, v, zr])), { size: 0.5, tone: "mid" }) });
  // las abrazaderas, con sus brazos al cilindro, y una a la columna
  const er = G.mul3(d1, -1), et = [-er[1], er[0], 0], Fb = { o: base, a: ZD, u: er, v: et };
  B.brz.forEach((z, i) => {
    disc(`abrazadera${i}`, FZa(B.x, B.y), z - 28, z + 28, B.r + 13, { cls: "slo-paint", owner: own });
    fp(`brazo${i}`, Fb, rect(-(rx - RO - 12), -24, -(B.r + 11), 24), z - 24, z + 24, { cls: "slo-paint", owner: own });
    fp(`brazo${i}.placa`, Fb, rect(-(rx - RO), -70, -(rx - RO - 12), 70), z - 90, z + 90, { cls: "slo-paint", owner: own });
  });
  {
    const cx = SI.col.r * Math.cos(190 * D2R), cy = SI.col.r * Math.sin(190 * D2R), h = SI.col.w / 2, z = 2420;
    disc("abrazadera.col", FZa(B.x, B.y), z - 28, z + 28, B.r + 13, { cls: "slo-paint", owner: own });
    const yA = cy + h - 30; void yA;
    box("brazo.col", [B.x + B.r - 6, Math.max(cy - h + 10, B.y - 74), z - 24], [cx - h, B.y - 28, z + 24], { cls: "slo-paint", owner: own, r: 0, steps: 1 });
  }
  // la conexión a tierra: un cable de cobre, de una oreja de la brida a la varilla del piso
  {
    const xo = xv1 + 8, zo = B.zc - 180, xt = xo + 190;
    box("tierra.oreja", [xo - 7, B.y - 22, zo], [xo + 7, B.y + 22, B.zc - 137], { cls: "slo-cast", owner: own, r: 0, steps: 1 });
    box("tierra.registro", [xt - 110, B.y - 110, 0], [xt + 110, B.y + 110, 14], { cls: "slo-conc", owner: "tierra", ground: true, r: 4 });
    disc("tierra.varilla", FZa(xt, B.y), 14, 90, 13, { cls: "slo-cobre", owner: "tierra", ground: true, n: 12 });
    const cab = [[xo, B.y, zo], [xo, B.y, zo - 6]]; for (let j = 1; j < 24; j++) { const t = j / 24, w = 1 - t; cab.push([w ** 3 * xo + 3 * w * w * t * xo + 3 * w * t * t * xt + t ** 3 * xt, B.y, w ** 3 * zo + 3 * w * w * t * (zo - 420) + 3 * w * t * t * 420 + t ** 3 * 90]); } cab.push([xt, B.y, 96], [xt, B.y, 90]);
    tubo("tierra.cable", cab, 7, { cls: "slo-cobre", maxLength: 900 });
  }
  ANCH.TUBO = [B.x - B.r * 0.8, B.y + 20, 6500];
  ANCH.CONEXION = [B.xEnd + 60, B.y + 50, B.zc + 90];
  ANCH.VALVULA_MAR = [(xv0 + xv1) / 2, B.y + 40, B.zc + 100];
}

/* ====================================================================
   7 · el filtro de venteo, cortado: el cuello que baja al silo, la caja con las mangas colgadas de la placa, una de ellas
   sin la tela de adelante para ver su canastilla, la cámara del aire limpio con los tubos de los pulsos, el cabezal del
   aire comprimido y la salida de aire, vuelta hacia abajo para que no entre la lluvia
   ==================================================================== */
const FF = { o: [FI.x, 0, 0], a: ZD, u: XD, v: YD };
{
  const own = "filtro", r = FI.r, e = r + FI.t, SA = FI.sal, tl = 16;
  const rev = (n, prof, o = {}) => { revBack(n, prof, { owner: own, F: FF, ...o }); };
  const pza = (n, prof, o = {}) => { rev(n, prof, o); capsAt(`${n}.corte`, FI.x, prof, { owner: own }); };
  {
    const zb0 = (x, y) => zTecho(Math.hypot(x, y)) - TE.t, zb1 = (x, y) => zTecho(Math.hypot(x, y)), zz = zTecho(FI.x + e) - TE.t - 2;
    for (const [nm, a0, a1, dentro] of [["int", 180, 330, true], ["ext", 330, 360, false]]) {
      const sh = record(A.ring(FF, zz, FI.fl, r, e, { name: `filtro.cuello.${nm}`, owner: own, cut: [...wedgeCutsF(FF, a0, a1), A.lathe(FV, [[0, 0], [0, 12000], [zTecho(12000) - (dentro ? TE.t : 0), 12000], [zTecho(0) - (dentro ? TE.t : 0), 0]], { name: "cuello.abajo", owner: own })] }));
      const am = ((a0 + a1) / 2) * D2R;
      put(`filtro.cuello.${nm}`, [FI.x + r * Math.cos(am), r * Math.sin(am), FI.fl - 100], `<g class="iso-solid slo-ss" data-seamless="">${caraTubo(FI.x, 0, dentro ? r : e, a0, a1, dentro ? zb0 : zb1, FI.fl, dentro)}</g>`, [sh]);
    }
    for (const [nm, xa, xb] of [["izq", FI.x - e, FI.x - r], ["der", FI.x + r, FI.x + e]]) cap(`filtro.cuello.corte.${nm}`, [[xa, zTecho(Math.abs(xa)) - TE.t], [xb, zTecho(Math.abs(xb)) - TE.t], [xb, FI.fl], [xa, FI.fl]], { owner: own });
  }
  pza("filtro.brida", [[r, FI.fl], [FI.rFl, FI.fl], [FI.rFl, FI.fl + 36], [r, FI.fl + 36]], { extras: (a0, a1) => boltsAt(FI.rFl - 24, FI.fl + 36, 18, 9)(a0, a1) });
  pza("filtro.caja", [[r, FI.fl + 36], [e, FI.fl + 36], [e, FI.zp], [r, FI.zp]]);
  // la placa de las mangas y las bridas de la cámara
  pza("filtro.camara", [[r, FI.zp + 34], [e, FI.zp + 34], [e, FI.zt], [r, FI.zt]]);
  const placa = (n, r1, z0, z1, extra = "") => { revBack(n, [[0, z0], [r1, z0], [r1, z1], [0, z1]], { owner: own, F: FF, skip: [3], sectors: [[180, 360]], extras: () => extra }); cap(`${n}.corte`, rect(FI.x - r1, z0, FI.x + r1, z1), { owner: own }); };
  const ov = (x, y, z, q) => pth1(Array.from({ length: 24 }, (_, i) => at([FI.x + x + q * Math.cos((TAU * i) / 24), y + q * Math.sin((TAU * i) / 24), z])));
  const deAtras = MANGAS.filter(([, y]) => y <= 0);
  placa("filtro.placa", FI.rFl, FI.zp, FI.zp + 34, deAtras.filter(([, y]) => y < 0).map(([x, y]) => `<path class="slo-bore" d="${ov(x, y, FI.zp + 34, 52)}"/>` + Ln(ov(x, y, FI.zp + 34, 68), { tone: "lo" })).join(""));
  placa("filtro.tapa", FI.rFl, FI.zt, FI.zt + 30);
  for (const s of [-1, 1]) tubo(`filtro.asa${s > 0 ? 1 : 0}`, asa(FI.x + s * 300, -300, FI.zt + 30), 9);
  // las mangas: enteras, con las marcas de los alambres; la segunda de adelante, sin la tela de adelante
  const zm0 = FI.zm, zm1 = FI.zp, rm = FI.rm, ABIERTA = 1;
  deAtras.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  let nf = 0;
  for (const [x, y] of deAtras) {
    const F = FZa(FI.x + x, y), nm = `manga.${x}.${-y}`, frente = y === 0;
    const vert = (q, a, z0, z1) => pthO([at([FI.x + x + q * Math.cos(a), y + q * Math.sin(a), z0]), at([FI.x + x + q * Math.cos(a), y + q * Math.sin(a), z1])]);
    const aro = (q, z, a0 = PHV - 90, a1 = PHV + 90) => { const p = []; for (let i = 0; i <= 12; i++) { const a = (a0 + ((a1 - a0) * i) / 12) * D2R; p.push(at([FI.x + x + q * Math.cos(a), y + q * Math.sin(a), z])); } return pthO(p); };
    if (frente && nf++ === ABIERTA) {
      // la canastilla: la tela de atrás, los alambres y los aros
      const Fm = FZa(FI.x + x, y);
      const tela = sweepSvg({ F: Fm, profile: [[zm0 + 30, rm - 3], [zm0 + 30, rm], [zm1, rm], [zm1, rm - 3]], a0: PI, a1: TAU, capA: "none", capB: "none", cls: "slo-tela", steps: 14 });
      const al = [], q = rm - 9;
      for (let i = 0; i < 10; i++) al.push(vert(q, (i / 10) * TAU + 0.2, zm0 + 16, zm1));
      const aros = []; for (let z = zm0 + 16; z < zm1; z += 262) aros.push(pth1(Array.from({ length: 20 }, (_, i) => at([FI.x + x + q * Math.cos((TAU * i) / 20), y + q * Math.sin((TAU * i) / 20), z]))));
      put(nm, [FI.x + x, y, (zm0 + zm1) / 2], tela + `<path class="slo-alambre" d="${al.join("")}${aros.join("")}"/>`, [record(A.disc(F, zm0, zm1, rm, { name: nm, owner: own }))]);
      ANCH.CANASTILLA = [FI.x + x + 20, y + 60, zm0 + 700];
      continue;
    }
    const al = []; for (const da of [-52, -18, 18, 52]) al.push(vert(rm, (PHV + da) * D2R, zm0 + 22, zm1));
    disc(nm, F, zm0, zm1, rm, { cls: "slo-tela", owner: own, n: 26, extra: Ln(al.join(""), { tone: "faint" }) + Ln(aro(rm, zm0 + 20) + aro(rm, zm1 - 26), { tone: "lo" }) });
  }
  // los cuellos con su venturi, sobre la placa, en la fila de adelante
  for (const [x, y] of deAtras) if (y === 0) turned(`venturi.${x}`, FZa(FI.x + x, y), [[FI.zp + 34, 0], [FI.zp + 34, 62], [FI.zp + 46, 62], [FI.zp + 72, 36], [FI.zp + 100, 36], [FI.zp + 100, 0]], { owner: own, steps: 28, extra: `<path class="slo-bore" d="${ov(x, y, FI.zp + 100, 26)}"/>` });
  // los tubos de los pulsos: del cabezal, por la pared de la cámara, encima de cada fila de mangas
  const zb = FI.zp + 230, xh = FI.x - e - 190;
  for (const y of [-400, -200, 0]) {
    const w = Math.sqrt(r * r - y * y), xe = FI.x + (y === -400 ? 260 : y ? 400 : 450), xb = xh + 82;
    disc(`pulso${-y}.salida`, FXa(y, zb), xh + 55, xb, 27, { cls: "slo-cast", owner: own });
    tubo(`pulso${-y}`, [[xb, y, zb], [xe, y, zb]], 17, { gaps: [[FI.x - Math.sqrt(e * e - y * y) - xb, FI.x - w - xb]], touch: ["filtro.camara"], maxLength: 2000 });
    disc(`pulso${-y}.tapon`, FXa(y, zb), xe, xe + 14, 20, { owner: own });
    // la válvula de diafragma, sobre el cabezal
    disc(`pulso${-y}.valvula`, FZa(xh, y), zb + 60, zb + 120, 42, { cls: "slo-cast", owner: own });
  }
  // el cabezal del aire comprimido: un tubo a lo largo de y, cortado por el plano
  disc("cabezal", FYa(xh, zb), -520, 0, 62, { cls: "slo-paint", owner: own, cap: "auto" });
  put("cabezal.corte", [xh, 1, zb], `<path class="slo-bore" d="${pth1(ngon(50, 24).map(([u, v]) => at([xh + u, 0.4, zb + v])))}"/>`, [A.disc(FYa(xh, zb), 0, 0.6, 50)]);
  ANCH.CABEZAL = [xh, -250, zb + 58];
  // la salida del aire limpio: un tubo de la pared de la cámara, un codo hacia abajo y su malla, cortados
  const rs = SA.r, es = rs + 12, x0 = FI.x + r + 10, x1 = FI.x + SA.x + e - 40, Fs = { o: [0, 0, SA.z], a: XD, u: YD, v: ZD };
  revX("salida.tubo", Fs, [[x0, rs], [x1, rs], [x1, es], [x0, es]], { owner: own, ref: [(x0 + x1) / 2, -rs * 0.7, SA.z] });
  cap("salida.tubo.arriba", rect(x0 + FI.t, SA.z + rs, x1, SA.z + es), { owner: own });
  cap("salida.tubo.abajo", rect(x0 + FI.t, SA.z - es, x1, SA.z - rs), { owner: own });
  const Fe = { o: [x1, 0, SA.z - SA.Rc], a: YD, u: XD, v: ZD }, half = [], NS = 18;
  for (let i = 0; i <= NS; i++) { const ps = (PI * i) / NS; half.push([-es * Math.sin(ps), SA.Rc + es * Math.cos(ps)]); }
  for (let i = NS; i >= 0; i--) { const ps = (PI * i) / NS; half.push([-rs * Math.sin(ps), SA.Rc + rs * Math.cos(ps)]); }
  const lim = half.map(([s, q]) => [Math.abs(s) < 1e-9 ? 0 : s, q]), sk = []; lim.forEach((p, i) => { const q = lim[(i + 1) % lim.length]; if (p[0] === 0 && q[0] === 0) sk.push(i); });
  for (const [b0, b1] of [[0, 45], [45, 90]]) {
    const svg = sweepSvg({ F: Fe, profile: lim, a0: b0 * D2R, a1: b1 * D2R, capA: "none", capB: "none", skip: sk, smooth: lim.map((_, i) => i).filter((i) => !sk.includes(i) && !sk.includes((i - 1 + lim.length) % lim.length)), steps: 8, shadePhi: ((b0 + b1) / 2) * D2R });
    const sh = record(A.lathe(Fe, lim, { name: `salida.codo.${b0}`, owner: own, cut: wedgeCutsF(Fe, b0, b1) }));
    const am = ((b0 + b1) / 2) * D2R;
    put(`salida.codo.${b0}`, [x1 + SA.Rc * Math.cos(am), -rs * 0.7, SA.z - SA.Rc + SA.Rc * Math.sin(am)], svg, [sh]);
  }
  const anc = (a, b) => [...arcPts(x1, SA.z - SA.Rc, b, 0, 90, 16), ...arcPts(x1, SA.z - SA.Rc, a, 90, 0, 16)];
  cap("salida.codo.afuera", anc(SA.Rc + rs, SA.Rc + es), { owner: own });
  cap("salida.codo.adentro", anc(SA.Rc - es, SA.Rc - rs), { owner: own });
  ANCH.MANGAS = [FI.x + 400 + 40, 60, zm0 + 1300];
  ANCH.FILTRO = [FI.x + e * Math.cos(345 * D2R), e * Math.sin(345 * D2R), 10700];
  ANCH.SALIDA_AIRE = [x1 + (SA.Rc + rs * 0.2) * Math.cos(0.7), -rs * 0.98, SA.z - SA.Rc + (SA.Rc + rs * 0.2) * Math.sin(0.7)];
  FI.xs = x1 + SA.Rc; FI.zs = SA.z - SA.Rc;
}
function boltsAt(rb, z, step, phase) { return (a0, a1) => { const pts = []; for (let a = 180 + phase; a < 360; a += step) if (a >= a0 && a < a1) pts.push(at([FI.x + rb * Math.cos(a * D2R), rb * Math.sin(a * D2R), z])); return pts.length ? Dots(pts, { size: 0.5, tone: "mid" }) : ""; }; }

/* ====================================================================
   8 · lo demás del techo: la válvula de presión y vacío, el radar de nivel con su antena adentro, la boca de
   inspección y la baranda; y el interruptor de muy alto nivel, en la pared
   ==================================================================== */
{
  const own = "techo.equipos";
  const boq = (n, x, y, r, h) => { const zz = zTecho(Math.hypot(x, y)); montante(`${n}.boquilla`, x, y, r, zz + h, { owner: own }); disc(`${n}.brida`, FZa(x, y), zz + h, zz + h + 36, r + 44, { owner: own, extra: "" }); return zz + h + 36; };
  // la válvula de presión y vacío
  {
    const { x, y } = SI.pv, z = boq("pv", x, y, 70, 120);
    const F = FZa(x, y);
    turned("pv.cuerpo", F, [[z, 0], [z, 84], [z + 16, 84], [z + 34, 72], [z + 120, 72], [z + 140, 106], [z + 196, 106], [z + 196, 0]], { cls: "slo-cast", owner: own, steps: 40 });
    turned("pv.sombrero", F, [[z + 196, 0], [z + 196, 150], [z + 214, 150], [z + 268, 60], [z + 280, 0]], { cls: "slo-paint", owner: own, steps: 40 });
    ANCH.PV = [x - 30, y + 60, z + 250];
  }
  // el radar: la boquilla, la antena de bocina adentro y la cabeza con su pantalla
  {
    const { x, y } = SI.radar, z = boq("radar", x, y, 50, 110), F = FZa(x, y), zz = zTecho(Math.hypot(x, y));
    turned("radar.antena", F, [[zz - 220, 0], [zz - 220, 52], [zz - 70, 20], [zz - TE.t - 4, 20], [zz - TE.t - 4, 0]], { cls: "slo-cast", owner: own, steps: 32 });
    disc("radar.cuello", F, z, z + 60, 34, { cls: "slo-cast", owner: own });
    disc("radar.cabeza", F, z + 60, z + 190, 72, { cls: "slo-paint", owner: own });
    disc("radar.tapa", F, z + 190, z + 214, 78, { cls: "slo-paint", owner: own });
    ANCH.RADAR = [x + 10, y + 60, z + 150]; ANCH.ANTENA = [x - 20, y + 20, zz - 190];
  }
  // la boca de inspección: el brocal y la tapa con su bisagra y sus mariposas
  {
    const { x, y, r } = SI.boca, zz = zTecho(Math.hypot(x, y)), zt = zz + 170, F = FZa(x, y);
    montante("boca.brocal", x, y, r, zt, { owner: own });
    disc("boca.tapa", F, zt, zt + 26, r + 32, { owner: own, extra: Ln(pth1(ngon(r - 30, 40).map(([u, v]) => at([x + u, y + v, zt + 26]))), { tone: "faint" }) });
    tubo("boca.asa", asa(x, y, zt + 26), 9);
    ANCH.BOCA = [x, y + 100, zt + 26];
  }
  // la baranda: postes en el ángulo de remate, el pasamanos y el travesaño de en medio
  {
    const B = SI.baranda, pol = (a, z) => [B.r * Math.cos(a * D2R), B.r * Math.sin(a * D2R), z];
    const angs = [184, 208, 231, 256, 280, 304, 328, 352], dl = Math.asin(17 / B.r) / D2R, ult = angs.length - 1;
    angs.forEach((a, i) => { const c = Math.cos(a * D2R), sn = Math.sin(a * D2R); fp(`baranda.poste${a}`, { o: pol(a, 0), a: ZD, u: [c, sn, 0], v: [-sn, c, 0] }, rect(-17, -17, 17, 17), zTecho(B.r), i === 0 || i === ult ? B.z + 18 : B.z - 18, { cls: "slo-paint", owner: "baranda" }); });
    const arco = (z, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => pol(a0 + ((a1 - a0) * i) / n, z));
    const postes = angs.map((a) => `baranda.poste${a}`);
    tubo("baranda.arriba", arco(B.z, angs[0] + dl, angs[ult] - dl, 56), 17, { cls: "slo-paint", maxLength: 640, touch: postes });
    for (let i = 0; i < ult; i++) tubo(`baranda.medio${i}`, arco(B.zm, angs[i] + dl, angs[i + 1] - dl, 8), 12, { cls: "slo-paint", maxLength: 2000 });
  }
  // el interruptor de muy alto nivel, de paleta: la boquilla, la cabeza y, adentro, el eje con su paleta
  {
    const LV = SI.lshh, ph = LV.th * D2R, er = [Math.cos(ph), Math.sin(ph), 0], Fl = { o: [0, 0, LV.z], a: er, u: ZD, v: G.cross3(er, ZD) };
    disc("lshh.boquilla", Fl, RO, RO + 90, 44, { owner: "silo" });
    disc("lshh.brida", Fl, RO + 90, RO + 112, 78, { owner: "silo" });
    disc("lshh.cabeza", Fl, RO + 112, RO + 260, 70, { cls: "slo-paint", owner: "silo" });
    disc("lshh.eje", Fl, R - 330, R, 13, { cls: "slo-cast", owner: "silo", n: 10 });
    const pc = G.add3(G.mul3(er, R - 330), [0, 0, LV.z]);
    fp("lshh.paleta", { o: pc, a: G.unit3(G.cross3(er, ZD)), u: er, v: ZD }, rect(-60, -100, 60, 100), -5, 5, { cls: "slo-cast", owner: "silo" });
    ANCH.LSHH = G.add3(G.mul3(er, RO + 200), [0, 0, LV.z + 40]);
  }
}

/* ====================================================================
   9 · la aireación del cono: dos boquillas en la pared, cada una con su manguera y su válvula solenoide en un múltiple
   sobre la columna, y la línea de aire que lo alimenta
   ==================================================================== */
{
  const own = "aire", AI = SI.aire, ph = AI.th * D2R, er = [Math.cos(ph), Math.sin(ph), 0], sA = Math.sin(SI.ang * D2R), cA = Math.cos(SI.ang * D2R);
  const n = G.unit3([er[0] * cA, er[1] * cA, -sA]), m = G.unit3([er[0] * sA, er[1] * sA, cA]);   // la normal de la pared y su generatriz
  const enPared = (z) => G.add3(G.mul3(er, rIn(z) + TCH), [0, 0, z]);
  const off = 190, cc = SI.col.angs[1] * D2R, xc = SI.col.r * Math.cos(cc), yc = SI.col.r * Math.sin(cc), xcara = xc + SI.col.w / 2, cx = xc + 330, cy = yc + 20;
  // el múltiple de las dos válvulas solenoides, sobre la columna: una manguera por boquilla, que recibe el aire en pulsos
  const M0 = [xcara, yc - 60, 2860], M1 = [cx + 46, yc + 60, 2980], xm = [xc + 165, xc + 268];
  box("aire.multiple", M0, M1, { cls: "slo-paint", owner: own, r: 0, steps: 1 });
  AI.zs.forEach((z, i) => {
    const F = { o: enPared(z), a: n, u: m, v: G.cross3(n, m) }, o = enPared(z), Q = G.add3(o, G.mul3(n, off)), xv = xm[1 - i];
    disc(`boquilla${i}.placa`, F, 0, 16, 78, { cls: "slo-ss", owner: "silo", extra: Dots(ngon(60, 6).map(([u, v]) => at(G.add3(G.add3(F.o, G.mul3(n, 16)), G.add3(G.mul3(F.u, u), G.mul3(F.v, v))))), { size: 0.45, tone: "mid" }) });
    disc(`boquilla${i}`, F, 16, 130, 42, { cls: "slo-cast", owner: own });
    disc(`boquilla${i}.espiga`, F, 130, off, 24, { cls: "slo-cast", owner: own, n: 14 });
    // la válvula y la salida de la manguera
    disc(`aire.solenoide${i}`, FZa(xv, yc + 10), M1[2], M1[2] + 90, 34, { cls: "slo-cast", owner: own, n: 16 });
    disc(`aire.salida${i}`, FZa(xv, yc + 32), M0[2] - 30, M0[2], 24, { cls: "slo-cast", owner: own, n: 14 });
    // de la espiga, a lo largo de la boquilla, baja y sube hasta la salida
    const S0 = [xv, yc + 32, M0[2] - 30], ba = i ? 430 : 520, bb = i ? 1000 : 1400, q1 = G.add3(Q, G.mul3(n, ba)), q2 = [S0[0], S0[1], S0[2] - bb];
    const bez = Array.from({ length: 41 }, (_, j) => { const t = j / 40, w = 1 - t; return [0, 1, 2].map((c) => w ** 3 * Q[c] + 3 * w * w * t * q1[c] + 3 * w * t * t * q2[c] + t ** 3 * S0[c]); });
    tubo(`aire.manguera${i}`, [Q, G.add3(Q, G.mul3(n, 12)), ...bez.slice(1, -1), [S0[0], S0[1], S0[2] - 8], S0], 17, { cls: "slo-goma3", maxLength: 520, touch: [`boquilla${i}`, `aire.salida${i}`] });
  });
  // la línea que lo alimenta, por la columna, con su válvula de bola
  const zv = 1450, zg = [2250, 700], L = [[cx, cy, M0[2]], [cx, cy, 40]], sg = zg.map((z) => M0[2] - z), sv = M0[2] - zv;
  tubo("aire.linea", L, 14, { cls: "slo-paint", maxLength: 900, gaps: [[sg[0] - 14, sg[0] + 14], [sv - 55, sv + 55], [sg[1] - 14, sg[1] + 14]], touch: ["aire.valvula", ...zg.map((z) => `aire.grapa${z}`)] });
  disc("aire.valvula", FZa(cx, cy), zv - 55, zv + 55, 32, { cls: "slo-cast", owner: own, n: 14 });
  box("aire.valvula.manija", [cx + 30, cy - 9, zv - 7], [cx + 150, cy + 9, zv + 7], { cls: "slo-cast", owner: own, r: 0, steps: 1 });
  disc("aire.piso", FZa(cx, cy), 0, 40, 34, { cls: "slo-cast", owner: own, ground: true });
  for (const z of zg) { box(`aire.grapa.brazo${z}`, [xcara, cy - 12, z - 12], [cx - 22, cy + 12, z + 12], { cls: "slo-paint", owner: own, r: 0, steps: 1 }); disc(`aire.grapa${z}`, FZa(cx, cy), z - 14, z + 14, 23, { cls: "slo-paint", owner: own, n: 14 }); }
  ANCH.BOQUILLA = G.add3(enPared(AI.zs[1]), G.mul3(n, 80));
  ANCH.BOQUILLA2 = G.add3(enPared(AI.zs[0]), G.mul3(n, 80));
}

/* ====================================================================
   10 · la persona de referencia: 1,75 m, de pie en el piso junto a la conexión del camión (no va en el detalle)
   ==================================================================== */
if (!DET) {
  const per = personaDePie({ P, pie: [PS.x, PS.y, PS.piso], rumbo: PS.rumbo, mm: 1, adelante: "der" });
  per.shapes.forEach(record);
  put("persona", per.ref, per.svg, per.shapes);
  ANCH.PERSONA = per.anclas.HOMBRO; ANCH.CABEZA = per.anclas.CABEZA; ANCH.PIERNA = [PS.x + 20, PS.y + 60, 330];
}

/* ====================================================================
   11 · las flechas y las partículas (mucho más grandes que las reales): el polvo entra con el aire por la conexión, sube
   por el tubo y cae del centro del techo; el aire (azul) se separa, sube al filtro, pasa las mangas y sale limpio; el
   lecho baja parejo y converge en el cono; el tornillo se lleva el polvo
   ==================================================================== */
{
  const DUST = { cls: "slo-flujo-s", hcls: "slo-flecha-s" }, GAS = {};
  const yF = 14;
  if (!DET) {
    line("flujo.camion", [[TB.xEnd - 400, TB.y, TB.zc], [TB.xEnd - 60, TB.y, TB.zc]], DUST);
    line("flujo.sube", [[TB.x - TB.r - 95, TB.y, 4500], [TB.x - TB.r - 95, TB.y, 5950]], DUST);
    line("flujo.cae", [[0, yF, 9060], [0, yF, 7100]], DUST);
    // el lecho: tres flechas iguales en el cilindro; en el cono, tres que se juntan y se alargan
    for (const x of [-1050, 0, 1050]) line(`flujo.lecho${x}`, [[x, yF, 5560], [x, yF, 5130]], DUST);
    for (const s of [-1, 0, 1]) { const zA = 3650, zB = s ? 3080 : 2880, f = 0.66; line(`flujo.cono${s}`, [[s * f * rIn(zA), yF, zA], [s * f * rIn(zB), yF, zB]], DUST); }
    // el aire
    const c = FI.x;
    line("aire.sube1", spline([[260, yF, 7550], [620, yF, 7800], [c - 60, yF, 8450], [c - 100, yF, 9180], [c - 100, yF, 9600]]), GAS);
    line("aire.sube2", spline([[330, yF, 6950], [860, yF, 7200], [c + 260, yF, 8000], [c + 130, yF, 9000], [c + 100, yF, 9600]]), GAS);
    const [cx0] = ANCH.CANASTILLA; line("aire.manga", [[cx0 - 20, 90, FI.zm + 330], [cx0 - 20, 90, FI.zm + 1350]], { ...GAS, head: 9, w: 4 });
    line("aire.sale", spline([[c + 60, 60, FI.zp + 330], [c + 330, 60, FI.sal.z + 20], [FI.x + FI.sal.x + FI.r - 40, 60, FI.sal.z], [FI.xs - 60, 60, FI.sal.z - 70], [FI.xs, 60, FI.zs - 40], [FI.xs, 60, FI.zs - 380]]), GAS);
    line("flujo.descarga", [[(TR.desc[0] + TR.desc[1]) / 2, yF, 600], [(TR.desc[0] + TR.desc[1]) / 2, yF, 150]], DUST);
    // el chorro que cae y el polvo fino que el aire lleva a las mangas
    const jet = []; for (let j = 0; j < 110; j++) { const s = rnd(), z = 9180 - s * 2750, w = 40 + s * 330, u = (rnd() + rnd() - 1); jet.push([u * w, 6 - 8 * rnd(), z, 9 + rnd() * 8]); }
    particles("polvo.chorro", jet.filter((p) => Math.abs(p[0]) > 26), "slo-grueso");
    const fino = []; for (let j = 0; j < 60; j++) { const z = 7100 + rnd() * 2000; fino.push([c - 420 + rnd() * 900, -20 - rnd() * 300, z, 7 + rnd() * 4]); }
    particles("polvo.fino", fino, "slo-fino");
    // el polvo que se queda en la tela, por fuera
    MANGAS.filter(([, y]) => y === 0).forEach(([x], i) => { if (i === 1) return; const pp = []; for (let j = 0; j < 26; j++) { const a = (PHV - 62 + 124 * rnd()) * D2R, z = FI.zm + 40 + 1500 * rnd() ** 1.7; pp.push([c + x + (FI.rm + 8) * Math.cos(a), (FI.rm + 8) * Math.sin(a), z, 5 + rnd() * 3]); } particles(`polvo.manga${i}`, pp, "slo-fino"); });
    ANCH.ENTRA = [TB.xEnd - 300, TB.y, TB.zc]; ANCH.AIRE = [FI.xs, 60, FI.zs - 300]; ANCH.TOLVA_BASCULA = [(TR.desc[0] + TR.desc[1]) / 2, yF, 260];
    ANCH.CAE = [60, yF, 8000];
  } else {
    // en el círculo: el polvo baja por toda la salida, a cada vuelta del tornillo
    for (const x of [-112, -40, 36, 112]) line(`flujo.salida${x}`, [[x, yF, 1420], [x, yF, 1128]], { ...DUST, head: 9, w: 4.2 });
    line("flujo.tornillo", [[255, 128, TR.z + 62], [425, 128, TR.z + 62]], { ...DUST, head: 9, w: 4.2 });
  }
}

/* ====================================================================
   12 · la rotura del tornillo: líneas a trazos en los dos cortes
   ==================================================================== */
{
  const z0 = zFondo - TR.pared - 40, z1 = TR.tapa + TR.tt + 40;
  for (const [i, x] of [[0, TR.rot[0]], [1, TR.rot[1]]]) {
    const n = 8, p = Array.from({ length: n + 1 }, (_, j) => at([x + (i ? -1 : 1) * 10 + (j % 2 ? 12 : -12), 130, z0 + ((z1 - z0) * j) / n]));
    put(`rotura${i}`, [x, 130, TR.z], `<path class="slo-ruptura" d="${pthO(p)}"/>`, [A.tube([[x + (i ? -10 : 10), 130, z0], [x + (i ? -10 : 10), 130, z1]], 14)]);
  }
}

/* ---------- --check: ninguna cara del corte se monta sobre otra ---------- */
if (CHECK) {
  const items = capPolys.filter((q) => q.kind !== "polvo");
  const bb = items.map(({ poly }) => [Math.min(...poly.map((q) => q[0])), Math.max(...poly.map((q) => q[0])), Math.min(...poly.map((q) => q[1])), Math.max(...poly.map((q) => q[1]))]);
  const hits = new Map();
  for (let x = -1800.137; x <= 2900; x += 2.7) for (let z = 0.213; z <= 12400; z += 2.7) {
    const inside = [];
    items.forEach((it, i) => { const b = bb[i]; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) return; if (inPoly(it.poly, x, z)) inside.push(it.name); });
    if (inside.length > 1) { const key = inside.sort().join(" × "); hits.set(key, (hits.get(key) || 0) + 1); }
  }
  console.log(hits.size ? [...hits].map(([k2, n]) => `${n}\t${k2}`).join("\n") : "sin cruces");
  process.exit(0);
}

/* ---------- el detalle: solo lo que cae en el círculo, con sus anclas ---------- */
if (DET) {
  for (const key of Object.keys(ANCH)) delete ANCH[key];
  ANCH.D_SALIDA = [RB, 0, ZO + 40];
    ANCH.D_HOJA = [-262, 0, CO_.z1 - CO_.pl / 2];
  ANCH.D_PASO1 = [(limites[0] + limites[1]) / 2, 60, TR.z + 90];
  ANCH.D_TORNILLO = [xHel(6.12 * TAU), TR.r * 0.75 * Math.cos(0.12 * TAU), TR.z + TR.r * 0.75 * Math.sin(0.12 * TAU)];
  ANCH.D_PASO2 = [(limites[6] + limites[7]) / 2, 0, TR.z];
  ANCH.D_EJE = [-200, 30, TR.z];
  ANCH.D_POLVO = [0, 0, 1500];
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

/* ---------- orden y salida ---------- */
if (process.env.SLO_ITEM) {
  for (const nm of process.env.SLO_ITEM.split(",")) {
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
const SOL = ["#D9CFB8", "#E3DBC8", ["#A89464", "#B8A67A", "#C6B68F", "#CFC2A3"]];
const CAU = ["#5D666E", "#6B747C", ["#3E464D", "#475057", "#505960", "#576067"]];
const TELA = CONC;
const CSS = `.slo-cut{${flat("#C9CED3")}}.slo-cut-p{${flat("#C7CDD1")}}.slo-goma{${flat("#5D666E")}}
.slo-ss,.slo-eje{${shades(...ACERO)}}.slo-cast{${shades(...FUND)}}.slo-paint{${shades(...PINT)}}.slo-conc{${shades(...CONC)}}.slo-polvo{${shades(...SOL)}}.slo-goma3{${shades(...CAU)}}.slo-tela{${shades(...TELA)}}.slo-cobre{${shades("#E6CDB4", "#EFDDCB", ["#B98A62", "#C99F7A", "#D8B796", "#E0C3A6"])}}.slo-celda{${shades("#F3E9A6", "#F8F1C4", ["#DCCF7E", "#E4D88D", "#EBE09A", "#EFE5A1"])}}
.slo-bore{fill:#525C64;stroke:none}.slo-alambre{fill:none;stroke:#525C64;stroke-width:.6px}
.slo-polvo-c{fill:#D9CFB8;stroke:none}.slo-polvo-b{fill:#C6B68F;stroke:none}.slo-grano{fill:#7A5634;stroke:none}.slo-polvo-line{fill:none;stroke:#7A5634;stroke-width:.5px}
.slo-grueso{fill:#7A5634;stroke:none}.slo-fino{fill:#A89464;stroke:none}
.slo-flujo{fill:none;stroke:#2E5E9E;stroke-width:1.5px;stroke-linecap:round;stroke-linejoin:round}.slo-flecha{fill:#2E5E9E;stroke:none}
.slo-flujo-s{fill:none;stroke:#7A5634;stroke-width:1.5px;stroke-linecap:round;stroke-linejoin:round}.slo-flecha-s{fill:#7A5634;stroke:none}
.slo-ruptura{fill:none;stroke:#19222F;stroke-width:1px;stroke-linejoin:round}
.slo-det-fondo{fill:#FFFFFF;stroke:none}.slo-det-marco{fill:none;stroke:#525C64;stroke-width:1px}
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
  ? k.figureSvg({ width: W_, height: H_, label: "El pie de la tolva, ampliado", body: [`<style>${CSS}</style><defs><clipPath id="sloDet"><circle cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/></clipPath></defs><g class="slo-items" clip-path="url(#sloDet)"><circle class="slo-det-fondo" cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/>${groups.join("")}</g><circle class="slo-det-marco" cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/>`] })
  : k.figureSvg({ width: W_, height: H_, label: "Silo de polvo en corte", body: [`<style>${CSS}</style><g class="slo-items">${groups.join("")}</g>`] });
const OUTD = join(HERE, "out");
mkdirSync(OUTD, { recursive: true });
const svgOut = compact(svg);
const base = DET ? "detalle" : "fig";
writeFileSync(join(OUTD, `${base}.svg`), svgOut);
writeFileSync(join(OUTD, "fig.css"), k.ISO_CSS);
writeFileSync(join(OUTD, DET ? "preview-detalle.html" : "preview.html"), k.pageHtml({ title: "Silo", theme: "light", width: DET ? 420 : 900, body: `<div class="iso-stage">${svgOut}</div>`, script: "" }));
console.log("items", R_.items.length, "scale", KS.toFixed(4), "svg", Math.round(svgOut.length / 1024), "KB");
writeFileSync(join(OUTD, `${base}_data.json`), JSON.stringify({ P, W: W_, H: H_, ANCLAS: ANCH, CDET, MDET, RDET }));
if (!FAST) A.auditOrExit(R_, PA, { crowd: [] });
