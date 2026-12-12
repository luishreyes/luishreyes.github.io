/* ====================================================================
   Un tramo de columna empacada en isométrico (skill anatomy), para el capítulo 37 del libro.
   Concepto: un tramo de la carcasa de 0,5 m cortado por el plano vertical que pasa por el eje (sin la mitad que mira al
   lector). De arriba abajo: el tubo de entrada del líquido, que cruza la pared y baja sobre el distribuidor de bandeja de
   orificios con cuatro chimeneas rectangulares para el vapor (el líquido con su cabeza y los chorros que caen de los
   puntos de goteo); el limitador de lecho, fijo a la pared; el lecho de arriba de empaque estructurado en elementos de
   lámina corrugada, cada uno girado 90° respecto del de abajo, con su anillo limpiador de pared, interrumpido por una
   rotura; la rejilla soporte del lecho sobre su anillo; el redistribuidor de chimeneas con sombreros; el limitador y el
   comienzo del lecho de abajo. Afuera, la boca de inspección bajo el redistribuidor y la plataforma con la persona de
   referencia (../persona.mjs, personaDePie).
   --detalle: los puntos de goteo del distribuidor y sus chorros sobre la cara de arriba del lecho, ampliados.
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
const { personaDePie, CSS_PERSONA } = await import(join(HERE, "../persona.mjs"));
const FAST = process.argv.includes("--fast");
const DET = process.argv.includes("--detalle");
const STEP = Number(process.env.CE_STEP || (DET ? 2 : 0.75));
const PI = Math.PI, TAU = 2 * Math.PI, D2R = PI / 180;
const XD = [1, 0, 0], YD = [0, 1, 0], ZD = [0, 0, 1];
const ANCH = {};
const CO = TS.col, EL = TS.elem, LP = TS.limpiador, LM = TS.limitador, BA = TS.bandeja, SO = TS.soporte, EN = TS.entrada,
  BO = TS.boca, PF = TS.plataforma;
const R = CO.R, Ro = CO.R + CO.t, ZB = CO.z0, ZT = CO.z1, [ZR0, ZR1] = CO.rotura;
const radial = (phi) => [Math.cos(phi * D2R), Math.sin(phi * D2R), 0];
const tang = (phi) => [-Math.sin(phi * D2R), Math.cos(phi * D2R), 0];

/* ---------- la cámara ---------- */
const DT = TS.detalle;
const W_ = DET ? 2 * DT.RDET + 20 : 1000, H_ = DET ? 2 * DT.RDET + 20 : 1500;
const EXT = [];
for (const z of [ZB, ZT]) for (let a = 180; a <= 360; a += 10) EXT.push([Ro * Math.cos(a * D2R), Ro * Math.sin(a * D2R), z]);
for (const x of [PF.x1, R]) for (const y of [PF.y0, PF.y1]) EXT.push([x, y, PF.z - 120], [x, y, PF.z + PF.baranda + 40]);
EXT.push([TS.persona.x, TS.persona.y, PF.z + 1800]);
const PMAIN = k.fitProjection(EXT, W_ === 1000 ? 1000 : 1000, 1500, { pad: 16, azimuth: TS.AZ, elevation: TS.EL });
// el detalle: el centro y el aumento que lleva DT.r milímetros al radio del círculo
const CDET = [DT.x, DT.y, DT.z], RDET = DT.RDET, MDET = RDET / (DT.r * PMAIN.scale);
const P = DET ? (() => { const Q = { origin: [0, 0], scale: PMAIN.scale * MDET, azimuth: DT.AZ, elevation: DT.EL }; const c = k.iso(CDET, Q); Q.origin = [W_ / 2 - c[0], H_ / 2 - c[1]]; return Q; })() : PMAIN;
const C = X.xCam(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const V3 = G.viewOf(P), L3 = G.lightOf(P);
const KS = G.scaleOf(P);
const pr = (p) => C.pr(p[0], p[1], p[2]);
const r10 = (v) => { const t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ""); return t === "-0" ? "0" : t; };
const pth1 = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "Z";
const pthO = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("");
const seg = (a, b) => { const p = pr(a), q = pr(b); return `M${r10(p[0])} ${r10(p[1])}L${r10(q[0])} ${r10(q[1])}`; };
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
const faceSvg = (d, cls, tone = "mid", n = null) => `<g class="iso-solid ${cls}"><path class="iso-fill" d="${d}"/>${n ? keyOfN(n).replace("D", d) : `<path class="iso-shade" data-shade="0" d="${d}"/>`}<path class="iso-line iso-edge" data-tone="${tone}" d="${d}"/></g>`;

/* ---------- piezas sencillas ---------- */
function box(name, [x0, y0, z0], [x1, y1, z1], { cls = "cem-ss", owner = name, ref, rec = true, ground = false, extra = "" } = {}) {
  const plan = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: 0 };
  const sh = A.box([x0, y0, z0], [x1, y1, z1], { name, owner, ...(ground ? { ground } : {}) });
  if (rec) record(sh);
  put(name, ref || [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], wrap(S(k.slabOf(plan, z0, z1 - z0, P, 1, 0), { tone: "mid" }) + extra, cls), [sh]);
  return sh;
}
function fp(name, F, poly, s0, s1, { cls = "cem-ss", extra = "", cap = "auto", owner = name, ref = null } = {}) {
  const sh = A.prism(F, poly, s0, s1, { name, owner });
  record(sh);
  const cu = poly.reduce((q, p) => q + p[0], 0) / poly.length, cv = poly.reduce((q, p) => q + p[1], 0) / poly.length;
  const centre = ref || G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cu)), G.mul3(F.v, cv));
  put(name, centre, X.prismSvg(C, poly, s0, s1, { F, tone: "mid", cls, cap }) + extra, [sh]);
  return sh;
}
const ngon = (r, m, ph = 0) => Array.from({ length: m }, (_, i) => { const t = (TAU * i) / m + ph; return [r * Math.cos(t), r * Math.sin(t)]; });
function disc(name, F, s0, s1, r, { cls = "cem-ss", owner = name, n = 0, ph = 0, ref, cut, extra = "" } = {}) {
  const m = n || Math.max(16, Math.min(72, Math.round((r * KS) / 1.1)));
  const sh = A.disc(F, Math.min(s0, s1), Math.max(s0, s1), r, { name, owner, ...(cut ? { cut } : {}) });
  record(sh);
  put(name, ref || G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), X.prismSvg(C, ngon(r, m, ph), Math.min(s0, s1), Math.max(s0, s1), { F, tone: "mid", cls }) + extra, [sh]);
  return sh;
}
function ball(name, c, Rb, { cls = "cem-ss", owner = name } = {}) {
  const sh = record(A.ball(c, Rb, { name, owner }));
  put(name, c, wrap(S(G.sphereOf(c, Rb, P), { tone: "mid" }), cls), [sh]);
}
const entry = (Rb, r) => Math.sqrt(Math.max(0, Rb * Rb - r * r)) - 0.3;

/* ---------- el barrido: una sección (s, r) que gira alrededor de un eje, cara por cara, de atrás hacia adelante ---------- */
function sweepSvg({ F, profile, a0, a1, steps = 0, smooth = [], skip = [], cls = "cem-ss", tone = "mid", noEdge = [] }) {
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
const SEMI = [[180, 270], [270, 330], [330, 360]];

/* una pieza de revolución alrededor del eje de la columna, en su mitad de atrás: prof en (r, z) */
function revV(name, prof, { cls = "cem-ss", owner = name, sectors = SEMI, skip = [], smooth = [], extras = null, steps0 = 5, noEdge = [], ground = false } = {}) {
  const F = FV(0);
  const profile = prof.map(([r, z]) => [z, r]);
  const rmax = Math.max(...prof.map((q) => q[0])), zc = prof.reduce((q, p) => q + p[1], 0) / prof.length;
  for (const [a0, a1] of sectors) {
    const steps = Math.max(3, Math.round((a1 - a0) / steps0));
    const svg = sweepSvg({ F, profile, a0: a0 * D2R, a1: a1 * D2R, cls, skip, smooth, steps, noEdge }) + (extras ? extras(a0, a1) : "");
    const sh = record(A.lathe(F, profile, { name: `${name}.${Math.round(a0)}`, owner, cut: wedgeCutsF(F, a0, a1), ...(ground ? { ground } : {}) }));
    const am = ((a0 + a1) / 2) * D2R;
    put(sectors.length > 1 ? `${name}.${Math.round(a0)}` : name, [rmax * 0.8 * Math.cos(am), rmax * 0.8 * Math.sin(am), zc], svg, [sh]);
  }
}
/* una cara del corte: polígono en (x, z) en el plano y = 0 */
function cap(name, polyXZ, { cls = "cem-cut", owner = name, ground = false, extra = "" } = {}) {
  const d = pth1(polyXZ.map(([x, z]) => pr([x, 0, z])));
  const sh = record(A.prism(FY, polyXZ, -0.3, 0, { name, owner, ...(ground ? { ground } : {}) }));
  const cx = polyXZ.reduce((q, p) => q + p[0], 0) / polyXZ.length, cz = polyXZ.reduce((q, p) => q + p[1], 0) / polyXZ.length;
  put(name, [cx, 0, cz], faceSvg(d, cls) + extra, [sh]);
}
const capsLR = (name, prof, opts = {}) => { cap(`${name}.izq`, prof.map(([r, z]) => [-r, z]), opts); cap(`${name}.der`, prof.map(([r, z]) => [r, z]), opts); };
const ringRZ = (r0, r1, z0, z1) => [[r0, z0], [r1, z0], [r1, z1], [r0, z1]];
const rectXZ = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/* un líquido en el plano del corte (un poco detrás de las caras del metal): no sostiene nada */
function liq(name, polyXZ, { cls = "cem-liq", y0 = -0.4, extra = "" } = {}) {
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
const halfDisc = (r) => clipAll(circlePoly(r), [[0, 1, 0]]);
const tri = (t) => { const f = t - Math.floor(t); return f < 0.5 ? 4 * f - 1 : 3 - 4 * f; };   // onda triangular de −1 a 1, período 1

/* ---------- las flechas: en el plano xz, un poco delante del corte ---------- */
function arrow(name, pts, { head = 11, w = 4.5, cls = "cem-flujo", hcls = "cem-flecha", y = 4 } = {}) {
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
  const tr = `M${r10(b[0])} ${r10(b[1])}L${r10(base[0] - uy * w)} ${r10(base[1] + ux * w)}L${r10(base[0] + uy * w)} ${r10(base[1] - ux * w)}Z`;
  put(name, P3[Math.floor(n / 2)], `<path class="${cls}" d="${d}"/><path class="${hcls}" d="${tr}"/>`, shapes);
}

/* ====================================================================
   1 · la carcasa: dos trozos (debajo y encima de la rotura), la boca de inspección vista desde adentro, las caras del
   corte, la del corte de arriba y la de la rotura
   ==================================================================== */
const bocaSvg = (() => {
  const a = radial(BO.phi), u = tang(BO.phi), o = [0, 0, BO.z];
  const N = 64, edge = [], tapa = [];
  const sTapa = Ro + BO.cuello + BO.bridaT;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * TAU, c = Math.cos(t), s = Math.sin(t);
    const sw = Math.sqrt(R * R - (BO.ri * c) ** 2);
    edge.push(pr(G.add3(G.add3(o, G.mul3(a, sw)), G.add3(G.mul3(u, BO.ri * c), [0, 0, BO.ri * s]))));
    tapa.push(pr(G.add3(G.add3(o, G.mul3(a, sTapa)), G.add3(G.mul3(u, BO.ri * c), [0, 0, BO.ri * s]))));
  }
  const area = (pts) => { let s2 = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; s2 += p[0] * q[1] - q[0] * p[1]; } return s2; };
  const ccw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts);
  const E = ccw(edge);
  let vis = ccw(tapa);
  const cxm = E.reduce((s2, w) => s2 + w[0], 0) / E.length, cym = E.reduce((s2, w) => s2 + w[1], 0) / E.length;
  for (let i = 0; i < E.length; i++) {
    const p = E[i], q = E[(i + 1) % E.length];
    const nx = q[1] - p[1], ny = -(q[0] - p[0]);
    const sg = nx * (cxm - p[0]) + ny * (cym - p[1]) > 0 ? -1 : 1;
    vis = clip(vis, sg * nx, sg * ny, sg * (nx * p[0] + ny * p[1]));
  }
  return `<path class="cem-boca-cuello" d="${pth1(edge)}"/><path class="cem-boca-tapa" d="${pth1(vis)}"/>` +
    `<path class="iso-line iso-edge" data-tone="lo" d="${pth1(vis)}"/><path class="iso-line iso-edge" data-tone="mid" d="${pth1(edge)}"/>`;
})();
ANCH.BOCA = G.add3([0, 0, BO.z - BO.ri * 0.5], G.add3(G.mul3(radial(BO.phi), R - 2), G.mul3(tang(BO.phi), BO.ri * 0.45)));
// la media corona de una cara horizontal del corte (arriba, o en la rotura)
function corona(name, z, { ground = false } = {}) {
  const ringPts = (r, rev) => { const pts = []; for (let i = 0; i <= 60; i++) { const f = (180 + (rev ? 60 - i : i) * 3) * D2R; pts.push(pr([r * Math.cos(f), r * Math.sin(f), z])); } return pts; };
  const d = pth1([...ringPts(Ro, false), ...ringPts(R, true)]);
  const sh = record(A.lathe(FV(0), [[z - 0.3, R], [z - 0.3, Ro], [z, Ro], [z, R]], { name, owner: "carcasa", cut: [halfSpaceAt(YD, [0, 0, 0])], ...(ground ? { ground } : {}) }));
  put(name, [0, -R, z], faceSvg(d, "cem-cut"), [sh]);
}
{
  const own = "carcasa";
    revV("carcasa.abajo", ringRZ(R, Ro, ZB, ZR0), { owner: own, skip: [0, 2], noEdge: [0, 1, 2, 3],
    sectors: [[180, 270], [270, 330], [330, 360]] });
  capsLR("carcasa.abajo.corte", ringRZ(R, Ro, ZB, ZR0), { owner: own });
  corona("carcasa.rotura", ZR0);
  revV("carcasa.arriba", ringRZ(R, Ro, ZR1, ZT), { owner: own, skip: [0, 2], noEdge: [0, 1, 2, 3], ground: true, sectors: [[180, 270], [270, 330], [330, 360]] });
  capsLR("carcasa.arriba.corte", ringRZ(R, Ro, ZR1, ZT), { owner: own, ground: true });
  corona("carcasa.corte-arriba", ZT, { ground: true });
  ANCH.CARCASA = [-(R + CO.t / 2), 0, -330];
}
// la boca por fuera: el cuello, la brida y la tapa ciega con sus pernos
{
  const own = "boca", a = radial(BO.phi);
  const F = { o: [0, 0, BO.z], a, u: tang(BO.phi), v: ZD };
  const s0 = Math.sqrt(Ro * Ro - BO.ro * BO.ro) - 1, s1 = Ro + BO.cuello - BO.bridaT;
  disc("boca.cuello", F, s0, s1, BO.ro, { owner: own, cut: [A.disc(FV(0), BO.z - BO.ro - 20, BO.z + BO.ro + 20, Ro, {})] });
  disc("boca.brida", F, s1, s1 + BO.bridaT, BO.bridaR, { owner: own });
  const pernos = [];
  for (let i = 0; i < 8; i++) { const t = (TAU * (i + 0.5)) / 8, rb = BO.bridaR - 22; pernos.push(at(G.add3(G.add3(F.o, G.mul3(a, s1 + 2 * BO.bridaT + 0.4)), G.add3(G.mul3(F.u, rb * Math.cos(t)), [0, 0, rb * Math.sin(t)])))); }
  disc("boca.tapa", F, s1 + BO.bridaT, s1 + 2 * BO.bridaT, BO.bridaR, { owner: own, extra: k.dotsSvg(pernos, { size: 0.9, tone: "mid" }) });
}

/* ====================================================================
   2 · los elementos de empaque. orient 'par': las láminas paralelas al plano del corte (en el corte se ve la cara de una
   lámina, con su corrugación a 45°); 'perp': las láminas de canto (en el corte se ve el rombo de los canales). El de arriba
   de cada lecho muestra su cara de arriba, con el borde de cada lámina.
   ==================================================================== */
const rE = EL.r;
function texturaPar(x0, x1, z0, z1, sg) {
  // las crestas de la lámina a 45°: rectas x = c + sg·(z − z0), recortadas al rectángulo, cada media onda; las de los
  // valles más tenues
  const step = EL.onda / 2 / Math.SQRT1_2 / 2;
  let dC = "", dV = "", i = 0;
  for (let c = x0 - (z1 - z0) - step * 2; c < x1 + (z1 - z0) + step * 2; c += step, i++) {
    const pts = [];
    for (const zz of [z0, z1]) { const x = c + sg * (zz - z0); if (x >= x0 && x <= x1) pts.push([x, zz]); }
    for (const xx of [x0, x1]) { const zz = z0 + sg * (xx - c); if (zz > z0 && zz < z1) pts.push([xx, zz]); }
    if (pts.length < 2) continue;
    const sgm = seg([pts[0][0], 0.3, pts[0][1]], [pts[1][0], 0.3, pts[1][1]]);
    if (i % 2) dV += sgm; else dC += sgm;
  }
  return Ln(dC, { tone: "lo" }) + Ln(dV, { tone: "faint" });
}
function texturaPerp(x0, x1, z0, z1) {
  // las láminas de canto: cada una una línea en zigzag, en fase contraria a la vecina, que se tocan en los picos
  const a = EL.paso / 2, per = EL.onda / Math.SQRT1_2, nz = Math.max(4, Math.round(((z1 - z0) / per) * 4));
  let d = "";
  for (let i = 0; ; i++) {
    const xi = x0 + a + i * EL.paso;
    if (xi > x1 - a) break;
    const sg = i % 2 ? -1 : 1, pts = [];
    for (let j = 0; j <= nz; j++) { const z = z0 + ((z1 - z0) * j) / nz; pts.push(pr([xi + sg * a * tri((z - z0) / per), 0.3, z])); }
    d += pthO(pts);
  }
  return Ln(d, { tone: "lo" });
}
function caraArriba(z) {
  // la cara de arriba de un elemento 'par': el borde de cada lámina, en zigzag, a lo largo de x
  const a = EL.paso / 2, per = EL.onda / Math.SQRT1_2;
  let d = "";
  for (let i = 0; ; i++) {
    const yi = -a - i * EL.paso;
    if (yi < -rE + a) break;
    const sg = i % 2 ? -1 : 1, w = Math.sqrt(rE * rE - (yi - a) ** 2) - 1, pts = [];
    const n = Math.max(4, Math.round((2 * w) / per) * 4);
    for (let j = 0; j <= n; j++) { const x = -w + (2 * w * j) / n; pts.push(pr([x, Math.min(-0.5, yi + sg * a * tri(x / per)), z + 0.3])); }
    d += pthO(pts);
  }
  return Ln(d, { tone: "lo" });
}
function elemento(name, z0, orient, { arriba = false, sg = 1, ground = false } = {}) {
  const z1 = z0 + EL.alto, own = name;
  const sh = record(A.prism(FZ, halfDisc(rE), z0, z1, { name, owner: own, ...(ground ? { ground } : {}) }));
  const corte = pth1(rectXZ(-rE, rE, z0, z1).map(([x, z]) => pr([x, 0, z])));
  let svg = "";
  if (arriba) {
    const top = pth1(halfDisc(rE).filter(([, y]) => y <= 0).map(([x, y]) => pr([x, y, z1])));
    svg += faceSvg(top, "cem-emp-top", "mid", ZD) + caraArriba(z1);
  }
  svg += faceSvg(corte, "cem-emp-cut") + (orient === "par" ? texturaPar(-rE, rE, z0, z1, sg) : texturaPerp(-rE, rE, z0, z1));
  put(name, [0, -rE * 0.4, (z0 + z1) / 2], svg, [sh]);
  // el anillo limpiador de pared: una banda alrededor del elemento, arriba, con la pestaña que toca la pared
  const zt = z1, t = LP.t;
  const prof = [[rE, zt - LP.alto], [rE + t, zt - LP.alto], [rE + t, zt - 24], [R, zt - 11], [R, zt - 5], [rE + t, zt - 16], [rE + t, zt], [rE, zt]];
  revV(`${name}.limpiador`, prof, { owner: own, cls: "cem-ss", ...(ground ? { ground } : {}) });
  capsLR(`${name}.limpiador.corte`, prof, { owner: own, ...(ground ? { ground } : {}) });
}
// el lecho de abajo: el de arriba 'par', y alternando
TS.lechoAbajo.elementos.forEach((z0, i, arr) => {
  const n = arr.length, desdeArriba = n - 1 - i;
  elemento(`lechoAbajo.e${desdeArriba}`, z0, desdeArriba % 2 ? "perp" : "par", { arriba: desdeArriba === 0, sg: 1 });
});
// el lecho de arriba: el de abajo 'par' (sobre las barras del soporte, que van a lo largo de y), el segundo 'perp' con su
// cara de arriba en la rotura, y el último 'par', bajo el limitador
{
  const [e1, e2, e3] = TS.lechoArriba.elementos;
  elemento("lechoArriba.e1", e1, "par", { sg: -1 });
  elemento("lechoArriba.e2", e2, "perp", { arriba: false });
  elemento("lechoArriba.e3", e3, "par", { arriba: true, sg: -1, ground: true });
  ANCH.EMPAQUE = [-150, 0, e1 + EL.alto * 0.55];
  // el limpiador se ve donde asoma, alrededor de la cara de arriba del lecho de arriba
  ANCH.LIMPIADOR = [(rE + LP.t / 2) * Math.cos(190 * D2R), (rE + LP.t / 2) * Math.sin(190 * D2R), TS.lechoArriba.elementos[2] + EL.alto - 3];
}
// la cara de arriba del elemento cortado por la rotura: las láminas de canto, vistas desde arriba
{
  const z = ZR0, [, e2] = TS.lechoArriba.elementos;
  const top = pth1(halfDisc(rE).map(([x, y]) => pr([x, y, z])));
  let d = "";
  for (let i = 0; ; i++) { const x = -rE + EL.paso * (i + 0.5); if (x > rE) break; const w = Math.sqrt(rE * rE - x * x) - 1; d += seg([x, -0.5, z + 0.3], [x, -w, z + 0.3]); }
  const sh = A.prism(FZ, halfDisc(rE), z - 0.3, z, { name: "rotura.cara", owner: "lechoArriba.e2" });
  put("rotura.cara", [0, -rE * 0.5, z], faceSvg(top, "cem-emp-top", "mid", ZD) + Ln(d, { tone: "lo" }), [sh]);
  void e2;
}

/* ====================================================================
   3 · los limitadores de lecho: el aro contra la pared y las barras de canto, a lo largo de y (perpendiculares a las
   láminas del elemento de debajo); el corte las parte
   ==================================================================== */
function limitador(name, zb, { ground = false } = {}) {
  const z0 = zb + LM.gap, z1 = z0 + LM.alto, own = name, ri = R - LM.aro;
  revV(`${name}.aro`, ringRZ(ri, R, z0, z1), { owner: own, skip: [], ground });
  capsLR(`${name}.aro.corte`, ringRZ(ri, R, z0, z1), { owner: own, ground });
  for (const x of LM.barras) {
    const L = Math.sqrt(ri * ri - (Math.abs(x) + LM.t / 2) ** 2) + 0.4;
    box(`${name}.barra${x}`, [x - LM.t / 2, -L, z0], [x + LM.t / 2, 0, z1], { owner: own, ground });
  }
  return { z0, z1 };
}
const LA = limitador("limitadorAbajo", 0);
const LU = limitador("limitadorArriba", TS.lechoArriba.elementos[2] + EL.alto, { ground: true });
ANCH.LIMITADOR = [-60 - LM.t / 2, -30, LU.z1];

/* ====================================================================
   4 · las bandejas: el anillo de apoyo, el piso con sus orificios, la pared, las chimeneas, los sombreros (en el
   redistribuidor) y el líquido
   ==================================================================== */
function bandeja(name, zp, nivel, { sombreros = false, ground = false } = {}) {
  const own = name, zf = zp + BA.piso, zt = zp + BA.pared, rp = BA.rp, t = BA.t, zl = zf + nivel;
  const g = ground ? { ground } : {};
  revV(`${name}.anillo`, ringRZ(R - BA.anillo, R, zp - BA.anilloT, zp), { owner: own, ...g });
  capsLR(`${name}.anillo.corte`, ringRZ(R - BA.anillo, R, zp - BA.anilloT, zp), { owner: own, ...g });
  // el piso: su cara de arriba, los huecos de las chimeneas y los orificios; el corte, partido por las chimeneas A y B
  {
    const top = pth1(halfDisc(rp).map(([x, y]) => pr([x, y, zf])));
    let huecos = "";
    for (const c of BA.chim) huecos += `<path class="cem-hueco" d="${pth1([[c.x0 + t, c.y0 + t], [c.x1 - t, c.y0 + t], [c.x1 - t, c.y1 - (c.y1 < 0 ? t : 0)], [c.x0 + t, c.y1 - (c.y1 < 0 ? t : 0)]].map(([x, y]) => pr([x, y, zf + 0.2])))}"/>`;
    let orif = "";
    for (const [x, y] of BA.orificios) { const pts = []; for (let i = 0; i < 12; i++) { const a = (TAU * i) / 12; pts.push(pr([x + (BA.dOrif / 2) * Math.cos(a), y + (BA.dOrif / 2) * Math.sin(a), zf + 0.2])); } orif += pth1(pts); }
    const sh = record(A.prism(FZ, halfDisc(rp), zp, zf, { name: `${name}.piso`, owner: own, ...g }));
    put(`${name}.piso`, [0, -rp * 0.5, zf], faceSvg(top, "cem-ss", "mid", ZD) + huecos + `<path class="cem-orificio" d="${orif}"/>`, [sh]);
    const [A_, B_] = BA.chim;
    for (const [x0, x1, tag] of [[-rp, A_.x0, "izq"], [A_.x1, B_.x0, "medio"], [B_.x1, rp, "der"]]) cap(`${name}.piso.corte-${tag}`, rectXZ(x0, x1, zp, zf), { owner: own, ...g });
  }
  revV(`${name}.pared`, ringRZ(rp - t, rp, zf, zt), { owner: own, ...g });
  capsLR(`${name}.pared.corte`, ringRZ(rp - t, rp, zf, zt), { owner: own, ...g });
  // las chimeneas: cuatro paredes de lámina (las cortadas, tres)
  BA.chim.forEach((c, i) => {
    const cortada = c.y1 >= 0, nm = `${name}.chim${i}`;
    box(`${nm}.atras`, [c.x0, c.y0, zf], [c.x1, c.y0 + t, zt], { owner: own, ...g });
    box(`${nm}.izq`, [c.x0, c.y0 + t, zf], [c.x0 + t, cortada ? 0 : c.y1 - t, zt], { owner: own, ...g });
    box(`${nm}.der`, [c.x1 - t, c.y0 + t, zf], [c.x1, cortada ? 0 : c.y1 - t, zt], { owner: own, ...g });
    if (!cortada) box(`${nm}.frente`, [c.x0, c.y1 - t, zf], [c.x1, c.y1, zt], { owner: own, ...g });
    if (sombreros) {
      // el sombrero: una placa sobre cuatro patas en las esquinas de la chimenea
      const S_ = TS.redistribuidor.sombrero, zh = zt + S_.gap, pl = 6;
      const yb = cortada ? 0 : c.y1;
      for (const [px, py] of [[c.x0, c.y0], [c.x1 - pl, c.y0], [c.x0, yb - pl], [c.x1 - pl, yb - pl]]) box(`${nm}.pata${px}.${py}`, [px, py, zt], [px + pl, py + pl, zh], { owner: own, ...g });
      box(`${nm}.sombrero`, [c.x0 - S_.vuelo, c.y0 - S_.vuelo, zh], [c.x1 + S_.vuelo, cortada ? 0 : c.y1 + S_.vuelo, zh + S_.t], { owner: own, ...g });
    }
  });
  // el líquido: en el corte, entre la pared y las chimeneas A y B; arriba, la superficie en trozos convexos alrededor de
  // las chimeneas
  {
    const [A_, B_, C_] = BA.chim, ri = rp - t;
    for (const [x0, x1, tag] of [[-ri, A_.x0, "izq"], [A_.x1, B_.x0, "medio"], [B_.x1, ri, "der"]]) liq(`${name}.liq-${tag}`, rectXZ(x0, x1, zf, zl));
    const base = clipAll(circlePoly(ri - 2.5), [[0, 1, 0]]);
    const trozos = [
      [[1, 0, A_.x0]], [[-1, 0, -B_.x1]],
      [[-1, 0, -A_.x1], [1, 0, B_.x0], [0, -1, -C_.y1]],
      [[-1, 0, -A_.x0], [1, 0, A_.x1], [0, 1, A_.y0], [0, -1, -C_.y1]],
      [[-1, 0, -B_.x0], [1, 0, B_.x1], [0, 1, B_.y0], [0, -1, -C_.y1]],
      [[-1, 0, -A_.x0], [1, 0, B_.x1], [0, 1, C_.y0]],
      [[-1, 0, -A_.x0], [1, 0, C_.x0], [0, 1, C_.y1], [0, -1, -C_.y0]],
      [[-1, 0, -C_.x1], [1, 0, B_.x1], [0, 1, C_.y1], [0, -1, -C_.y0]],
    ];
    trozos.forEach((pl, i) => {
      const poly = clipAll(base, pl);
      if (poly.length < 3) return;
      const d = pth1(poly.map(([x, y]) => pr([x, y, zl])));
      put(`${name}.sup${i}`, [poly.reduce((q, p) => q + p[0], 0) / poly.length, poly.reduce((q, p) => q + p[1], 0) / poly.length, zl], `<path class="cem-liq-sup" d="${d}"/>`, [A.prism(FZ, poly, zl - 0.3, zl, {})]);
    });
  }
  return { zp, zf, zt, zl };
}
const RD = bandeja("redistribuidor", TS.redistribuidor.piso, TS.redistribuidor.nivel, { sombreros: true });
const DI = bandeja("distribuidor", TS.distribuidor.piso, TS.distribuidor.nivel, { ground: true });
ANCH.REDISTRIBUIDOR = [-(BA.rp - BA.t) * Math.cos(25 * D2R), -(BA.rp - BA.t) * Math.sin(25 * D2R), RD.zp + 150];
ANCH.DISTRIBUIDOR = [-215, 0, DI.zp + BA.piso / 2];
ANCH.CHIMENEA = [BA.chim[0].x0 + BA.t / 2, 0, DI.zt - 8];
ANCH.SOMBRERO = [-110, -50, RD.zt + TS.redistribuidor.sombrero.gap + 3];

/* ====================================================================
   5 · la rejilla soporte del lecho de arriba sobre su anillo
   ==================================================================== */
{
  const own = "soporte", z0 = SO.z, z1 = z0 + SO.alto;
  revV("soporte.anillo", ringRZ(R - SO.anillo, R, z0 - SO.anilloT, z0), { owner: own });
  capsLR("soporte.anillo.corte", ringRZ(R - SO.anillo, R, z0 - SO.anilloT, z0), { owner: own });
  for (const x of SO.barras) {
    const L = Math.sqrt((R - 1) ** 2 - (Math.abs(x) + SO.t / 2) ** 2);
    box(`soporte.barra${x}`, [x - SO.t / 2, -L, z0], [x + SO.t / 2, 0, z1], { owner: own });
  }
  ANCH.REJILLA = [-90 - SO.t / 2, -40, z1];
  ANCH.ANILLO_SOPORTE = [-(R - SO.anillo / 2), 0, z0 - SO.anilloT / 2];
}

/* ====================================================================
   6 · el tubo de entrada del líquido: sale de la pared, corre hacia el eje, el codo y la bajada sobre el distribuidor
   ==================================================================== */
{
  const own = "entrada", a = radial(EN.phi), Rb = EN.ro * 1.25;
  const c = [a[0] * EN.r, a[1] * EN.r, EN.z];
  const F = { o: [0, 0, EN.z], a, u: tang(EN.phi), v: ZD };
  disc("entrada.tubo", F, EN.r + entry(Rb, EN.ro), Math.sqrt(R * R - EN.ro * EN.ro) - 0.3, EN.ro, { owner: own, ground: true });
  ball("entrada.codo", c, Rb, { owner: own });
  const Fv = { o: [c[0], c[1], 0], a: ZD, u: XD, v: YD };
  disc("entrada.bajada", Fv, EN.fin, EN.z - entry(Rb, EN.ro), EN.ro, { owner: own });
  ANCH.ENTRADA = G.add3([0, 0, EN.z + EN.ro * 0.6], G.mul3(a, (EN.r + R) / 2));
}

/* ====================================================================
   7 · el líquido que cae: los chorros de los puntos de goteo del distribuidor y del redistribuidor, y las gotas que
   bajan del lecho de arriba al redistribuidor
   ==================================================================== */
function chorros(name, zDesde, zHasta) {
  let d = "";
  const shapes = [];
  for (const [x, y] of BA.orificios) { d += seg([x, y, zDesde - 0.5], [x, y, zHasta + 0.5]); shapes.push(A.tube([[x, y, zDesde - 1], [x, y, zHasta + 1]], 1.5)); }
  put(name, [0, -80, (zDesde + zHasta) / 2], `<path class="cem-chorro" d="${d}"/>`, shapes);
}
chorros("distribuidor.chorros", DI.zp, TS.lechoArriba.elementos[2] + EL.alto);
chorros("redistribuidor.chorros", RD.zp, 0);
{
  // lo que gotea del lecho de arriba por la rejilla soporte, entre las chimeneas, al líquido del redistribuidor: un hilo
  // por ítem, para que cada uno quede en su lugar entre las chimeneas
  [[-45, -40], [45, -40], [-200, -130], [200, -130], [0, -235]].forEach(([x, y], i) => {
    if (Math.hypot(x, y) > BA.rp - 10) return;
    put(`soporte.gotas${i}`, [x, y, (SO.z + RD.zl) / 2], `<path class="cem-gota" d="${seg([x, y, SO.z - 4], [x, y, RD.zl + 1])}"/>`, [A.tube([[x, y, SO.z - 4], [x, y, RD.zl + 1]], 1.5)]);
  });
}
if (!DET) {
  // el vapor sube por las chimeneas cortadas y por el empaque
  const V = { cls: "cem-vapor", hcls: "cem-vapor-p", w: 3.8, head: 10 };
  const xa = (BA.chim[0].x0 + BA.chim[0].x1) / 2, xb = (BA.chim[1].x0 + BA.chim[1].x1) / 2;
  arrow("vapor.redistribuidor", [[xa, 110], [xa, RD.zt - 10]], V);
  arrow("vapor.distribuidor", [[xb, DI.zp - 120], [xb, DI.zt + 50]], V);
  arrow("vapor.lecho", [[200, TS.lechoArriba.elementos[0] + 30], [200, ZR0 - 30]], V);
  arrow("vapor.lechoAbajo", [[-200, -560], [-200, -60]], V);
  ANCH.VAPOR = [xb, 4, DI.zp - 60];
}

/* ====================================================================
   8 · la plataforma de la boca: la parrilla sobre dos vigas soldadas a la pared, la baranda y la persona
   ==================================================================== */
const XI = Ro + 10;
{
  const own = "plataforma", zt = PF.z, zb = zt - PF.t;
  // la parrilla: barras portantes a lo largo de x cada 30 mm
  let d = "";
  for (let y = PF.y0 + 15; y < PF.y1 - 5; y += 30) d += seg([XI + 3, y, zt + 0.3], [PF.x1 - 3, y, zt + 0.3]);
  box("plataforma.parrilla", [XI, PF.y0, zb], [PF.x1, PF.y1, zt], { cls: "cem-paint", owner: own, extra: Ln(d, { tone: "lo" }) });
  for (const yv of PF.vigas) {
    const yb0 = yv - PF.viga.ancho / 2, yb1 = yv + PF.viga.ancho / 2;
    const xs = Math.sqrt(Ro * Ro - Math.min(yb0 * yb0, yb1 * yb1)) - 0.3;
    box(`plataforma.viga${yv}`, [xs, yb0, zb - PF.viga.alto], [PF.x1 - 40, yb1, zb], { cls: "cem-paint", owner: own });
  }
  // la baranda: dos parales en la esquina de afuera y uno atrás, el pasamanos y el travesaño, con codos y tes de bola
  const rr = 21.1, Rb = rr * 1.35, xr = PF.x1 - 30, yA = PF.y0 + 30, yB = PF.y1 - 30, xC = XI + 60;
  const zs = [zt + PF.baranda / 2, zt + PF.baranda];
  const nodos = { A: [xr, yA], B: [xr, yB], C: [xC, yA] };
  for (const [nm, [x, y]] of Object.entries(nodos)) {
    const Fz = { o: [x, y, 0], a: ZD, u: XD, v: YD };
    disc(`baranda.paral${nm}0`, Fz, zt, zs[0] - entry(Rb, rr), rr, { cls: "cem-paint", owner: own });
    disc(`baranda.paral${nm}1`, Fz, zs[0] + entry(Rb, rr), zs[1] - entry(Rb, rr), rr, { cls: "cem-paint", owner: own });
    for (const z of zs) ball(`baranda.nudo${nm}${z}`, [x, y, z], Rb, { cls: "cem-paint", owner: own });
  }
  for (const z of zs) {
    disc(`baranda.afuera${z}`, { o: [xr, 0, z], a: YD, u: ZD, v: XD }, yA + entry(Rb, rr), yB - entry(Rb, rr), rr, { cls: "cem-paint", owner: own });
    disc(`baranda.atras${z}`, { o: [0, yA, z], a: XD, u: YD, v: ZD }, xC + entry(Rb, rr), xr - entry(Rb, rr), rr, { cls: "cem-paint", owner: own });
  }
  const PS = TS.persona;
  const per = personaDePie({ P, pie: [PS.x, PS.y, zt + 11], rumbo: PS.rumbo, mm: 1, adelante: "izq" });
  per.shapes.forEach(record);
  if (!DET) put("persona", per.ref, per.svg, per.shapes);
  if (!DET) ANCH.PERSONA = per.anclas.PECHO;
}

/* ====================================================================
   9 · las marcas de la rotura: líneas a trazos por las caras del corte de la pared y dos rayas en cada una
   ==================================================================== */
if (!DET) {
  const za = ZR0, zb = ZR1, zm = (za + zb) / 2;
  const lin = (x) => `M${at([x, 0, za]).map(r10).join(" ")}L${at([x, 0, zb]).map(r10).join(" ")}`;
  const marca = (x) => { const q = at([x, 0, zm]); return `M${r10(q[0] - 12)} ${r10(q[1] + 2)}L${r10(q[0] + 12)} ${r10(q[1] - 8)}M${r10(q[0] - 12)} ${r10(q[1] + 12)}L${r10(q[0] + 12)} ${r10(q[1] + 2)}`; };
  let d = "", d2 = "";
  for (const x of [-Ro, Ro]) { d += lin(x); d2 += marca(x); }
  put("rotura.marcas", [0, 2, zm], `<path class="cem-ruptura" d="${d}"/><path class="cem-ruptura-marca" d="${d2}"/>`, [-Ro, Ro].map((x) => A.tube([[x, 2, za], [x, 2, zb]], 3)));
}

/* ====================================================================
   10 · el detalle: los cuatro puntos de goteo del centro, sus chorros en gotas y las salpicaduras sobre el lecho
   ==================================================================== */
if (DET) {
  for (const key of Object.keys(ANCH)) delete ANCH[key];
  const zb = TS.lechoArriba.elementos[2] + EL.alto;
  // las gotas: elipses a lo largo de cada chorro (se dibujan aparte de los chorros de la vista, que aquí no van)
  const ich = R_.items.findIndex((q) => q.name === "distribuidor.chorros");
  if (ich >= 0) R_.items.splice(ich, 1);
  // cada chorro en dos trozos, encima y debajo del limitador, para que las barras queden en su lugar
  const zLim = LU.z1 + 2;
  BA.orificios.forEach(([x, y], k) => {
    for (const [za, zz, tag] of [[DI.zp - 14, zLim, "a"], [zLim, zb + 6, "b"]]) {
      let d = "";
      for (let z = DI.zp - 14; z > zb + 6; z -= 17) {
        if (z > za || z <= zz) continue;
        const pts = []; for (let i = 0; i < 10; i++) { const a = (TAU * i) / 10; pts.push(pr([x + 1.7 * Math.cos(a), y, z + 3.2 * Math.sin(a)])); }
        d += pth1(pts);
      }
      if (d) put(`d.gotas${k}${tag}`, [x, y, (za + zz) / 2], `<path class="cem-gota-d" d="${d}"/>`, [A.tube([[x, y, za + 4], [x, y, zz]], 2)]);
    }
    // la salpicadura donde cae el chorro: un charquito sobre los bordes de las láminas
    const pts = []; for (let i = 0; i < 16; i++) { const a = (TAU * i) / 16; pts.push([x + 9 * Math.cos(a), Math.min(-0.5, y + 5 * Math.sin(a))]); }
    put(`d.charco${k}`, [x, y, zb], `<path class="cem-liq-sup" d="${pth1(pts.map(([px, py]) => pr([px, py, zb + 0.6])))}"/>`, [A.prism(FZ, pts, zb, zb + 0.6, {})]);
  });
  ANCH.D_GOTEO = [-30, -60, (DI.zp + zb) / 2 - 10];
}

/* ---------- orden y salida ---------- */
if (process.env.CE_ITEM) {
  for (const nm of process.env.CE_ITEM.split(",")) {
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
  // del distribuidor, en el círculo, solo el piso con sus orificios y su anillo: lo de encima del piso tapa las gotas
  const delPiso = (it) => !it.name.startsWith("distribuidor.") || /^distribuidor\.(piso|anillo)/.test(it.name);
  const keep = R_.items.filter((it) => inView(it) && delPiso(it));
  R_.items.splice(0, R_.items.length, ...keep);
}
const t0 = Date.now();
if (!FAST) A.settle(R_, PA, { step: STEP });
if (!FAST) console.log("orden:", ((Date.now() - t0) / 1000).toFixed(1), "s");
R_.items.sort((a, b) => a.key - b.key);

const shades = (f, t, s) => `--anatomy-paper:${f};--anatomy-face:${f};--anatomy-top:${t};--anatomy-shade-0:${s[0]};--anatomy-shade-1:${s[1]};--anatomy-shade-2:${s[2]};--anatomy-shade-3:${s[3]}`;
const flat = (c) => shades(c, c, [c, c, c, c]);
const ACERO = ["#EEF0F2", "#F7F8F9", ["#C9CED3", "#D6DADE", "#E1E4E7", "#ECEEF0"]];
const PINT = ["#D9DEE3", "#E6EAED", ["#AEB6BE", "#BCC3CA", "#C8CED4", "#D2D8DD"]];
const CSS = `.cem-cut{${flat("#C9CED3")}}.cem-ss{${shades(...ACERO)}}.cem-paint{${shades(...PINT)}}
.cem-emp-cut{${flat("#D7DBDF")}}.cem-emp-top{${shades("#D7DBDF", "#E3E6E9", ["#C4C9CE", "#CCD1D5", "#D3D7DB", "#D9DDE0"])}}
.cem-liq{fill:#BCD0E6;fill-opacity:.55}.cem-liq-sup{fill:#BCD0E6;fill-opacity:.4}
.cem-orificio{fill:#5D666E}.cem-hueco{fill:#8A96A3}.cem-boca-cuello{fill:#8A96A3}.cem-boca-tapa{fill:#C9CED3}
.cem-chorro{fill:none;stroke:#2E5E9E;stroke-width:1px;stroke-dasharray:3 4;stroke-linecap:round}.cem-gota{fill:none;stroke:#2E5E9E;stroke-width:.8px;stroke-dasharray:2 6;stroke-linecap:round}
.cem-gota-d{fill:#2E5E9E;stroke:none}
.cem-flujo{fill:none;stroke:#2E5E9E;stroke-width:1.5px;stroke-linecap:round;stroke-linejoin:round}.cem-flecha{fill:#2E5E9E;stroke:none}
.cem-vapor{fill:none;stroke:#C2410C;stroke-width:1.5px;stroke-linecap:round;stroke-linejoin:round}.cem-vapor-p{fill:#C2410C;stroke:none}
.cem-ruptura{fill:none;stroke:#525C64;stroke-width:.9px;stroke-dasharray:7 5}.cem-ruptura-marca{fill:none;stroke:#19222F;stroke-width:1.2px;stroke-linecap:round}
.cem-det-fondo{fill:#FFFFFF;stroke:none}.cem-det-marco{fill:none;stroke:#525C64;stroke-width:1px}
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
  ? k.figureSvg({ width: W_, height: H_, label: "Los puntos de goteo, ampliados", body: [`<style>${CSS}</style><defs><clipPath id="cemDet"><circle cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/></clipPath></defs><g class="cem-items" clip-path="url(#cemDet)"><circle class="cem-det-fondo" cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/>${groups.join("")}</g><circle class="cem-det-marco" cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/>`] })
  : k.figureSvg({ width: W_, height: H_, label: "Un tramo de columna empacada", body: [`<style>${CSS}</style><g class="cem-items">${groups.join("")}</g>`] });
const OUTD = join(HERE, "out");
mkdirSync(OUTD, { recursive: true });
const svgOut = compact(svg);
const base = DET ? "detalle" : "fig";
writeFileSync(join(OUTD, `${base}.svg`), svgOut);
writeFileSync(join(OUTD, "fig.css"), k.ISO_CSS);
writeFileSync(DET ? join(OUTD, "preview-detalle.html") : join(OUTD, "preview.html"), k.pageHtml({ title: "Columna empacada", theme: "light", width: DET ? 400 : W_, body: `<div class="iso-stage">${svgOut}</div>`, script: "" }));
console.log("items", R_.items.length, "scale", KS.toFixed(4), "svg", Math.round(svgOut.length / 1024), "KB");
writeFileSync(join(OUTD, `${base}_data.json`), JSON.stringify({ P, W: W_, H: H_, ANCLAS: ANCH, CDET, MDET, RDET }));
if (!FAST && !process.argv.includes("--orden")) A.auditOrExit(R_, PA, { crowd: [] });
