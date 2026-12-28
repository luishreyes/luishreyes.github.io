/* ====================================================================
   Paquete de una bomba de vacío de anillo líquido en isométrico (skill anatomy), para el capítulo 12 del libro de
   operaciones unitarias (Ventiladores, compresores y vacío).
   Concepto: el rotor gira fuera del centro de la carcasa y lanza el agua contra ella, donde forma un anillo. El espacio
   entre los álabes y el anillo crece desde arriba hacia la izquierda y hasta abajo, frente a la lumbrera de succión, y se
   achica al subir por la derecha, hasta la lumbrera de descarga. El gas y parte del agua suben al separador: el gas sale por
   el venteo, y el agua baja al enfriador y vuelve a la bomba.
   Corte: un plano perpendicular al eje (x = BAL.xCorte) pasa cerca de la placa de lumbreras y por el eje del separador; se
   quitó todo lo que la bomba y el separador tenían del lado del lector: el resto del rotor y de la carcasa, con su tapa y su
   cojinete, y la mitad de adelante del separador. Con --detalle, la bomba en ese corte, casi de frente, en un círculo.
   La geometría del anillo (la superficie del agua, las celdas y las lumbreras) sale de geo.mjs.
   Lleva la persona de referencia de 1,75 m (../persona.mjs), de pie al lado del patín.
   Uso: node build.mjs [--audit] [--fast] [--detalle]   (BAL_ITEM="pieza" lista lo que se cruza con una pieza;
   BAL_PER="x,y,rumbo" prueba otro lugar para la persona)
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
const { BAL, DN, rg, curva } = await import(join(HERE, "geo.mjs"));
const { personaDePie, CSS_PERSONA } = await import(join(HERE, "../persona.mjs"));
const FAST = process.argv.includes("--fast");
const DET = process.argv.includes("--detalle");
const STEP = Number(process.env.BAL_STEP || (DET ? 0.5 : 0.25));
const XD = [1, 0, 0], YD = [0, 1, 0], ZD = [0, 0, 1], XN = [-1, 0, 0], YN = [0, -1, 0], ZN = [0, 0, -1];
const PI = Math.PI, TAU = 2 * Math.PI, D2R = PI / 180;
const ANCH = {};                                                  // los puntos de los rótulos del libro (libro.mjs)
const YA = BAL.yA, ZA = BAL.zA, ZC = BAL.zC, XC = BAL.xCorte, RO = BAL.rot, D50 = DN[50], D25 = DN[25], R1 = D25.ro;
const ZDK = BAL.patin.h + BAL.patin.deck;                         // la cara de arriba del patín

/* ---------- la cámara ---------- */
const PER = process.env.BAL_PER ? Object.fromEntries(["x", "y", "rumbo"].map((q, i) => [q, Number(process.env.BAL_PER.split(",")[i])])) : BAL.persona;
const EXT = [[BAL.patin.x0, BAL.patin.y1, 0], [BAL.patin.x1, BAL.patin.y1, 0], [BAL.patin.x1, BAL.patin.y0, 0], [BAL.suc.x0 - 80, YA + BAL.boq.dy, BAL.suc.z + 60],
  [BAL.enf.nz[0], 560, BAL.enf.z], [PER.x, PER.y - 230, 0], [PER.x + 120, PER.y, 0], [PER.x, PER.y, 1770]];
const KESC = BAL.K / Math.sqrt(1.6);
const Q0 = { origin: [0, 0], scale: KESC, azimuth: BAL.AZ, elevation: BAL.EL };
const e2 = EXT.map((p) => k.iso(p, Q0)), mn = [0, 1].map((i) => Math.min(...e2.map((p) => p[i]))), mx = [0, 1].map((i) => Math.max(...e2.map((p) => p[i])));
const PMAIN = { ...Q0, origin: [12 - mn[0], 12 - mn[1]].map((v) => Math.round(v * 100) / 100) };
const W0 = Math.ceil(mx[0] - mn[0] + 24), H0 = Math.ceil(mx[1] - mn[1] + 24);
// el detalle: la bomba cortada, M veces más grande y vista casi de frente (con su propia cámara), dentro de un círculo
const CDET = [XC - 14, YA, ZC], MDET = BAL.detalle.M, RDET = Math.round(BAL.detalle.r * BAL.K * MDET);
const W = DET ? 2 * RDET + 20 : W0, H = DET ? 2 * RDET + 20 : H0;
const P = DET ? (() => { const Q = { origin: [0, 0], scale: KESC * MDET, azimuth: BAL.detalle.AZ, elevation: BAL.detalle.EL }, c = k.iso(CDET, Q); Q.origin = [W / 2 - c[0], H / 2 - c[1]]; return Q; })() : PMAIN;
const C = X.xCam(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const path3 = (points, closed = false) => k.pathOf(points.map(at), closed);
const V3 = G.viewOf(P), L3 = G.lightOf(P), KS = G.scaleOf(P);
const HV = G.unit3([V3[0], V3[1], 0]);                            // hacia el lector, en el piso
const pr = (p) => C.pr(p[0], p[1], p[2]);
const r10 = (v) => { const t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ""); return t === "-0" ? "0" : t; };
const pth1 = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "Z";
const BAND = (s) => { const B = [0, 0.2, 0.42, 0.62]; let t = 0; while (t < B.length && s >= B[t]) t++; return t; };

/* El dibujo va en milímetros; el audit, en centímetros: cm() pasa cada forma registrada a centímetros (con sus cortes) y
   PA es la misma cámara con la escala por 10. */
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
  if (sh.kind === "ball") { out.o = sc(sh.o); out.r = sh.r * U; if (sh.flats) out.flats = sh.flats.map(([a, b, c, d]) => [a, b, c, d * U]); }
  if (sh.kind === "tube") { out.points = sh.points.map(sc); out.radii = sh.radii.map((r) => r * U); if (sh.tips) out.tips = sh.tips.map((t) => t && sc(t)); }
  const host = (c) => { const o = cm(c); if (!o.piece) { o.piece = "frame"; o.ride = "frame"; } return o; };
  if (sh.cut) out.cut = Array.isArray(sh.cut) ? sh.cut.map(host) : host(sh.cut);
  CMC.set(sh, out);
  return out;
}
const PA = { ...P, scale: P.scale / U };
const R_ = A.recorder(PA, { order: [], spring: {} });
const record = (sh) => { R_.solid(cm(sh)); return sh; };
const put = (name, ref, svg, shapes = [], rest = {}) => R_.put({ piece: "frame", ride: "frame", name, at: ref.map((v) => v * U), svg, shapes: shapes.map(cm), move: [0, 0, 0], ...rest });
const wrap = (body, cls) => (cls ? `<g class="${cls}">${body}</g>` : body);

/* ---------- piezas sencillas ---------- */
function box(name, [x0, y0, z0], [x1, y1, z1], { cls = "bal-paint", r = 0.4, steps = 2, bevel = 0, extra = "", inner = "", owner = name, ground } = {}) {
  const plan = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r };
  const sh = record(A.slab(plan, z0, z1 - z0, { name, owner, ...(ground ? { ground } : {}) }, steps));
  put(name, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], wrap(S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone: "mid", inner }) + extra, cls), [sh]);
  return sh;
}
// prisma en un marco cualquiera (sección en u, v; a lo largo de a)
function fp(name, F, poly, s0, s1, { cls = "bal-paint", extra = "", cap = "auto", owner = name, ref = null, ground, skip = null, cut } = {}) {
  const sh = record(A.prism(F, poly, s0, s1, { name, owner, ...(ground ? { ground } : {}), ...(cut ? { cut } : {}) }));
  const cu = poly.reduce((q, p) => q + p[0], 0) / poly.length, cv = poly.reduce((q, p) => q + p[1], 0) / poly.length;
  const centre = ref || G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cu)), G.mul3(F.v, cv));
  put(name, centre, X.prismSvg(C, poly, s0, s1, { F, tone: "mid", cls, cap, skip }) + extra, [sh]);
  return sh;
}
const ngon = (r, m, ph = 0) => Array.from({ length: m }, (_, i) => { const t = (TAU * i) / m + ph; return [r * Math.cos(t), r * Math.sin(t)]; });
// un cilindro corto (perno, brida, unión): prisma de sección circular, o de n lados
function disc(name, F, s0, s1, r, { cls = "bal-cast", extra = "", owner = name, n = 0, ph = 0, cut, cap = "auto", ground } = {}) {
  const m = n || Math.max(16, Math.min(72, Math.round((r * KS) / 0.8))), a = Math.min(s0, s1), b = Math.max(s0, s1);
  const sh = record(n && n < 12 ? A.prism(F, ngon(r, n, ph), a, b, { name, owner }) : A.disc(F, a, b, r, { name, owner, ...(cut ? { cut } : {}), ...(ground ? { ground } : {}) }));
  put(name, G.add3(F.o, G.mul3(F.a, (a + b) / 2)), X.prismSvg(C, ngon(r, m, ph), a, b, { F, tone: "mid", cls, cap }) + extra, [sh]);
  return sh;
}
function turned(name, F, profile, { cls = "bal-cast", extra = "", owner = name, inner = "", cut, rims } = {}) {
  const sh = record(A.solid(F, profile, { name, owner, ...(cut ? { cut } : {}) }));
  put(name, G.add3(F.o, G.mul3(F.a, (profile[0][0] + profile[profile.length - 1][0]) / 2)), wrap(S(G.solidOf(profile, F, P, { bevel: 0, ...(rims ? { rims } : {}) }), { tone: "mid", inner }) + extra, cls), [sh]);
  return sh;
}
// un cilindro (cuello, bonete) de radio a a lo largo de F.a, desde la superficie curva (start(ángulo)) hasta la cara
// plana en s = h; se registra como disco cortado por sus anfitriones
function saddle(name, F, a, start, h, { owner = name, cls = "bal-cast", extra = "", hosts = [], ref = null, below = 0.05 } = {}) {
  const low = Math.min(...Array.from({ length: 72 }, (_, i) => start((i / 72) * TAU)));
  put(name, ref ?? G.add3(F.o, G.mul3(F.a, (low + h) / 2)), wrap(S(G.saddleOf(F, a, start, h, P), { tone: "mid" }) + extra, cls), [record(A.disc(F, low - below, h, a, { name, owner, seated: true, cut: hosts }))]);
}
function tubeItems(name, route, r, { cls = "bal-ss", owner = name, gaps = [], ends = [true, true], free = [false, false], maxLength = 160, limp } = {}) {
  R_.route(name, route.map((q) => q.map((v) => v * U)), r * U, { owner, gaps: gaps.map(([a, b]) => [a * U, b * U]), ends, free, piece: "frame", move: [0, 0, 0], ride: "frame", ...(limp ? { limp } : {}) });
  tubePieces(route, r, P, { maxLength, spacing: Math.max(3, Math.min(20, r * 0.5)), gaps, caps: true, breaks: [] }).forEach((part, index) => {
    R_.put({ piece: "frame", ride: "frame", at: part.mid.map((v) => v * U), svg: wrap(tubeSvg(part, { tone: "mid" }), cls), move: [0, 0, 0], name: `${name}:${index}`, route: name, chunk: index, shapes: [cm(A.tube(part.points, part.radii))] });
  });
}
function pipe(name, control, r = R1, { rad = null, ...opts } = {}) {
  const line = control.length > 2 ? G.fillet(control, rad ?? 42, 14, { P, tube: r }) : control;
  tubeItems(name, line, r, opts);
  return line;
}
const FZ = (x = 0, y = 0, z = 0) => ({ o: [x, y, z], a: ZD, u: XD, v: YD });
const FAX = (c, a) => { const u = G.unit3(Math.abs(a[2]) > 0.9 ? XD : G.cross3(ZD, a)); return { o: c, a, u, v: G.cross3(a, u) }; };   // un marco a lo largo de a
const HX = (a) => (Math.abs(a[2]) > 0.9 ? 0.35 : PI / 6);
const rect = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
const radial = (phi) => [Math.cos(phi * D2R), Math.sin(phi * D2R), 0];

/* ====================================================================
   el barrido (de la columna al vacío): una sección (s, r) que gira alrededor de un eje, cara por cara, de atrás hacia
   adelante; cada arista se dibuja con la cara visible que va después
   ==================================================================== */
const keyOfN = (n) => { const b = BAND(G.dot3(n, L3)); return b >= 4 ? `<path class="iso-top" d="D"/>` : `<path class="iso-shade" data-shade="${b}" d="D"/>`; };
function sweepSvg({ F, profile, a0, a1, steps = 0, smooth = [], skip = [], cls = "bal-ss", tone = "mid", noEdge = [], adentro = null }) {
  const m = profile.length, n = steps || Math.max(2, Math.ceil(Math.abs(a1 - a0) / (5 * D2R)));
  const pt = (phi, s, r) => G.add3(G.add3(F.o, G.mul3(F.a, s)), G.add3(G.mul3(F.u, r * Math.cos(phi)), G.mul3(F.v, r * Math.sin(phi))));
  const phis = Array.from({ length: n + 1 }, (_, i) => a0 + ((a1 - a0) * i) / n);
  const Pg = phis.map((phi) => profile.map(([s, r]) => pt(phi, s, r)));
  const faces = [], fid = (i, j) => i * m + j;
  let area2 = 0; for (let j = 0; j < m; j++) { const [s1, r1] = profile[j], [s2, r2] = profile[(j + 1) % m]; area2 += s1 * r2 - s2 * r1; }
  const wind = area2 > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    if (skip.includes(j)) { faces.push(null); continue; }
    const j2 = (j + 1) % m, q = [Pg[i][j], Pg[i + 1][j], Pg[i + 1][j2], Pg[i][j2]];
    const cen = q.reduce((a, b) => G.add3(a, b), [0, 0, 0]).map((v) => v / 4), pm = (phis[i] + phis[i + 1]) / 2;
    const ds = profile[j2][0] - profile[j][0], dr = profile[j2][1] - profile[j][1];
    if (Math.hypot(ds, dr) < 1e-9 || (profile[j][1] < 1e-9 && profile[j2][1] < 1e-9)) { faces.push(null); continue; }
    let nn = G.add3(G.mul3(F.a, wind * dr), G.mul3(G.add3(G.mul3(F.u, Math.cos(pm)), G.mul3(F.v, Math.sin(pm))), -wind * ds));
    if (G.len3(nn) < 1e-9) { faces.push(null); continue; }
    nn = G.unit3(nn);
    const rad = G.add3(G.mul3(F.u, Math.cos(pm)), G.mul3(F.v, Math.sin(pm)));
    faces.push({ i, j, q, n: nn, vis: G.dot3(nn, V3) > 1e-6, d: G.dot3(cen, V3), adentro: adentro !== null && G.dot3(nn, rad) < -0.05 });
  }
  const vis = (f) => !!(f && f.vis);
  const paint = faces.filter(vis).sort((p, q) => p.d - q.d);
  const rank = new Map(paint.map((f, r) => [f, r])), edges = new Map(paint.map((f) => [f, []]));
  const later = (a, b) => (!vis(a) ? b : !vis(b) ? a : rank.get(a) > rank.get(b) ? a : b);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    if (noEdge.includes(j)) continue;
    const fa = faces[fid(i, (j - 1 + m) % m)], fb = faces[fid(i, j)], corner = !smooth.includes(j);
    if (vis(fa) !== vis(fb) || (corner && vis(fa) && vis(fb))) edges.get(later(fa, fb)).push([Pg[i][j], Pg[i + 1][j]]);
  }
  for (let i = 1; i < n; i++) for (let j = 0; j < m; j++) {
    const fa = faces[fid(i - 1, j)], fb = faces[fid(i, j)];
    if (vis(fa) !== vis(fb)) edges.get(later(fa, fb)).push([Pg[i][j], Pg[i][(j + 1) % m]]);
  }
  const out = [];
  let runKey = null, runD = [], runE = [];
  const flush = () => { if (runKey !== null) out.push(`<g class="iso-solid ${cls}" data-seamless="">` + runKey.replace("D", runD.join("")) + (runE.length ? `<path class="iso-line iso-edge" data-tone="${tone}" d="${runE.join("")}"/>` : "") + "</g>"); runKey = null; runD = []; runE = []; };
  for (const f of paint) {
    const key = f.adentro ? `<path class="iso-shade" data-shade="${adentro}" d="D"/>` : keyOfN(f.n);
    if (key !== runKey) { flush(); runKey = key; }
    runD.push(pth1(f.q.map(pr)));
    for (const [p, q] of edges.get(f)) { const a = pr(p), b = pr(q); runE.push("M" + r10(a[0]) + " " + r10(a[1]) + "L" + r10(b[0]) + " " + r10(b[1])); }
  }
  flush();
  return out.join("");
}
/* los cortes del audit: semiespacios y cuñas */
const BIG = 30000;
const halfSpaceAt = (n, o) => { n = G.unit3(n); const p = G.unit3(Math.abs(n[2]) < 0.9 ? G.cross3(ZD, n) : G.cross3(XD, n)); return A.orientedBox(G.add3(o, G.mul3(n, BIG)), [n, p, G.cross3(n, p)], [BIG, BIG, BIG], { name: "corte" }); };
const wedgeCutsF = (F, a0, a1) => { const p0 = a0 * D2R, p1 = a1 * D2R; return [halfSpaceAt(G.sub3(G.mul3(F.u, Math.sin(p0)), G.mul3(F.v, Math.cos(p0))), F.o), halfSpaceAt(G.add3(G.mul3(F.u, -Math.sin(p1)), G.mul3(F.v, Math.cos(p1))), F.o)]; };
const SECT = [[180, 215], [215, 300], [300, 360]];
/* una pieza de revolución alrededor del eje del separador, en su mitad de atrás del corte (φ ∈ [180°, 360°] en FS, con
   u hacia la derecha del lector y v hacia él): prof en (r, z) */
function rev(name, F, prof, { cls = "bal-ss", owner = name, sectors = SECT, skip = [], smooth = [], extras = null, noEdge = [], adentro = null, ground } = {}) {
  const profile = prof.map(([r, z]) => [z, r]);
  const rmax = Math.max(...prof.map((q) => q[0])), zc = prof.reduce((q, p) => q + p[1], 0) / prof.length;
  for (const [a0, a1] of sectors) {
    const svg = sweepSvg({ F, profile, a0: a0 * D2R, a1: a1 * D2R, cls, skip, smooth, steps: Math.max(4, Math.round((a1 - a0) / 6)), noEdge, adentro }) + (extras ? extras(a0, a1) : "");
    const sh = record(A.lathe(F, profile, { name: `${name}.${a0}`, owner, cut: wedgeCutsF(F, a0, a1), ...(ground ? { ground } : {}) }));
    const am = ((a0 + a1) / 2) * D2R, rr = rmax * 0.8;
    put(`${name}.${a0}`, G.add3(G.add3(F.o, [0, 0, zc]), G.add3(G.mul3(F.u, rr * Math.cos(am)), G.mul3(F.v, rr * Math.sin(am)))), svg, [sh]);
  }
}
// una cara del corte del separador: polígono en (u, z) en el plano v = 0
function cap(name, F, polyUZ, { cls = "bal-xcut", owner = name, extra = "", v0 = 0, body = null } = {}) {
  const at3 = ([u, z]) => G.add3(G.add3(F.o, [0, 0, z]), G.add3(G.mul3(F.u, u), G.mul3(F.v, v0)));
  const FP = { o: F.o, a: F.v, u: F.u, v: ZD }, d = pth1(polyUZ.map((p) => pr(at3(p))));
  const ccw = polyUZ.reduce((q, p, i) => { const n = polyUZ[(i + 1) % polyUZ.length]; return q + p[0] * n[1] - n[0] * p[1]; }, 0) > 0;
  const sh = record(A.prism(FP, ccw ? polyUZ : polyUZ.slice().reverse(), v0 - 0.3, v0, { name, owner }));
  put(name, at3([polyUZ.reduce((q, p) => q + p[0], 0) / polyUZ.length, polyUZ.reduce((q, p) => q + p[1], 0) / polyUZ.length]),
    (body ? body(d) : `<g class="iso-solid ${cls}"><path class="iso-shade" data-shade="0" d="${d}"/><path class="iso-line iso-edge" data-tone="mid" d="${d}"/></g>`) + extra, [sh]);
}
function vert(name, F, prof, { cutCls = "bal-xcut", ...opts } = {}) {
  rev(name, F, prof, opts);
  for (const [s, t] of [[1, "der"], [-1, "izq"]]) cap(`${name}.corte.${t}`, F, prof.map(([r, z]) => [s * r, z]), { cls: cutCls, owner: opts.owner ?? name });
}
const ringRZ = (r0, r1, z0, z1) => [[r0, z0], [r1, z0], [r1, z1], [r0, z1]];
const ell = (R, h, zc, sg) => (r) => zc + sg * h * Math.sqrt(Math.max(0, 1 - (r / R) ** 2));
const smoothIdx = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);

/* ---------- accesorios de la tubería ---------- */
// una unión: dos collares y el hexágono en el medio, de s0 a s0 + L
function union(name, F, s0, L, r = R1, { owner = name, cls = "bal-cast" } = {}) {
  const a = L * 0.24;
  disc(`${name}.a`, F, s0, s0 + a, r * 1.32, { owner, cls });
  disc(`${name}.hex`, F, s0 + a, s0 + L - a, r * 1.72, { owner, cls, n: 6, ph: HX(F.a) });
  disc(`${name}.b`, F, s0 + L - a, s0 + L, r * 1.32, { owner, cls });
  return s0 + L;
}
// una te: la esfera del cuerpo y un collar por cada boca (dirs); devuelve la distancia a la cara de cada boca
function tee(name, c, dirs, { owner = name, cls = "bal-ss", Rb = 16+R1, rc = 22, L = 34, rcs = [] } = {}) {
  const bocas = dirs.map((d, i) => { const r = rcs[i] ?? rc, F = FAX(c, d), s0 = Math.sqrt(Rb * Rb - r * r) - 0.2; return { F, s0, r, toward: G.dot3(d, V3), sh: record(A.disc(F, s0, L, r, { name: `${name}.b${i}`, owner })) }; });
  const boca = ({ F, s0, r }) => X.prismSvg(C, ngon(r, 28), s0, L, { F, tone: "mid", cls });
  bocas.sort((p, q) => p.toward - q.toward);
  put(name, c, bocas.filter((q) => q.toward < 0).map(boca).join("") + wrap(S(G.sphereOf(c, Rb, P), { tone: "mid" }), cls) + bocas.filter((q) => q.toward >= 0).map(boca).join(""),
    [record(A.ball(c, Rb, { name, owner })), ...bocas.map((q) => q.sh)]);
  return L;
}
// el cuerpo de una válvula en línea: dos extremos hexagonales y la panza, a lo largo de F.a, centrado en F.o
function valveBody(name, F, half, re, rm, { owner, cls }) {
  const h = 13;
  disc(`${name}.e0`, F, -half, -half + h, re, { owner, cls, n: 6, ph: HX(F.a) });
  const N = 12, sb = half - h, rn = re * 0.84;
  const prof = Array.from({ length: N + 1 }, (_, i) => { const s = -sb + (2 * sb * i) / N; return [s, rn + (rm - rn) * Math.cos((s / sb) * (PI / 2)), i > 0 && i < N ? 1 : 0]; });
  turned(`${name}.body`, F, prof, { owner, cls });
  disc(`${name}.e1`, F, half - h, half, re, { owner, cls, n: 6, ph: HX(F.a) });
  const rBody = (s) => rn + (rm - rn) * Math.max(0, Math.cos((s / sb) * (PI / 2)));
  return { rBody, host: A.solid(F, prof.map(([s, r]) => [s, r])) };
}
// un manómetro: la caja a lo largo de axis, la esfera blanca con sus marcas y la aguja
function gauge(name, c, axis, R, { owner = name, t = 16, needle = 0.5 } = {}) {
  const F = FAX(c, axis), uu = G.unit3(G.cross3(axis, ZD)), vv = ZD;
  const on = (r, a, ds = 0.3) => G.add3(G.add3(c, G.mul3(axis, t + ds)), G.add3(G.mul3(uu, r * Math.cos(a)), G.mul3(vv, r * Math.sin(a))));
  const ring = Array.from({ length: 40 }, (_, i) => on(R - 3.5, (TAU * i) / 40)), a0 = 1.25 * PI, a1 = -0.25 * PI;
  let ticks = ""; for (let q = 0; q <= 8; q++) { const a = a0 + ((a1 - a0) * q) / 8; ticks += path3([on(R - 3.5, a, 0.4), on(R - 9.5, a, 0.4)]); }
  const an = a0 + (a1 - a0) * needle;
  const face = `<path class="bal-dial" d="${pth1(ring.map(pr))}"/>` + Ln(path3(ring, true), { tone: "lo" }) + Ln(ticks, { tone: "lo" }) + Ln(path3([on(0, 0, 0.5), on(R - 11, an, 0.5)]), { tone: "hi", free: true }) + Dots([at(on(0, 0, 0.6))], { size: 0.9, tone: "hi" });
  disc(name, F, 0, t, R, { owner, cls: "bal-cast", extra: face });
}
// una flecha de flujo por los puntos ctl: «agua», azul (el aire que lleva agua); «aire», blanca con borde (el aire seco)
function arrow(name, ctl, kind, { w = 4.6, h = 9.5, r = 9 } = {}) {
  const smooth = (c, n = 20) => { const out = []; for (let i = 0; i < c.length - 1; i++) { const p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(c.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map((q) => 0.5 * (2 * p1[q] + (-p0[q] + p2[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * t3))); } } out.push(c[c.length - 1]); return out; };
  const pts = ctl.length > 2 ? smooth(ctl) : [ctl[0], G.lerp3(ctl[0], ctl[1], 0.5), ctl[1]];
  const sc = pts.map(at), n = sc.length, b = sc[n - 1], a = sc[Math.max(0, n - 4)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  const bs = [b[0] - ux * h, b[1] - uy * h], keep = sc.filter((p) => (p[0] - b[0]) * ux + (p[1] - b[1]) * uy < -h + 0.5);
  const line = keep.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "L" + r10(bs[0]) + " " + r10(bs[1]);
  const head = `M${r10(b[0])} ${r10(b[1])}L${r10(bs[0] - uy * w)} ${r10(bs[1] + ux * w)}L${r10(bs[0] + uy * w)} ${r10(bs[1] - ux * w)}Z`;
  const c = `bal-${kind}`;
  put(name, pts[Math.floor(pts.length / 2)], `<path class="${c}-o" d="${line}"/><path class="${c}" d="${line}"/><path class="${c}-p" d="${head}"/>`, [A.tube(pts, r), A.ball(b === undefined ? pts[0] : pts[pts.length - 1], w / KS)]);
}

const FXL = (y, z) => ({ o: [0, y, z], a: XD, u: YD, v: ZD });    // a lo largo de x, por (y, z)
const boltDots = (F, s, d, n = d.nb, phase = PI / 4) => Dots(G.dotsOf(F, s, d.bc, n, P, { all: true, phase }), { size: 0.45 });
// un par de bridas DN d a lo largo de F.a, desde s: devuelve dónde termina
function flanges(name, F, s, d, { a = name, b = name, clsA = "bal-cast", clsB = "bal-ss" } = {}) {
  disc(`${name}.f0`, F, s, s + d.ft, d.fl, { owner: a, cls: clsA, extra: boltDots(F, s + d.ft, d) });
  disc(`${name}.f1`, F, s + d.ft, s + 2 * d.ft, d.fl, { owner: b, cls: clsB, extra: boltDots(F, s + 2 * d.ft, d) });
  return s + 2 * d.ft;
}
// una válvula de bola roscada, centrada en c a lo largo de axis, con la palanca a lo largo de la línea
function ballValve(name, c, axis, { stem = ZD, half = 40, lever = 78, sg = 1 } = {}) {
  const F = FAX(c, axis), { rBody, host } = valveBody(name, F, half, 23, 28, { owner: name, cls: "bal-cast" });
  const FB = { o: c, a: stem, u: G.unit3(G.cross3(axis, stem)), v: axis }, rb = 10;
  saddle(`${name}.cuello`, FB, rb, (t) => Math.sqrt(Math.max(0, rBody(rb * Math.sin(t)) ** 2 - (rb * Math.cos(t)) ** 2)) - 0.4, 38, { owner: name, cls: "bal-cast", hosts: [host] });
  const FL = { o: G.add3(c, G.mul3(stem, 38)), a: G.mul3(axis, sg), u: stem, v: G.unit3(G.cross3(G.mul3(axis, sg), stem)) };
  fp(`${name}.palanca`, FL, [[0, -8], [6, -8], [6, 8], [0, 8]], -10, lever, { owner: name, cls: "bal-yel" });
  return half;
}

/* ====================================================================
   1 · el patín: cuatro canales y la lámina; el banco del tren motor, dos canales a lo largo
   ==================================================================== */
const PT = BAL.patin, BC = BAL.banco, FX0 = FXL(0, 0), ZB = ZDK + BC.h;
if (!DET) {
  [[PT.y1, 1], [PT.y0, -1]].forEach(([y0, sg], i) => {
    const yi = y0 - sg * PT.b, w = y0 - sg * PT.tw;
    const sec = [[y0, 0], [yi, 0], [yi, PT.tf], [w, PT.tf], [w, PT.h - PT.tf], [yi, PT.h - PT.tf], [yi, PT.h], [y0, PT.h]];
    fp(`patin.canal${i}`, FX0, sg > 0 ? sec : sec.slice().reverse(), PT.x0, PT.x1, { ground: true, owner: "patin" });
  });
  [PT.x0, PT.x1 - PT.b].forEach((x0, i) => box(`patin.extremo${i}`, [x0, PT.y0 + PT.b, 0], [x0 + PT.b, PT.y1 - PT.b, PT.h], { ground: true, owner: "patin" }));
  box("patin.lamina", [PT.x0, PT.y0, PT.h], [PT.x1, PT.y1, ZDK], { r: 2, ground: true, owner: "patin" });
  for (const sg of [-1, 1]) {
    const y0 = YA + sg * BC.y, yi = y0 - sg * BC.b, w = y0 - sg * 6, z0 = ZDK, z1 = ZB, tf = 8;
    const sec = [[y0, z0], [yi, z0], [yi, z0 + tf], [w, z0 + tf], [w, z1 - tf], [yi, z1 - tf], [yi, z1], [y0, z1]];
    fp(`banco.canal${sg}`, FX0, sg > 0 ? sec : sec.slice().reverse(), BC.x0, BC.x1, { owner: "banco" });
  }
  ANCH.PATIN = [-420, PT.y1, PT.h * 0.5];
}

/* ====================================================================
   2 · el motor sobre sus dos calzos, el acople bajo su guarda
   ==================================================================== */
const MO = BAL.motor, FM = FXL(YA, ZA), zPata = ZA - MO.altura;
if (!DET) {
  MO.feet.forEach((xf, i) => {
    box(`motor.calzo${i}`, [xf - 48, YA - BC.y, ZB], [xf + 48, YA + BC.y, zPata], { owner: "banco", r: 2 });
    for (const sy of [-1, 1]) {
      const y0 = 66, y1 = 112, sec = [[sy * y0, zPata], [sy * y1, zPata]];
      for (let q = 0; q <= 8; q++) { const y = y1 - ((y1 - y0) * q) / 8; sec.push([sy * y, ZA - Math.sqrt((MO.R + 0.5) ** 2 - y * y)]); }
      fp(`motor.pata${i}${sy}`, FXL(YA, 0), sy > 0 ? sec : sec.slice().reverse(), xf - 32, xf + 32, { owner: "motor", cls: "bal-motor" });
    }
  });
  let fins = "";
  for (let q = 0; q < 36; q++) { const t = (q / 36) * TAU, n3 = [0, Math.cos(t), Math.sin(t)]; if (G.dot3(n3, V3) < 0.1 || Math.sin(t) < -0.5) continue; fins += path3([[MO.x0 + 6, YA + (MO.R + 0.4) * Math.cos(t), ZA + (MO.R + 0.4) * Math.sin(t)], [MO.x1 - 6, YA + (MO.R + 0.4) * Math.cos(t), ZA + (MO.R + 0.4) * Math.sin(t)]]); }
  turned("motor.cubierta", FM, [[MO.cowl, 96], [MO.cowl + 10, 122], [MO.x0, 122]], { owner: "motor", cls: "bal-motor" });
  disc("motor.cuerpo", FM, MO.x0, MO.x1, MO.R, { owner: "motor", cls: "bal-motor", extra: Ln(fins, { tone: "faint" }) });
  disc("motor.tapa", FM, MO.x1, MO.de, 104, { owner: "motor", cls: "bal-motor", extra: Dots(G.dotsOf(FM, MO.de, 92, 8, P), { size: 0.45 }) });
  disc("motor.eje", FM, MO.de, BAL.cpl.m[0], 19, { owner: "motor", cls: "bal-ss" });
  const xb = -255;
  { const zc = ZA + MO.R + 62, sec = [[58, zc], [-58, zc]]; for (let q = 0; q <= 12; q++) { const y = -58 + (116 * q) / 12; sec.push([y, ZA + Math.sqrt((MO.R + 0.5) ** 2 - y * y)]); }
    fp("motor.caja", FXL(YA, 0), sec, xb - 66, xb + 66, { owner: "motor", cls: "bal-motor", extra: Ln(path3([[xb - 66, YA + 58.4, zc - 9], [xb + 66, YA + 58.4, zc - 9], [xb + 66.4, YA - 58, zc - 9]]), { tone: "lo" }) }); }
  disc("motor.prensa", FAX([xb, YA + 58, ZA + MO.R + 28], YD), 0, 20, 14, { owner: "motor", cls: "bal-cast" });
  {
    const a0 = 4 * D2R, a1 = 34 * D2R, x0 = -225, x1 = -120, arc = (r, f, g, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = f + ((g - f) * i) / n; return [r * Math.cos(t), r * Math.sin(t)]; });
    let rules = ""; for (const f of [0.28, 0.5, 0.72]) { const a = a0 + (a1 - a0) * f; rules += path3([[x0 + 12, YA + (MO.R + 2.3) * Math.cos(a), ZA + (MO.R + 2.3) * Math.sin(a)], [x1 - 12, YA + (MO.R + 2.3) * Math.cos(a), ZA + (MO.R + 2.3) * Math.sin(a)]]); }
    fp("motor.placa", FM, [...arc(MO.R + 0.4, a0, a1), ...arc(MO.R + 2, a1, a0)], x0, x1, { owner: "motor", cls: "bal-ss", extra: Ln(rules, { tone: "lo", free: true }) });
  }
  ANCH.MOTOR = [-395, YA + MO.R * Math.cos(40 * D2R), ZA + MO.R * Math.sin(40 * D2R)];
  // el acople, dentro de la guarda: una cubierta de lámina perforada, atornillada al banco
  const CP = BAL.cpl, [g0, g1] = CP.guarda, Rg = 58, Ri = 55, n = 14;
  disc("acople.motor", FM, CP.m[0], CP.m[1], CP.R, { owner: "acople", cls: "bal-cast" });
  disc("acople.elemento", FM, CP.m[1], CP.b[0], CP.R + 3, { owner: "acople", cls: "bal-cauc" });
  disc("acople.bomba", FM, CP.b[0], CP.b[1], CP.R, { owner: "acople", cls: "bal-cast" });
  const zp = ZB - ZA, arc = (r, f, g) => Array.from({ length: n + 1 }, (_, i) => { const t = f + ((g - f) * i) / n; return [r * Math.cos(t), r * Math.sin(t)]; });
  const holes = [];
  for (let x = g0 + 10; x <= g1 - 8; x += 12) { for (let a = 0; a <= 150; a += 12) { const t = a * D2R; if (Math.cos(t) * V3[1] + Math.sin(t) * V3[2] > 0.12) holes.push(at([x, YA + (Rg + 0.4) * Math.cos(t), ZA + (Rg + 0.4) * Math.sin(t)])); } for (let z = zp + 26; z < -6; z += 12) holes.push(at([x, YA + Rg + 0.4, ZA + z])); }
  // en dos mitades: la de atrás va antes que el acople y la de adelante, después
  fp("guarda.atras", FM, [...arc(Rg, PI / 2, PI), [-Rg, zp], [-Ri, zp], ...arc(Ri, PI, PI / 2)], g0, g1, { owner: "guarda", cls: "bal-yel" });
  fp("guarda.frente", FM, [[Rg, zp], ...arc(Rg, 0, PI / 2), ...arc(Ri, PI / 2, 0), [Ri, zp]], g0, g1, { owner: "guarda", cls: "bal-yel", extra: Dots(holes, { size: 0.42 }) });
  for (const sg of [-1, 1]) box(`guarda.ala${sg}`, [g0, YA + sg * (sg > 0 ? Rg : BC.y), ZB], [g1, YA + sg * (sg > 0 ? BC.y : Rg), ZB + 4], { owner: "guarda", cls: "bal-yel" });
  ANCH.GUARDA = [(g0 + g1) / 2, YA + Rg * 0.6, ZA + Rg * 0.8];
}

/* ====================================================================
   3 · la bomba: la caja de cojinetes, el cabezal con sus boquillas, la placa de lumbreras y la carcasa cortada, con el
   rotor, el anillo de agua y las celdas
   ==================================================================== */
const FCB = FXL(YA, ZC), BX = BAL.x, CB = BAL.cas, RCB = 148;      // el cabezal va centrado en la carcasa
/* la cara del corte se escribe en (u, w), desde el centro del rotor: u hacia la derecha del lector (−y), w hacia arriba */
const en = (x, [u, w]) => [x, YA - u, ZA + w];
const pol = (r, f) => [-r * Math.sin(f * D2R), r * Math.cos(f * D2R)];   // φ desde arriba, en el sentido del giro
const medio = (r) => (RO.t / (2 * r)) / D2R;
const lado = (f0, s) => (r) => f0 + curva(r) + s * medio(r);        // el ángulo de un lado del álabe a un radio r
// donde el lado de un álabe encuentra el agua
function borde(ang) { let a = RO.Rh, b = RO.R; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (rg(ang(m)) > m) a = m; else b = m; } return a; }
function bombaSvg() {
  const paso = 360 / RO.n, F0 = BAL.fase, xF = XC, xP = BX.placa[1], nr = DET ? 12 : 7, out = [];
  const [ru, rw] = [[0, 0], [0, -BAL.e]];                          // los centros del rotor y de la carcasa
  const circ = (r, c, n) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((TAU * i) / n), c[1] + r * Math.sin((TAU * i) / n)]);
  const plano = (pts, x = xF) => pth1(pts.map((p) => pr(en(x, p))));
  const nC = DET ? 120 : 72;
  /* las lumbreras, en la placa: de un borde al otro, entre el cubo y el agua */
  const lumbrera = ([f0, f1]) => {
    const LU = BAL.lumb, N = 40, dentro = [], fuera = [], ext = (f) => { let r = RO.Rh; for (let i = 0; i < 30; i++) r = Math.max(RO.Rh + LU.hub + 0.4, rg(f + curva(r)) - LU.agua); return r; };
    for (let i = 0; i <= N; i++) { const f = f0 + ((f1 - f0) * i) / N, re = ext(f), rh = RO.Rh + LU.hub; dentro.push(pol(rh, f + curva(rh))); fuera.push(pol(re, f + curva(re))); }
    const borde = (f) => { const re = ext(f), rh = RO.Rh + LU.hub; return Array.from({ length: 7 }, (_, i) => { const r = rh + ((re - rh) * (i + 1)) / 8; return pol(r, f + curva(r)); }); };
    return [...dentro, ...borde(f1), ...fuera.slice().reverse(), ...borde(f0).reverse()];
  };
  const suc = lumbrera(BAL.lumb.suc), des = lumbrera(BAL.lumb.des);
  const defs = [], celdas = [];
  for (let i = 0; i < RO.n; i++) {
    const a = lado(F0 + i * paso, 1), b = lado(F0 + (i + 1) * paso, -1), ra = borde(a), rb = borde(b);
    if (Math.max(ra, rb) - RO.Rh < 0.35) continue;
    const pts = [], tipo = [];
    const add = (p, t) => { pts.push(p); tipo.push(t); };           // tipo: el del borde que sale de este punto
    const nh = 5, fa = a(RO.Rh), fb = b(RO.Rh), ga = a(ra), gb = b(rb), nw = 8;
    for (let q = 0; q < nh; q++) add(pol(RO.Rh, fa + ((fb - fa) * q) / nh), "cubo");
    for (let q = 0; q < nr; q++) { const r = RO.Rh + ((rb - RO.Rh) * q) / nr; add(pol(r, b(r)), "alabe"); }
    for (let q = 0; q < nw; q++) { const g = gb + ((ga - gb) * q) / nw; add(pol(Math.max(RO.Rh, rg(g)), g), "agua"); }
    for (let q = 0; q < nr; q++) { const r = ra + ((RO.Rh - ra) * q) / nr; add(pol(r, a(r)), "alabe"); }
    const id = `bal${DET ? "D" : "C"}${i}`, boca = plano(pts);
    defs.push(`<clipPath id="${id}"><path d="${boca}"/></clipPath>`);
    let g = `<path class="bal-fondo" d="${boca}"/>`;
    // de esta celda solo se ve una lumbrera
    const f = F0 + (i + 0.5) * paso, cerca = (q) => q[0] - paso < f && f < q[1] + paso;
    if (cerca(BAL.lumb.suc)) g += `<path class="bal-lumbrera" d="${plano(suc, xP + 0.2)}"/>`;
    if (cerca(BAL.lumb.des)) g += `<path class="bal-lumbrera" d="${plano(des, xP + 0.2)}"/>`;
    // las paredes de la celda, del corte a la placa: el cubo, los álabes y el agua que miran al lector
    const w = [], n = pts.length;
    for (let j = 0; j < n; j++) {
      const p = pts[j], q = pts[(j + 1) % n], du = q[0] - p[0], dw = q[1] - p[1], l = Math.hypot(du, dw);
      if (l < 1e-6) continue;
      const nn = [0, -dw / l, -du / l];                             // hacia adentro de la celda (el contorno va en el sentido de las agujas)
      if (G.dot3(nn, V3) <= 1e-6) continue;
      const m = en((xF + xP) / 2, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
      w.push({ d: G.dot3(m, V3), t: tipo[j], b: BAND(G.dot3(nn, L3)), path: pth1([pr(en(xF, p)), pr(en(xF, q)), pr(en(xP, q)), pr(en(xP, p))]) });
    }
    w.sort((p, q) => p.d - q.d);
    // los tramos seguidos del mismo material y tono, en un solo trazo
    let clave = "", d = "";
    const cierra = () => { if (d) g += `<g class="iso-solid ${clave.split("|")[0]}"><path class="iso-shade" data-shade="${clave.split("|")[1]}" d="${d}"/></g>`; d = ""; };
    for (const c of w) { const q = `${c.t === "agua" ? "bal-pagua" : "bal-rotor"}|${Math.min(3, c.b)}`; if (q !== clave) { cierra(); clave = q; } d += c.path; }
    cierra();
    celdas.push(`<g clip-path="url(#${id})">${g}</g>`);
  }
  out.push(`<defs>${defs.join("")}</defs>`, ...celdas);
  // la cara del corte: el agua (con el agujero del gas), la carcasa, los álabes, el cubo y el eje
  const bore = circ(BAL.rc, rw, nC), sup = circ(BAL.ri, rw, nC), exter = circ(BAL.ro, rw, nC);
  out.push(`<path class="bal-agua-x" fill-rule="evenodd" d="${plano(bore)}${plano(sup)}"/>`);
  out.push(`<g class="iso-solid bal-xcast"><path class="iso-shade" data-shade="0" fill-rule="evenodd" d="${plano(exter)}${plano(bore)}"/><path class="iso-line iso-edge" data-tone="mid" d="${plano(exter)}${plano(bore)}"/></g>`);
  out.push(`<path class="bal-superficie" d="${plano(sup)}"/>`);
  // la flecha del giro, en el agua de abajo, donde el anillo es más grueso
  const al = [], hub = [];
  for (let i = 0; i < RO.n; i++) {
    const a = lado(F0 + i * paso, 1), b = lado(F0 + i * paso, -1), N = 10, L = [], T = [];
    for (let q = 0; q <= N; q++) { const r = RO.Rh - 1 + ((RO.R - RO.Rh + 1) * q) / N; T.push(pol(r, a(r))); L.push(pol(r, b(r))); }
    al.push(plano([...T, ...L.reverse()]));
  }
  hub.push(plano(circ(RO.Rh, ru, 60)));
  out.push(`<g class="iso-solid bal-xrot"><path class="iso-shade" data-shade="0" d="${al.join("")}"/><path class="iso-line iso-edge" data-tone="mid" d="${al.join("")}"/><path class="iso-shade" data-shade="0" d="${hub[0]}"/><path class="iso-line iso-edge" data-tone="mid" d="${hub[0]}"/></g>`);
  // se borra la línea entre cada álabe y el cubo: son una sola pieza
  out.push(`<g class="iso-solid bal-xrot"><path class="iso-shade" data-shade="0" d="${plano(circ(RO.Rh - 0.8, ru, 60))}"/></g>`);
  const eje = circ(RO.eje, ru, 40);
  out.push(`<g class="iso-solid bal-xcut"><path class="iso-shade" data-shade="0" d="${plano(eje)}"/><path class="iso-line iso-edge" data-tone="mid" d="${plano(eje)}"/></g>`);
  out.push(`<path class="bal-lumbrera" d="${plano([[-4.5, RO.eje - 4], [4.5, RO.eje - 4], [4.5, RO.eje + 4], [-4.5, RO.eje + 4]])}"/>`);
  {
    const rF = BAL.rc - 27, a0 = 148, a1 = 214, w = DET ? 5 : 3, hh = DET ? 11 : 6, N = 30, q = (f, r = rF) => { const p = pol(r, f); return pr(en(xF, [p[0], p[1] - BAL.e])); };
    const pts = Array.from({ length: N + 1 }, (_, i) => q(a0 + ((a1 - a0) * i) / N)), b = pts.at(-1), a = pts.at(-3), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    const tip = [b[0] + ux * hh, b[1] + uy * hh], line = pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("");
    out.push(`<path class="bal-giro-o" d="${line}"/><path class="bal-giro" d="${line}"/><path class="bal-giro-p" d="M${r10(tip[0])} ${r10(tip[1])}L${r10(b[0] - uy * w)} ${r10(b[1] + ux * w)}L${r10(b[0] + uy * w)} ${r10(b[1] - ux * w)}Z"/>`);
  }
  return out.join("");
}
{
  const own = "bomba", bolts = (s, n = 12, r = CB.brida - 8) => Dots(G.dotsOf(FCB, s, r, n, P, { all: true, phase: PI / 12 }), { size: DET ? 1.4 : 0.5 });
  if (!DET) {
    // la caja de cojinetes, con su sello, y el eje
    disc("bomba.eje", FM, BAL.cpl.b[1], BX.cojinete[0], 16, { owner: own, cls: "bal-ss" });
    const [c0, c1] = BX.cojinete, cm2 = c0 + 46;
    turned("bomba.cojinetes", FM, [[c0, 48], [c0 + 8, 54, 1], [cm2, 54]], { owner: own, cls: "bal-bomba" });
    turned("bomba.soporte", FM, [[cm2, 66], [cm2 + 14, 84], [c1, 96]], { owner: own, cls: "bal-bomba" });
  }
  // el cabezal, con las dos boquillas arriba: la de succión a la izquierda del lector y la de descarga a la derecha
  const host = [A.disc(FCB, BX.cabezal[0], BX.cabezal[1] - 10, RCB)];
  const boquilla = (n, sg) => { const y = YA + sg * BAL.boq.dy, Fv = { o: [BAL.boq.x, y, 0], a: ZD, u: XD, v: YD }, r = 37, h = BAL.boq.cara - D50.ft;
    const st = (t) => ZC + Math.sqrt(RCB * RCB - (sg * BAL.boq.dy + r * Math.sin(t)) ** 2) - 0.4, low = Math.min(...Array.from({ length: 72 }, (_, i) => st((i / 72) * TAU)));
    return { Fv, ref: [BAL.boq.x, y, (low + h) / 2], svg: wrap(S(G.saddleOf(Fv, r, st, h, P), { tone: "mid" }), "bal-bomba"), sh: record(A.disc(Fv, low - 0.05, h, r, { name: `boq.${n}`, owner: own, seated: true, cut: host })) }; };
  // (el círculo de detalle no las lleva: la brida las tapa) la boquilla de la descarga nace del otro lado de la cresta del cabezal, que le tapa el borde de atrás: van en una pieza
  const des = DET ? null : boquilla("descarga", -1), suc = DET ? null : boquilla("succion", 1), xc1 = BX.cabezal[1] - 10;
  put("bomba.cabezal", [(BX.cabezal[0] + xc1) / 2, YA, ZC], X.prismSvg(C, ngon(RCB, DET ? 96 : 60), BX.cabezal[0], xc1, { F: FCB, tone: "mid", cls: "bal-bomba" }) + (DET ? "" : des.svg),
    [record(A.disc(FCB, BX.cabezal[0], xc1, RCB, { name: "bomba.cabezal", owner: own })), ...(DET ? [] : [des.sh])]);
  if (!DET) put("boq.succion", suc.ref, suc.svg, [suc.sh]);
  disc("bomba.brida0", FCB, xc1, BX.cabezal[1], CB.brida, { owner: own, cls: "bal-bomba", ground: DET });
  if (!DET) for (const [n, q] of [["succion", suc], ["descarga", des]]) disc(`boq.${n}.brida`, q.Fv, BAL.boq.cara - D50.ft, BAL.boq.cara, D50.fl, { owner: own, cls: "bal-bomba", extra: boltDots(q.Fv, BAL.boq.cara, D50) });
  // la placa de lumbreras y la brida de la carcasa
  disc("bomba.placa", FCB, BX.placa[0], BX.placa[1], CB.brida, { owner: own, cls: "bal-placa" });
  disc("bomba.brida1", FCB, BX.brida[0], BX.brida[1], CB.brida, { owner: own, cls: "bal-bomba", extra: bolts(BX.brida[1]) });
  // la carcasa hasta el corte, con todo lo de adentro
  const nn = DET ? 120 : 72, casco = X.prismSvg(C, ngon(BAL.ro, nn), BX.brida[1], XC, { F: FCB, tone: "mid", cls: "bal-bomba", cap: "none" });
  put("bomba.corte", [(BX.brida[1] + XC) / 2, YA, ZC], casco + bombaSvg(), [record(A.disc(FCB, BX.brida[1], XC, BAL.ro, { name: "bomba.corte", owner: own }))]);
  if (!DET) {
    // la pata del cabezal, sobre el banco
    const y1 = 112, sec = [[-y1, ZB], [y1, ZB], [y1, ZB + 14], [70, ZB + 14]];
    for (let q = 0; q <= 14; q++) { const y = 70 - (140 * q) / 14; sec.push([y, ZC - Math.sqrt(RCB * RCB - y * y)]); }
    sec.push([-70, ZB + 14], [-y1, ZB + 14]);
    fp("bomba.pata", FXL(YA, 0), sec, 176, 246, { owner: own, cls: "bal-bomba", extra: Dots([at([211, YA + 98, ZB + 14.4])], { size: 0.6 }) });
  }
  ANCH.CARCASA = en(XC, [BAL.ro * Math.cos(-24 * D2R) - 5, BAL.ro * Math.sin(-24 * D2R) - BAL.e]);
  ANCH.CARCASA_A = en(XC, [(BAL.rc + 5) * Math.cos(100 * D2R), (BAL.rc + 5) * Math.sin(100 * D2R) - BAL.e]);
  ANCH.ANILLO = en(XC, pol(132, 125));
  ANCH.ANILLO_D = en(XC, pol(122, 226));
  ANCH.ANILLO_B = en(XC, pol(140, 176));
  ANCH.ROTOR = en(XC, pol(30, 330));
  ANCH.ROTOR_B = en(XC, pol(31, 215));
  { const f = 100, r = RO.Rh + 14; ANCH.LUMB_SUC = en(BX.placa[1], pol(r, f + curva(r))); }
  { const f = 128, r = RO.Rh + 20; ANCH.LUMB_SUC_B = en(BX.placa[1], pol(r, f + curva(r))); }
  { const f = 288, r = RO.Rh + 13; ANCH.LUMB_DES = en(BX.placa[1], pol(r, f + curva(r))); }
}

/* ====================================================================
   4 · la succión: el codo, el vacuómetro, la válvula de retención y la línea que llega, con su poste
   ==================================================================== */
const SU = BAL.suc, yS = YA + BAL.boq.dy, yD = YA - BAL.boq.dy, xN = BAL.boq.x, FXN = { o: [0, 0, 0], a: XN, u: YN, v: ZD };
if (!DET) {
  const own = "succion", Fv = FZ(xN, yS), FS = FXL(yS, SU.z), z0 = BAL.boq.cara, zf = z0 + D50.ft;
  disc("suc.brida", Fv, z0, zf, D50.fl, { owner: own, cls: "bal-ss", extra: boltDots(Fv, zf, D50) });
  // la válvula de retención, de clapeta: dos bridas, el cuerpo y la tapa atornillada de arriba
  const [v0, v1] = SU.xv, ft = D50.ft;
  pipe("suc.codo", [[xN, yS, zf], [xN, yS, SU.z], [v1 + ft, yS, SU.z]], D50.ro, { rad: 76 });
  disc("suc.b1", FS, v1, v1 + ft, D50.fl, { owner: own, cls: "bal-ss", extra: boltDots(FS, v1 + ft, D50) });
  disc("ret.b1", FS, v1 - ft, v1, D50.fl, { owner: "retencion", cls: "bal-cast" });
  disc("ret.b0", FS, v0, v0 + ft, D50.fl, { owner: "retencion", cls: "bal-cast", extra: boltDots(FS, v0 + ft, D50) });
  const s0 = v0 + ft, s1 = v1 - ft, vm = (s0 + s1) / 2, hf = (s1 - s0) / 2, r0 = 40, r1 = 66, rB = (s) => r0 + (r1 - r0) * Math.max(0, Math.cos(((s - vm) / hf) * (PI / 2)));
  const prof = Array.from({ length: 15 }, (_, i) => { const s = s0 + ((s1 - s0) * i) / 14; return [s, rB(s), i > 0 && i < 14 ? 1 : 0]; });
  turned("ret.cuerpo", FS, prof, { owner: "retencion", cls: "bal-cast" });
  const FB = { o: [vm, yS, SU.z], a: ZD, u: YD, v: XD }, rb = 46;
  saddle("ret.cuello", FB, rb, (t) => Math.sqrt(Math.max(0, rB(vm + rb * Math.sin(t)) ** 2 - (rb * Math.cos(t)) ** 2)) - 0.4, r1 + 14, { owner: "retencion", cls: "bal-cast", hosts: [A.solid(FS, prof.map(([s, r]) => [s, r]))] });
  const FT = FZ(vm, yS, SU.z);
  disc("ret.tapa", FT, r1 + 14, r1 + 30, rb + 13, { owner: "retencion", cls: "bal-cast", extra: Dots(G.dotsOf(FT, r1 + 30, rb + 5, 6, P, { all: true }), { size: 0.5 }) });
  ANCH.RETENCION = [vm + 6, yS, SU.z + r1 + 30];
  // el vacuómetro, en su toma, entre la retención y la bomba
  { const a = 12, xg = SU.xg, Fg = { o: [xg, yS, SU.z], a: ZD, u: YD, v: XD };
    saddle("vac.toma", Fg, a, (t) => Math.sqrt(D50.ro ** 2 - (a * Math.cos(t)) ** 2) - 0.4, D50.ro + 16, { owner: "suc.codo", cls: "bal-ss", hosts: [A.disc(FS, v1 + ft, xN - 80, D50.ro)] });
    const Fz = FZ(xg, yS, SU.z), za = D50.ro + 16;
    disc("vac.tubo", Fz, za, za + 34, 6.5, { owner: "vacuometro", cls: "bal-ss" });
    disc("vac.hex", Fz, za + 34, za + 46, 11, { owner: "vacuometro", cls: "bal-cast", n: 6 });
    const Rm = 44, cg = [xg - 8 * HV[0], yS - 8 * HV[1], SU.z + za + 46 + Rm - 2];
    gauge("vacuometro", cg, HV, Rm, { needle: 0.16 });
    ANCH.VACUOMETRO = G.add3(cg, [HV[0] * 16 + 10, HV[1] * 16 - 16, 26]); }
  // la línea que llega, con la brida donde se conecta, y el poste que la carga
  disc("suc.b0", FS, v0 - ft, v0, D50.fl, { owner: "suc2", cls: "bal-ss" });
  pipe("suc.llega", [[SU.x0 + ft, yS, SU.z], [v0 - ft, yS, SU.z]], D50.ro);
  disc("suc.b2", FS, SU.x0, SU.x0 + ft, D50.fl, { owner: "suc2", cls: "bal-ss", extra: boltDots(FS, SU.x0 + ft, D50) });
  // el poste que la carga, sobre el banco, y su abrazadera
  const xp = SU.post, h = 14, zs = SU.z - D50.ro - 16;
  box("poste.placa", [xp - 26, YA + BC.y - BC.b, ZB], [xp + 26, YA + BC.y, ZB + 8], { owner: "poste" });
  box("poste", [xp - h, yS - h, ZB + 8], [xp + h, yS + h, zs], { owner: "poste" });
  { const sec = [[-19, zs], [19, zs]]; for (let q = 0; q <= 10; q++) { const a = -0.9 - ((PI - 1.8) * q) / 10; sec.push([(D50.ro + 0.3) * Math.cos(a), SU.z + (D50.ro + 0.3) * Math.sin(a)]); }
    fp("poste.silla", FXL(yS, 0), sec, xp - h, xp + h, { owner: "suc.codo" }); }
  ANCH.SUCCION = [SU.x0 + 60, yS + D50.ro * 0.5, SU.z + D50.ro * 0.85];
  arrow("flujo.succion", [[SU.x0 - 120, yS, SU.z + 108], [SU.x0 + 60, yS, SU.z + 108]], "gas");
}

/* ====================================================================
   5 · la descarga y el separador, cortado por el mismo plano: la virola y las dos tapas, el agua hasta su nivel, el tubo
   del rebose, el venteo, el visor y las patas de atrás
   ==================================================================== */
const SE = BAL.sep, FSE = { o: [SE.x, SE.y, 0], a: ZD, u: YN, v: XD }, Ri = SE.R - SE.t, hi = SE.h - SE.t;
const enS = (u, v, z) => [SE.x + v, SE.y - u, z];
if (!DET) {
  const Fv = FZ(xN, yD), z0 = BAL.boq.cara, zf = z0 + D50.ft, zi = SE.zin, voff = xN - SE.x;
  disc("des.brida", Fv, z0, zf, D50.fl, { owner: "descarga", cls: "bal-ss", extra: boltDots(Fv, zf, D50) });
  // el codo corto y el par de bridas; la boquilla entra tangente a la pared del separador
  const FD = { o: [xN, SE.y, zi], a: YD, u: XD, v: ZD }, yw = Math.sqrt(SE.R ** 2 - voff ** 2);
  const yb = 176;                                                   // la cara de la brida del separador, desde su eje
  pipe("des.codo", [[xN, yD, zf], [xN, yD, zi], [xN, SE.y + yb + D50.ft, zi]], D50.ro, { rad: 51 });
  disc("des.b1", FD, yb, yb + D50.ft, D50.fl, { owner: "descarga", cls: "bal-ss", extra: boltDots(FD, yb + D50.ft, D50) });
  disc("sep.b1", FD, yb - D50.ft, yb, D50.fl, { owner: "separador", cls: "bal-ss" });
  const hostS = [A.solid(FSE, [[SE.z0, SE.R], [SE.z1, SE.R]])];
  saddle("sep.boquilla", FD, D50.ro, (t) => { const v = voff + D50.ro * Math.cos(t); return Math.sqrt(Math.max(0, SE.R ** 2 - v * v)) - 0.4; }, yb - D50.ft, { owner: "separador", cls: "bal-ss", hosts: hostS });
  void yw;
  // la envolvente
  const own = "separador", boca = [];
  for (let q = 0; q < 28; q++) { const t = (q / 28) * TAU, v = voff + D50.ri * Math.cos(t); boca.push(pr(enS(-Math.sqrt(Ri * Ri - v * v), v, zi + D50.ri * Math.sin(t)))); }
  const weld = (z) => (a0, a1) => (a0 < 215 ? Ln(path3(G.arcPoints(FSE, z, SE.R + 0.3, a0 * D2R, Math.min(a1, 212) * D2R, 8)), { tone: "lo" }) : "") + Ln(path3(G.arcPoints(FSE, z, Ri - 0.3, a0 * D2R, a1 * D2R, 10)), { tone: "faint" });
  const NE = 14, rb = R1 + 0.5, rv = D50.ro + 0.5;
  const cabeza = (fi, fo, r0) => { const de = (f, R) => { const t0 = Math.asin(r0 / R); return Array.from({ length: NE + 1 }, (_, i) => { const r = R * Math.sin(t0 + (i / NE) * (PI / 2 - t0)); return [r, f(r)]; }); }; return [...de(fi, Ri), ...de(fo, SE.R).reverse()]; };
  const opts = { owner: own, skip: [NE], smooth: [...smoothIdx(1, NE), ...smoothIdx(NE + 2, 2 * NE + 1)] };
  vert("sep.fondo", FSE, cabeza(ell(Ri, hi, SE.z0, -1), ell(SE.R, SE.h, SE.z0, -1), rb), opts);
  vert("sep.virola", FSE, ringRZ(Ri, SE.R, SE.z0, SE.z1), { owner: own, skip: [0, 2], noEdge: [0, 1, 2, 3],
    extras: (a0, a1) => weld(SE.z0)(a0, a1) + weld(SE.z1)(a0, a1) + (a0 === 215 ? `<path class="bal-boca" d="${pth1(boca)}"/>` : "") });
  vert("sep.tapa", FSE, cabeza(ell(Ri, hi, SE.z1, 1), ell(SE.R, SE.h, SE.z1, 1), rv), opts);
  ANCH.SEPARADOR = enS(SE.R - 2, 0, 640);
  // el venteo: la boquilla de la tapa, su brida y el tubo que sigue
  const zt = SE.z1 + SE.h + 24, FVT = FZ(SE.x, SE.y);
  disc("vent.boquilla", FVT, ell(Ri, hi, SE.z1, 1)(D50.ro), zt, D50.ro, { owner: own, cls: "bal-ss" });
  disc("vent.b0", FVT, zt, zt + D50.ft, D50.fl, { owner: own, cls: "bal-ss" });
  disc("vent.b1", FVT, zt + D50.ft, zt + 2 * D50.ft, D50.fl, { owner: "venteo", cls: "bal-ss", extra: boltDots(FVT, zt + 2 * D50.ft, D50) });
  disc("vent.tubo", FVT, zt + 2 * D50.ft, SE.vent + 60, D50.ro, { owner: "venteo", cls: "bal-ss", extra: `<path class="bal-boca" d="${pth1(Array.from({ length: 28 }, (_, i) => pr([SE.x + D50.ri * Math.cos((TAU * i) / 28), SE.y + D50.ri * Math.sin((TAU * i) / 28), SE.vent + 60.3])))}"/>` });
  ANCH.VENTEO = [SE.x + D50.ro * HV[0], SE.y + D50.ro * HV[1] - 12, SE.vent + 20];
  arrow("flujo.venteo", [[SE.x, SE.y, SE.vent + 80], [SE.x, SE.y, SE.vent + 220]], "gas");
  // las patas de atrás, dos ángulos; la de adelante se fue con la mitad que se quitó
  for (const phi of SE.patas) {
    const rd = G.add3(G.mul3(FSE.u, Math.cos(phi * D2R)), G.mul3(FSE.v, Math.sin(phi * D2R))), tg = G.cross3(ZD, rd), F = { o: [SE.x, SE.y, 0], a: ZD, u: rd, v: tg }, r0 = SE.R + 0.1, w = 20;
    const s = G.dot3(tg, V3) > 0 ? -1 : 1, sec = [[r0, -w * s], [r0, w * s], [r0 + 5, w * s], [r0 + 5, (-w + 5) * s], [r0 + 40, (-w + 5) * s], [r0 + 40, -w * s]];
    fp(`pata${phi}`, F, s > 0 ? sec : sec.slice().reverse(), ZDK + 8, SE.z0 + 90, { owner: `pata${phi}` });
    fp(`pie${phi}`, F, rect(r0 - 12, r0 + 52, -32, 32), ZDK, ZDK + 8, { owner: `pata${phi}` });
  }
  // el rebose: un tubo parado adentro con la boca al nivel, que sale por el fondo, hace un sifón y sigue al drenaje
  const RB = BAL.rebose, zb = ell(SE.R, SE.h, SE.z0, -1)(Math.hypot(RB.u, RB.v)), zbi = ell(Ri, hi, SE.z0, -1)(Math.hypot(RB.u, RB.v));
  const [rx, ry] = enS(RB.u, RB.v, 0), FR = FZ(rx, ry), tapaR = Array.from({ length: 24 }, (_, i) => pr([rx + 13 * Math.cos((TAU * i) / 24), ry + 13 * Math.sin((TAU * i) / 24), SE.nivel + 0.4]));
  disc("rebose.tubo", FR, zbi - 1, SE.nivel, RB.r, { owner: own, cls: "bal-ss", extra: `<path class="bal-pagua-f" d="${pth1(tapaR)}"/>` });
  const yT = SE.y - SE.R - 26, yE = BAL.patin.y0 - 130;
  saddle("rebose.cuello", { o: [rx, ry, 0], a: ZN, u: XD, v: YN }, RB.r + 4, (t) => -ell(SE.R, SE.h, SE.z0, -1)(Math.hypot(RB.v + (RB.r + 4) * Math.cos(t), RB.u + (RB.r + 4) * Math.sin(t))) - 0.4, -(zb - 26),
    { owner: own, cls: "bal-ss", hosts: [A.solid(FZ(SE.x, SE.y), Array.from({ length: 21 }, (_, i) => { const r = SE.R * Math.sin((i / 20) * (PI / 2)); return [ell(SE.R, SE.h, SE.z0, -1)(r), r]; }))] });
  pipe("rebose.sifon", [[rx, ry, zb - 26], [rx, ry, 150], [rx, yT, 150], [rx, yT, 226], [rx, yE, 226]], RB.r, { owner: "rebose", cls: "bal-ss", rad: 26, free: [false, true], ends: [true, false] });
  ANCH.REBOSE = [rx, yE + 40, 226 + RB.r];
  ANCH.REBOSE_T = enS(RB.u + 6, RB.v, SE.nivel - 3);
  arrow("flujo.rebose", [[rx, yE - 14, 226], [rx, yE - 128, 226]], "agua");
  // el agua: la superficie, media luna detrás del corte, y la cara cortada, translúcida
  const zl = SE.nivel, n = 30, arco = Array.from({ length: n + 1 }, (_, i) => { const a = PI + (PI * i) / n; return [Ri * Math.cos(a), Ri * Math.sin(a)]; });
  const hueco = Array.from({ length: 24 }, (_, i) => pr(enS(RB.u + RB.r * Math.cos((TAU * i) / 24), RB.v + RB.r * Math.sin((TAU * i) / 24), zl)));
  put("sep.superficie", enS(0, -Ri * 0.5, zl), `<path class="bal-agua-s" fill-rule="evenodd" d="${pth1(arco.map(([u, v]) => pr(enS(u, v, zl))))}${pth1(hueco)}"/><path class="bal-superficie" d="${path3(arco.map(([u, v]) => enS(u, v, zl)))}"/>`,
    [record(A.prism(FSE, arco, zl - 0.6, zl, { name: "sep.superficie", owner: own, cut: [A.disc(FR, zl - 5, zl + 5, RB.r + 0.2)] }))]);
  const fondo = Array.from({ length: 25 }, (_, i) => { const u = -Ri + (2 * Ri * i) / 24; return [u, ell(Ri, hi, SE.z0, -1)(u)]; });
  cap("sep.agua", FSE, [...fondo, [Ri, zl], [-Ri, zl]], { owner: own, body: (d) => `<path class="bal-agua-v" d="${d}"/>`, extra: `<path class="bal-superficie" d="${path3([enS(-Ri, 0, zl), enS(Ri, 0, zl)])}"/>` });
  ANCH.NIVEL = enS(-60, 0, zl);
  // lo que cae de la mezcla que entra: el agua escurre por la pared y cae en gotas
  { let gd = ""; const g0 = [[232, 690], [240, 640], [246, 706], [252, 590], [258, 660], [264, 545], [270, 612], [276, 500], [244, 480], [262, 455], [283, 570], [236, 556]];
    for (const [f, z] of g0) { const a = pr(G.pointOf(FSE, z, Ri - 6, f * D2R)), b = pr(G.pointOf(FSE, z - 24, Ri - 6, f * D2R)); gd += `M${r10(a[0])} ${r10(a[1])}L${r10(b[0])} ${r10(b[1])}`; }
    put("sep.gotas", G.pointOf(FSE, 560, Ri - 20, 255 * D2R), `<path class="bal-gota" d="${gd}"/>`, [[234, 688], [250, 700], [266, 660]].map(([f, z]) => A.tube([G.pointOf(FSE, z, Ri - 12, f * D2R), G.pointOf(FSE, 440, Ri - 12, (f + 8) * D2R)], 11))); }
  arrow("flujo.entra", [236, 252, 270, 288, 304].map((f, i) => G.pointOf(FSE, SE.zin + 6 + i * 3, Ri - 22, f * D2R)), "gas");
  arrow("flujo.sube", [enS(18, -40, 800), enS(6, -20, 850), enS(0, -4, 912)], "gas", { h: 8 });
  // el visor de nivel, a la derecha: dos llaves y el vidrio con el agua al mismo nivel
  {
    const phi = 350, rd = G.add3(G.mul3(FSE.u, Math.cos(phi * D2R)), G.mul3(FSE.v, Math.sin(phi * D2R))), rG = SE.R + 54, zs = [326, 500], c = [SE.x + rG * rd[0], SE.y + rG * rd[1]];
    const F0 = { a: rd, u: G.cross3(ZD, rd), v: ZD };
    zs.forEach((z, i) => {
      saddle(`visor.toma${i}`, { ...F0, o: [SE.x, SE.y, z] }, 8, (t) => Math.sqrt(SE.R ** 2 - (8 * Math.cos(t)) ** 2) - 0.4, rG - 13, { owner: "visor", cls: "bal-ss", hosts: hostS });
      disc(`visor.llave${i}`, FZ(...c, z), -15, 15, 14, { owner: "visor", cls: "bal-cast" });
      disc(`visor.perilla${i}`, FAX([c[0], c[1], z], XD), 14, 30, 7, { owner: "visor", cls: "bal-cauc" });
    });
    const Fz = FZ(...c), z0 = zs[0] + 15, z1 = zs[1] - 15;
    // el vidrio: la columna de agua abajo y el gas arriba
    const col = (a, b, r, cl) => { const t = G.unit3(G.cross3(ZD, HV)), q = (s, z) => pr([c[0] + s * r * t[0] + 9 * HV[0], c[1] + s * r * t[1] + 9 * HV[1], z]); return `<path class="${cl}" d="${pth1([q(-1, a), q(1, a), q(1, b), q(-1, b)])}"/>`; };
    disc("visor.vidrio", Fz, z0, z1, 9.5, { owner: "visor", cls: "bal-vidrio", extra: col(z0 + 1, SE.nivel, 6.4, "bal-visor-agua") });
    for (const [i, s] of [[0, -1], [1, 1]]) { const t = G.unit3(G.cross3(ZD, HV)); disc(`visor.varilla${i}`, FZ(c[0] + s * 15 * t[0], c[1] + s * 15 * t[1]), z0 - 4, z1 + 4, 2.4, { owner: "visor", cls: "bal-ss" }); }
    ANCH.VISOR = [c[0] + 8 * HV[0], c[1] + 8 * HV[1] - 4, 452];
  }
}

/* ====================================================================
   6 · el agua de sello: del fondo del separador al enfriador, por delante de la bomba, y del enfriador al cabezal; la
   reposición entra a esa línea por una te
   ==================================================================== */
const LI = BAL.linea, EN = BAL.enf, FE = FXL(EN.y, EN.z);
if (!DET) {
  const zb = SE.z0 - SE.h, xl = LI.x, zl = LI.z, r = LI.r, LT = 34;
  disc("sep.salida", { o: [SE.x, SE.y, 0], a: ZN, u: XD, v: YN }, -(ell(Ri, hi, SE.z0, -1)(R1) + 1), -(zb - 12), R1, { owner: "separador", cls: "bal-ss" });
  pipe("sello.baja", [[SE.x, SE.y, zb - 12], [SE.x, SE.y, zl], [xl - LT, SE.y, zl]], r, { cls: "bal-tagua", rad: 36, owner: "sello.baja" });
  tee("sello.te", [xl, SE.y, zl], [XN, YD, YN], { cls: "bal-tagua" });
  pipe("sello.cruza", [[xl, SE.y + LT, zl], [xl, EN.y, zl], [EN.x1 + 26, EN.y, zl]], r, { cls: "bal-tagua", rad: 42 });
  // la reposición: la llave de bola y la punta que se conecta a la red
  const yv = SE.y - 112;
  pipe("repo.a", [[xl, SE.y - LT, zl], [xl, yv + 40, zl]], r, { cls: "bal-tagua" });
  ballValve("repo.valvula", [xl, yv, zl], YD, { sg: -1 });
  pipe("repo.b", [[xl, yv - 40, zl], [xl, BAL.patin.y0 - 60, zl]], r, { cls: "bal-tagua", free: [false, true], ends: [true, false] });
  ANCH.REPOSICION = [xl, yv, zl + 30];
  ANCH.REPOSICION_T = [xl, BAL.patin.y0 - 30, zl + 6];
  arrow("flujo.repone", [[xl, BAL.patin.y0 - 168, zl], [xl, BAL.patin.y0 - 72, zl]], "agua");
  // el enfriador: el casco entre dos bridas, el cabezal de adelante con sus dos boquillas y el de atrás
  const [f0, f1] = EN.fr, [f2, f3] = EN.ft, own = "enfriador", Rf = EN.R + 18, pernos = (s) => Dots(G.dotsOf(FE, s, EN.R + 10, 12, P, { all: true }), { size: 0.45 });
  turned("enf.atras", FE, [[EN.x0, EN.R * 0.72], [EN.x0 + 16, EN.R * 0.96, 1], [EN.x0 + 26, EN.R], [f0, EN.R]], { owner: own, cls: "bal-enf" });
  disc("enf.brida0", FE, f0, f1, Rf, { owner: own, cls: "bal-enf", extra: pernos(f1) });
  disc("enf.casco", FE, f1, f2, EN.R, { owner: own, cls: "bal-enf" });
  disc("enf.brida1", FE, f2, f3, Rf, { owner: own, cls: "bal-enf", extra: pernos(f3) });
  turned("enf.adelante", FE, [[f3, EN.R], [EN.x1 - 14, EN.R], [EN.x1, EN.R * 0.9]], { owner: own, cls: "bal-enf" });
  disc("enf.entra", FXL(EN.y, zl), EN.x1, EN.x1 + 26, r + 6, { owner: own, cls: "bal-enf" });
  // las sillas
  for (const xs of [-262, 100]) {
    const sec = [[-54, ZDK], [54, ZDK]], a0 = -0.88, m = 24; for (let q = 0; q <= m; q++) { const a = a0 - ((PI + 2 * a0) * q) / m; sec.push([(EN.R + 0.5) * Math.cos(a), EN.z + (EN.R + 0.5) * Math.sin(a)]); }
    fp(`enf.silla${xs}`, FXL(EN.y, 0), sec, xs - 9, xs + 9, { owner: "enf.silla" });
  }
  ANCH.ENFRIADOR = [-190, EN.y + EN.R * 0.7, EN.z + EN.R * 0.7];
  // las boquillas del agua de enfriamiento, en el casco, con las bridas donde se conecta
  const hostE = [A.disc(FE, f1, f2, EN.R)];
  EN.nz.forEach((x, i) => {
    const F = { o: [x, EN.y, EN.z], a: YD, u: ZD, v: XD }, s = EN.R + 44;
    saddle(`enf.nz${i}`, F, R1, (t) => Math.sqrt(EN.R ** 2 - (R1 * Math.cos(t)) ** 2) - 0.4, s, { owner: own, cls: "bal-enf", hosts: hostE });
    disc(`enf.nzb${i}`, F, s, s + D25.ft, D25.fl, { owner: own, cls: "bal-enf", extra: boltDots(F, s + D25.ft, D25) + `<path class="bal-boca" d="${pth1(Array.from({ length: 24 }, (_, q) => pr([x + D25.ri * Math.cos((TAU * q) / 24), EN.y + s + D25.ft + 0.3, EN.z + D25.ri * Math.sin((TAU * q) / 24)])))}"/>` });
    const y0 = EN.y + s + D25.ft + 26, y1 = y0 + 120;
    arrow(`flujo.frio${i}`, i === 0 ? [[x, y1, EN.z], [x, y0, EN.z]] : [[x, y0, EN.z], [x, y1, EN.z]], "frio");
    ANCH[`FRIO${i}`] = [x, i === 0 ? y1 + 6 : y1 + 6, EN.z];
  });
  // del enfriador a la bomba: sube con su llave y entra al cabezal, a la altura del eje
  const xs = xN, ys = EN.y, zv = 336, yc = YA + Math.sqrt(RCB ** 2 - (ZA - ZC) ** 2);
  const Fb = { o: [xs, ys, EN.z], a: ZD, u: YD, v: XD };
  saddle("enf.sale", Fb, r + 6, (t) => Math.sqrt(EN.R ** 2 - ((r + 6) * Math.cos(t)) ** 2) - 0.4, EN.R + 18, { owner: own, cls: "bal-enf", hosts: [A.disc(FE, f3, EN.x1 - 14, EN.R)] });
  pipe("sello.sube0", [[xs, ys, EN.z + EN.R + 18], [xs, ys, zv - 40]], r, { cls: "bal-tagua" });
  ballValve("sello.valvula", [xs, ys, zv], ZD, { stem: YD });
  pipe("sello.sube", [[xs, ys, zv + 40], [xs, ys, ZA + 24], [xs, yc + 16, ZA + 24]], r, { cls: "bal-tagua", rad: 36 });
  saddle("bomba.sello", { o: [xs, YA, ZA + 24], a: YD, u: ZD, v: XD }, r + 6, (t) => Math.sqrt(RCB ** 2 - (ZA + 24 - ZC + (r + 6) * Math.cos(t)) ** 2) - 0.4, yc - YA + 16, { owner: "bomba", cls: "bal-bomba", hosts: [A.disc(FCB, BX.cabezal[0], BX.cabezal[1] - 10, RCB)] });
  ANCH.LINEA = [xl + 4, 40, zl + r * 0.6];
  ANCH.SELLO = [xs, ys - 20, ZA + 24 + r];
  // las flechas del agua de sello, junto a las líneas
  arrow("flujo.s1", [[xl + 6, 30, zl + 40], [xl + 6, 170, zl + 40]], "agua");
  arrow("flujo.s2", [[xs, ys + 88, 296], [xs, ys + 88, 420]], "agua");
}

/* ====================================================================
   7 · la persona de referencia, de pie al lado del patín
   ==================================================================== */
if (!DET) {
  const per = personaDePie({ P, pie: [PER.x, PER.y, 0], rumbo: PER.rumbo, mm: 1, adelante: "izq" });
  per.shapes.forEach(record);
  put("persona", per.ref, per.svg, per.shapes);
  ANCH.PERSONA = per.anclas.PECHO;
}

/* ====================================================================
   salida: orden, SVG, hoja y audit
   ==================================================================== */
if (process.env.BAL_ITEM) {
  for (const nm of process.env.BAL_ITEM.split(",")) {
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
  const cx = W / 2, cy = H / 2, rr = RDET + 4;
  const inView = (it) => it.shapes.some((sh) => {
    const bd = A.boundsOf(sh); if (!bd) return true;
    const [lo, hi] = Array.isArray(bd) ? bd : [bd.min, bd.max];
    const cs = []; for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) cs.push(k.iso([x / U, y / U, z / U], P));
    const x0 = Math.min(...cs.map((c) => c[0])), x1 = Math.max(...cs.map((c) => c[0])), y0 = Math.min(...cs.map((c) => c[1])), y1 = Math.max(...cs.map((c) => c[1]));
    const qx = Math.max(x0, Math.min(cx, x1)), qy = Math.max(y0, Math.min(cy, y1));   // el punto de la caja más cerca del centro
    return Math.hypot(qx - cx, qy - cy) < rr;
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
const FUND = ["#DFE2E5", "#E9EBED", ["#C1C6CB", "#CACFD3", "#D3D7DA", "#DADDE0"]];
const PINT = ["#E4E8EA", "#EDF0F1", ["#C7CDD1", "#D0D5D8", "#D8DCDF", "#DFE2E4"]];
const CAUC = ["#5D666E", "#6B747C", ["#3E464D", "#475057", "#505960", "#576067"]];
const AMAR = ["#F3E9A6", "#F8F1C4", ["#DCCF7E", "#E4D88D", "#EBE09A", "#EFE5A1"]];
const COBRE = ["#E6CDB4", "#EEDCCA", ["#C49E7C", "#CEAC8D", "#D8BA9E", "#DFC4A9"]];
const AGUA = ["#E4EEF7", "#EEF4FA", ["#BCD0E6", "#C9D9EB", "#D6E3F1", "#DDE8F4"]];
const VIDR = ["#F1F6FA", "#F7FBFD", ["#DFE9F1", "#E6EEF4", "#ECF2F7", "#F1F6FA"]];
const CSS = `.bal-ss{${shades(...ACERO)}}.bal-cast,.bal-bomba,.bal-placa{${shades(...FUND)}}.bal-paint,.bal-motor,.bal-enf{${shades(...PINT)}}.bal-cauc{${shades(...CAUC)}}.bal-yel{${shades(...AMAR)}}
.bal-rotor{${shades(...COBRE)}}.bal-tagua{${shades(...AGUA)}}.bal-vidrio{${shades(...VIDR)}}.bal-xcut{${flat("#C9CED3")}}.bal-xcast{${flat("#C1C6CB")}}.bal-xrot{${flat("#C49E7C")}}
.bal-agua-x{fill:#8FB0CF;stroke:none}.bal-pagua{${flat("#BCD0E6")}}.bal-pagua-f{fill:#BCD0E6;stroke:#2E5E9E;stroke-width:.5px}.bal-agua-v{fill:#8FB0CF;fill-opacity:.8;stroke:none}.bal-agua-s{fill:#BCD0E6;stroke:none}.bal-superficie{fill:none;stroke:#2E5E9E;stroke-width:.8px}
.bal-fondo{fill:#F1F3F5;stroke:none}.bal-lumbrera,.bal-boca{fill:#525C64;stroke:none}.bal-gota{fill:none;stroke:#2E5E9E;stroke-width:1px;stroke-linecap:round}.bal-visor-agua{fill:#8FB0CF;stroke:none}.bal-dial{fill:#fff;stroke:none}
.bal-giro-o{fill:none;stroke:#fff;stroke-width:${DET ? "5.4px" : "3px"};stroke-linecap:round}.bal-giro{fill:none;stroke:#C2410C;stroke-width:${DET ? "3.4px" : "1.6px"};stroke-linecap:round}.bal-giro-p{fill:#C2410C;stroke:#fff;stroke-width:1px;stroke-linejoin:round}
.bal-agua-o,.bal-gas-o,.bal-frio-o{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:4px}.bal-agua,.bal-gas,.bal-frio{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:2.2px}
.bal-gas-o{stroke:#525C64}.bal-gas{stroke:#fff}.bal-gas-p{fill:#fff;stroke:#525C64;stroke-width:1px;stroke-linejoin:round}
.bal-agua-o{stroke:#fff}.bal-agua{stroke:#2E5E9E}.bal-agua-p{fill:#2E5E9E;stroke:#fff;stroke-width:.8px;stroke-linejoin:round}
.bal-frio-o{stroke:#fff}.bal-frio{stroke:#525C64}.bal-frio-p{fill:#525C64;stroke:#fff;stroke-width:.8px;stroke-linejoin:round}
.bal-det-fondo{fill:#fff;stroke:none}.bal-det-marco{fill:none;stroke:#525C64;stroke-width:1px}
${CSS_PERSONA}`;
const groupsSvg = R_.items.map((item) => `<g class="it" data-name="${item.name}">${item.svg}</g>`);
/* el SVG va en línea en la página del libro: los trazos M, L y Z se reescriben con coordenadas relativas en décimas */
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
const NOMBRE = DET ? "La bomba de anillo líquido en corte, ampliada" : "Bomba de vacío de anillo líquido con su separador y su enfriador";
const svg = DET
  ? k.figureSvg({ width: W, height: H, label: NOMBRE, body: [`<style>${CSS}</style><defs><clipPath id="balDet"><circle cx="${W / 2}" cy="${H / 2}" r="${RDET}"/></clipPath></defs><g class="bal-items" clip-path="url(#balDet)"><circle class="bal-det-fondo" cx="${W / 2}" cy="${H / 2}" r="${RDET}"/>${groupsSvg.join("")}</g><circle class="bal-det-marco" cx="${W / 2}" cy="${H / 2}" r="${RDET}"/>`] })
  : k.figureSvg({ width: W, height: H, label: NOMBRE, body: [`<style>${CSS}</style><g class="bal-items">${groupsSvg.join("")}</g>`] });
const OUT = join(HERE, "out");
mkdirSync(OUT, { recursive: true });
const svgOut = compact(svg), base = DET ? "detalle" : "fig";
writeFileSync(join(OUT, `${base}.svg`), svgOut);
writeFileSync(join(OUT, "fig.css"), k.ISO_CSS);
writeFileSync(DET ? join(OUT, "preview-detalle.html") : join(HERE, "preview.html"), k.pageHtml({ title: NOMBRE, theme: "light", width: DET ? 420 : 1000, body: `<div class="iso-stage">${svgOut}</div>`, script: "" }));
console.log("items", R_.items.length, "scale", KS.toFixed(4), W, "x", H, "svg", Math.round(svgOut.length / 1024), "KB");
writeFileSync(join(OUT, `${base}_data.json`), JSON.stringify({ P, W, H, ANCLAS: ANCH, CDET, MDET, RDET }));
// el poste y el tubo del vacuómetro quedan junto al extremo del codo de la succión, y el sifón del rebose cruza por delante del pie de una pata
if (!FAST) A.auditOrExit(R_, PA, { crowd: [["suc.codo*", "poste*"], ["suc.codo*", "vac.tubo"], ["rebose.sifon*", "pata*"]] });
