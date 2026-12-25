/* ====================================================================
   Secador de aire sin calor de dos torres en isométrico (skill anatomy), para el capítulo 45 del libro de operaciones
   unitarias (Adsorción e intercambio iónico): V-401 A/B, el del aire de instrumentos.
   Concepto: dos torres iguales de alúmina activada se turnan. La torre A seca: el aire húmedo pasa el filtro
   coalescente, entra por abajo por su válvula de entrada, abierta, sube por el lecho y sale seco por su retención hacia el
   filtro de polvo y la red. La torre B se purga: una parte del aire seco pasa por la válvula de aguja de la línea de
   purga, se expande, baja por el lecho y sale con el agua por la válvula de escape, abierta, y el silenciador. Las
   válvulas cerradas (la de escape de A, la de entrada de B y la retención de B) van con el cuerpo oscuro, como en un
   P&ID, y con el indicador del actuador abajo; las abiertas, con el cuerpo claro y el indicador amarillo arriba.
   Corte: a la torre A se le quitó la mitad que mira al lector, por un plano vertical que pasa por su eje (y = 0), de la
   tapa de abajo a la de arriba, con la pata que iba soldada a esa mitad. La torre B va entera. Con --detalle, el pie del
   lecho de la torre A en un círculo: el difusor, el anillo, la rejilla con su malla, las tres capas de bolas y la alúmina
   mojada.
   Lleva la persona de referencia de 1,75 m (../persona.mjs), de pie al lado de la torre B.
   Uso: node build.mjs [--audit] [--fast] [--detalle]   (SD_ITEM="pieza" lista lo que se cruza con una pieza)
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
const { SD, PASO } = await import(join(HERE, "geo.mjs"));
const { personaDePie, CSS_PERSONA } = await import(join(HERE, "../persona.mjs"));
const FAST = process.argv.includes("--fast");
const DET = process.argv.includes("--detalle");
const STEP = Number(process.env.SD_STEP || (DET ? 0.5 : 0.25));
const XD = [1, 0, 0], YD = [0, 1, 0], ZD = [0, 0, 1];
const PI = Math.PI, TAU = 2 * Math.PI, D2R = PI / 180;
const ANCH = {};                                                  // los puntos de los rótulos del libro (libro.mjs)
const TW = SD.torre, LE = SD.lecho, R1 = SD.r1, R12 = SD.r12;
const XA = -TW.x, XB = TW.x, ZDK = SD.base.h + SD.base.lam;       // la cara de arriba de la base

/* ---------- la cámara ---------- */
const PER = process.env.SD_PER ? Object.fromEntries(["x", "y", "rumbo"].map((q, i) => [q, Number(process.env.SD_PER.split(",")[i])])) : SD.persona;
const EXT = [[SD.entrada.x0 - 60, SD.entrada.y, SD.zE], [XA, 0, SD.zS + 90], [XB, 0, SD.zS + 90], [SD.xBaja, 0, SD.zS + 40],
  [PER.x - 200, PER.y + 200, 0], [PER.x + 200, PER.y + 200, 0], [PER.x + 260, PER.y, 1750], [PER.x, PER.y + 260, 0], [SD.base.x0, SD.base.y, 0]];
const KESC = SD.K / Math.sqrt(1.6);
const Q0 = { origin: [0, 0], scale: KESC, azimuth: SD.AZ, elevation: SD.EL };
const e2 = EXT.map((p) => k.iso(p, Q0)), mn = [0, 1].map((i) => Math.min(...e2.map((p) => p[i]))), mx = [0, 1].map((i) => Math.max(...e2.map((p) => p[i])));
const PMAIN = { ...Q0, origin: [14 - mn[0], 14 - mn[1]].map((v) => Math.round(v * 100) / 100) };
const W0 = Math.ceil(mx[0] - mn[0] + 28), H0 = Math.ceil(mx[1] - mn[1] + 28);
const CDET = [XA, 0, SD.detalle.z], MDET = SD.detalle.M, RDET = Math.round(SD.detalle.r * SD.K * MDET);
const W = DET ? 2 * RDET + 20 : W0, H = DET ? 2 * RDET + 20 : H0;
const P = DET ? (() => { const Q = { ...Q0, scale: KESC * MDET }, c = k.iso(CDET, Q); Q.origin = [W / 2 - c[0], H / 2 - c[1]]; return Q; })() : PMAIN;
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
let seed = 11;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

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
function box(name, [x0, y0, z0], [x1, y1, z1], { cls = "sd2-paint", r = 0.4, steps = 2, bevel = 0, extra = "", inner = "", owner = name, ground } = {}) {
  const plan = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r };
  const sh = record(A.slab(plan, z0, z1 - z0, { name, owner, ...(ground ? { ground } : {}) }, steps));
  put(name, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], wrap(S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone: "mid", inner }) + extra, cls), [sh]);
  return sh;
}
// prisma en un marco cualquiera (sección en u, v; a lo largo de a)
function fp(name, F, poly, s0, s1, { cls = "sd2-paint", extra = "", cap = "auto", owner = name, ref = null, ground, skip = null, cut } = {}) {
  const sh = record(A.prism(F, poly, s0, s1, { name, owner, ...(ground ? { ground } : {}), ...(cut ? { cut } : {}) }));
  const cu = poly.reduce((q, p) => q + p[0], 0) / poly.length, cv = poly.reduce((q, p) => q + p[1], 0) / poly.length;
  const centre = ref || G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cu)), G.mul3(F.v, cv));
  put(name, centre, X.prismSvg(C, poly, s0, s1, { F, tone: "mid", cls, cap, skip }) + extra, [sh]);
  return sh;
}
const ngon = (r, m, ph = 0) => Array.from({ length: m }, (_, i) => { const t = (TAU * i) / m + ph; return [r * Math.cos(t), r * Math.sin(t)]; });
// un cilindro corto (perno, brida, unión): prisma de sección circular, o de n lados
function disc(name, F, s0, s1, r, { cls = "sd2-cast", extra = "", owner = name, n = 0, ph = 0, cut, cap = "auto", ground } = {}) {
  const m = n || Math.max(16, Math.min(72, Math.round((r * KS) / 0.8))), a = Math.min(s0, s1), b = Math.max(s0, s1);
  const sh = record(n && n < 12 ? A.prism(F, ngon(r, n, ph), a, b, { name, owner }) : A.disc(F, a, b, r, { name, owner, ...(cut ? { cut } : {}), ...(ground ? { ground } : {}) }));
  put(name, G.add3(F.o, G.mul3(F.a, (a + b) / 2)), X.prismSvg(C, ngon(r, m, ph), a, b, { F, tone: "mid", cls, cap }) + extra, [sh]);
  return sh;
}
function turned(name, F, profile, { cls = "sd2-cast", extra = "", owner = name, inner = "", cut, rims } = {}) {
  const sh = record(A.solid(F, profile, { name, owner, ...(cut ? { cut } : {}) }));
  put(name, G.add3(F.o, G.mul3(F.a, (profile[0][0] + profile[profile.length - 1][0]) / 2)), wrap(S(G.solidOf(profile, F, P, { bevel: 0, ...(rims ? { rims } : {}) }), { tone: "mid", inner }) + extra, cls), [sh]);
  return sh;
}
// un cilindro (cuello, bonete) de radio a a lo largo de F.a, desde la superficie curva (start(ángulo)) hasta la cara
// plana en s = h; se registra como disco cortado por sus anfitriones
function saddle(name, F, a, start, h, { owner = name, cls = "sd2-cast", extra = "", hosts = [], ref = null, below = 0.05 } = {}) {
  const low = Math.min(...Array.from({ length: 72 }, (_, i) => start((i / 72) * TAU)));
  put(name, ref ?? G.add3(F.o, G.mul3(F.a, (low + h) / 2)), wrap(S(G.saddleOf(F, a, start, h, P), { tone: "mid" }) + extra, cls), [record(A.disc(F, low - below, h, a, { name, owner, seated: true, cut: hosts }))]);
}
function tubeItems(name, route, r, { cls = "sd2-ss", owner = name, gaps = [], ends = [true, true], free = [false, false], maxLength = 160, limp } = {}) {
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
function sweepSvg({ F, profile, a0, a1, steps = 0, smooth = [], skip = [], cls = "sd2-ss", tone = "mid", noEdge = [], adentro = null }) {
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
const SECT = [[180, 255], [255, 330], [330, 360]], SECF = [[180, 255], [255, 330], [330, 342], [342, 360]];
/* una pieza de revolución alrededor del eje de la torre A, en su mitad de atrás (φ ∈ [180°, 360°]): prof en (r, z) */
function revV(name, xa, prof, { cls = "sd2-ss", owner = name, sectors = SECT, skip = [], smooth = [], extras = null, noEdge = [], adentro = null, ground } = {}) {
  const F = FZ(xa), profile = prof.map(([r, z]) => [z, r]);
  const rmax = Math.max(...prof.map((q) => q[0])), zc = prof.reduce((q, p) => q + p[1], 0) / prof.length;
  for (const [a0, a1] of sectors) {
    const svg = sweepSvg({ F, profile, a0: a0 * D2R, a1: a1 * D2R, cls, skip, smooth, steps: Math.max(4, Math.round((a1 - a0) / (DET ? 4 : 6))), noEdge, adentro }) + (extras ? extras(a0, a1) : "");
    const sh = record(A.lathe(F, profile, { name: `${name}.${a0}`, owner, cut: wedgeCutsF(F, a0, a1), ...(ground ? { ground } : {}) }));
    const am = ((a0 + a1) / 2) * D2R, rr = rmax * 0.8;
    put(`${name}.${a0}`, [xa + rr * Math.cos(am), rr * Math.sin(am), zc], svg, [sh]);
  }
}
/* una cara del corte: polígono en (x, z) en el plano y = 0 (un prisma delgado detrás del plano) */
const FY = { o: [0, 0, 0], a: YD, u: XD, v: ZD };
function cap(name, polyXZ, { cls = "sd2-cut", owner = name, extra = "", y0 = 0 } = {}) {
  const d = pth1(polyXZ.map(([x, z]) => pr([x, y0, z])));
  const sh = record(A.prism(FY, polyXZ, y0 - 0.3, y0, { name, owner }));
  put(name, [polyXZ.reduce((q, p) => q + p[0], 0) / polyXZ.length, y0, polyXZ.reduce((q, p) => q + p[1], 0) / polyXZ.length],
    `<g class="iso-solid ${cls}"><path class="iso-shade" data-shade="0" d="${d}"/><path class="iso-line iso-edge" data-tone="mid" d="${d}"/></g>` + extra, [sh]);
}
const mirrorAt = (xa, polyRZ, s) => polyRZ.map(([r, z]) => [xa + s * r, z]);
function vert(name, xa, prof, { cutCls = "sd2-cut", ...opts } = {}) {
  revV(name, xa, prof, opts);
  cap(`${name}.corte.der`, mirrorAt(xa, prof, 1), { cls: cutCls, owner: opts.owner ?? name });
  cap(`${name}.corte.izq`, mirrorAt(xa, prof, -1), { cls: cutCls, owner: opts.owner ?? name });
}
const ringRZ = (r0, r1, z0, z1) => [[r0, z0], [r1, z0], [r1, z1], [r0, z1]];
const ell = (R, h, zc, sg) => (r) => zc + sg * h * Math.sqrt(Math.max(0, 1 - (r / R) ** 2));
const ellPts = (f, R, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * (PI / 2), r = R * Math.sin(t); return [r, f(r)]; });
const smoothIdx = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);

/* ---------- accesorios de la tubería ---------- */
// una unión: dos collares y el hexágono en el medio, de s0 a s0 + L
function union(name, F, s0, L, r = R1, { owner = name, cls = "sd2-cast" } = {}) {
  const a = L * 0.24;
  disc(`${name}.a`, F, s0, s0 + a, r * 1.32, { owner, cls });
  disc(`${name}.hex`, F, s0 + a, s0 + L - a, r * 1.72, { owner, cls, n: 6, ph: HX(F.a) });
  disc(`${name}.b`, F, s0 + L - a, s0 + L, r * 1.32, { owner, cls });
  return s0 + L;
}
// una te: la esfera del cuerpo y un collar por cada boca (dirs); devuelve la distancia a la cara de cada boca
function tee(name, c, dirs, { owner = name, cls = "sd2-ss", Rb = SD.tee.R, rc = SD.tee.rc, L = SD.tee.L, rcs = [] } = {}) {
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
// una válvula todo o nada con su actuador neumático encima: abierta, el cuerpo claro y el indicador amarillo arriba;
// cerrada, el cuerpo oscuro y el indicador abajo
function onoff(name, c, open) {
  const F = { o: c, a: XD, u: YD, v: ZD }, V = SD.valv, cls = open ? "sd2-cast" : "sd2-cerrada", AC = V.act;
  const { rBody, host } = valveBody(name, F, V.half, 23, 27, { owner: name, cls });
  const FB = { o: c, a: ZD, u: YD, v: XD }, rb = 13;
  saddle(`${name}.bonnet`, FB, rb, (t) => Math.sqrt(Math.max(0, rBody(rb * Math.sin(t)) ** 2 - (rb * Math.cos(t)) ** 2)) - 0.4, AC.z0 - 6, { owner: name, cls, hosts: [host] });
  const FT = FZ(...c);
  disc(`${name}.actb`, FT, AC.z0 - 6, AC.z0, AC.r - 7, { owner: name, cls: "sd2-paint" });
  disc(`${name}.act`, FT, AC.z0, AC.z1, AC.r, { owner: name, cls: "sd2-paint", extra: Ln([AC.z0 + 9, AC.z1 - 9].map((z) => G.arcOf(FT, z, AC.r + 0.2, P)).join(""), { tone: "lo" }) });
  disc(`${name}.actt`, FT, AC.z1, AC.z1 + 6, AC.r - 7, { owner: name, cls: "sd2-paint" });
  if (open) { disc(`${name}.ind`, FT, AC.z1 + 6, AC.z1 + 30, 8, { owner: name, cls: "sd2-ss" }); disc(`${name}.indc`, FT, AC.z1 + 30, AC.z1 + 40, 11, { owner: name, cls: "sd2-yel" }); }
  else disc(`${name}.indc`, FT, AC.z1 + 6, AC.z1 + 10, 11, { owner: name, cls: "sd2-cerrada" });
  return G.add3(c, [0, 0, AC.z1 - 30]);
}
// un manómetro: la caja a lo largo de axis, la esfera blanca con sus marcas y la aguja
function gauge(name, c, axis, R, { owner = name, t = 16, needle = 0.5 } = {}) {
  const F = FAX(c, axis), uu = G.unit3(G.cross3(axis, ZD)), vv = ZD;
  const on = (r, a, ds = 0.3) => G.add3(G.add3(c, G.mul3(axis, t + ds)), G.add3(G.mul3(uu, r * Math.cos(a)), G.mul3(vv, r * Math.sin(a))));
  const ring = Array.from({ length: 40 }, (_, i) => on(R - 3.5, (TAU * i) / 40)), a0 = 1.25 * PI, a1 = -0.25 * PI;
  let ticks = ""; for (let q = 0; q <= 8; q++) { const a = a0 + ((a1 - a0) * q) / 8; ticks += path3([on(R - 3.5, a, 0.4), on(R - 9.5, a, 0.4)]); }
  const an = a0 + (a1 - a0) * needle;
  const face = `<path class="sd2-dial" d="${pth1(ring.map(pr))}"/>` + Ln(path3(ring, true), { tone: "lo" }) + Ln(ticks, { tone: "lo" }) + Ln(path3([on(0, 0, 0.5), on(R - 11, an, 0.5)]), { tone: "hi", free: true }) + Dots([at(on(0, 0, 0.6))], { size: 0.9, tone: "hi" });
  disc(name, F, 0, t, R, { owner, cls: "sd2-cast", extra: face });
}
// una flecha de flujo por los puntos ctl: «agua», azul (el aire que lleva agua); «aire», blanca con borde (el aire seco)
function arrow(name, ctl, kind, { w = 4.6, h = 9.5, r = 9 } = {}) {
  const smooth = (c, n = 20) => { const out = []; for (let i = 0; i < c.length - 1; i++) { const p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(c.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map((q) => 0.5 * (2 * p1[q] + (-p0[q] + p2[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * t3))); } } out.push(c[c.length - 1]); return out; };
  const pts = ctl.length > 2 ? smooth(ctl) : [ctl[0], G.lerp3(ctl[0], ctl[1], 0.5), ctl[1]];
  const sc = pts.map(at), n = sc.length, b = sc[n - 1], a = sc[Math.max(0, n - 4)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  const bs = [b[0] - ux * h, b[1] - uy * h], keep = sc.filter((p) => (p[0] - b[0]) * ux + (p[1] - b[1]) * uy < -h + 0.5);
  const line = keep.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "L" + r10(bs[0]) + " " + r10(bs[1]);
  const head = `M${r10(b[0])} ${r10(b[1])}L${r10(bs[0] - uy * w)} ${r10(bs[1] + ux * w)}L${r10(bs[0] + uy * w)} ${r10(bs[1] - ux * w)}Z`;
  const c = `sd2-${kind}`;
  put(name, pts[Math.floor(pts.length / 2)], `<path class="${c}-o" d="${line}"/><path class="${c}" d="${line}"/><path class="${c}-p" d="${head}"/>`, [A.tube(pts, r), A.ball(b === undefined ? pts[0] : pts[pts.length - 1], w / KS)]);
}

/* ====================================================================
   1 · la base: dos canales a lo largo, dos en los extremos y la lámina
   ==================================================================== */
const BS = SD.base, FX0 = { o: [0, 0, 0], a: XD, u: YD, v: ZD };
if (!DET) {
  [-1, 1].forEach((sg, i) => {
    const y0 = sg * BS.y, yi = sg * (BS.y - BS.b), w = sg * (BS.y - BS.tw);
    const sec = [[y0, 0], [yi, 0], [yi, BS.tf], [w, BS.tf], [w, BS.h - BS.tf], [yi, BS.h - BS.tf], [yi, BS.h], [y0, BS.h]];
    fp(`stand.canal${i}`, FX0, sg > 0 ? sec : sec.slice().reverse(), BS.x0, BS.x1, { ground: true });
  });
  [BS.x0, BS.x1 - BS.b].forEach((x0, i) => box(`stand.extremo${i}`, [x0, -BS.y + BS.b, 0], [x0 + BS.b, BS.y - BS.b, BS.h], { ground: true }));
  const seams = Ln([-325, 0, 325].map((x) => path3([[x, -BS.y, ZDK + 0.3], [x, BS.y, ZDK + 0.3]])).join(""), { tone: "faint" });
  box("stand.lamina", [BS.x0, -BS.y, BS.h], [BS.x1, BS.y, ZDK], { r: 2, ground: true, extra: seams });
  // los pernos de anclaje de los extremos
  ANCH.BASE = [-470, BS.y, BS.h * 0.55];
}

/* ====================================================================
   2 · las torres: A, cortada por el plano de su eje; B, entera. Cada una sobre sus patas de ángulo
   ==================================================================== */
const zBo = ell(TW.Ro, TW.ho, TW.z0, -1), zBi = ell(TW.Ri, TW.hi, TW.z0, -1), zTo = ell(TW.Ro, TW.ho, TW.z1, 1), zTi = ell(TW.Ri, TW.hi, TW.z1, 1);
const NE = 14;
{
  // A: la virola y las dos tapas, la mitad de atrás y sus caras del corte
  const own = "torreA";
  const weld = (z) => (a0, a1) => (a1 > 330 ? Ln(path3(G.arcPoints(FZ(XA), z, TW.Ro + 0.3, a0 * D2R, a1 * D2R, 8)), { tone: "lo" }) : "");
  vert("A.virola", XA, ringRZ(TW.Ri, TW.Ro, TW.z0, TW.z1), { owner: own, skip: [0, 2], noEdge: [0, 1, 2, 3], adentro: 2, ground: DET, extras: (a0, a1) => weld(TW.z0)(a0, a1) + weld(TW.z1)(a0, a1) });
  const rb = R1 + 1.6, ellDe = (f, R) => { const t0 = Math.asin(rb / R); return Array.from({ length: NE + 1 }, (_, i) => { const r = R * Math.sin(t0 + (i / NE) * (PI / 2 - t0)); return [r, f(r)]; }); };
  const cabeza = (fi, fo) => [...ellDe(fi, TW.Ri), ...ellDe(fo, TW.Ro).reverse()];
  const opts = { owner: own, skip: [NE], smooth: [...smoothIdx(1, NE), ...smoothIdx(NE + 2, 2 * NE + 1)], adentro: 2 };
  vert("A.fondo", XA, cabeza(zBi, zBo), { ...opts, sectors: SECF });
  vert("A.tapa", XA, cabeza(zTi, zTo), opts);
  ANCH.TORRE_A = [XA - TW.Ro + 3, 0, 1905];
  // B: un solo cuerpo de revolución, con las dos costuras de las tapas y la del centro
  if (!DET) {
    const prof = [];
    for (let i = 0; i <= NE; i++) { const t = (i / NE) * (PI / 2); prof.push([TW.z0 - TW.ho * Math.cos(t), TW.Ro * Math.sin(t), i > 0 && i < NE ? 1 : 0]); }
    for (let i = 0; i <= NE; i++) { const t = (i / NE) * (PI / 2); prof.push([TW.z1 + TW.ho * Math.sin(t), TW.Ro * Math.cos(t), i > 0 && i < NE ? 1 : 0]); }
    const FB = FZ(XB), seam = (z) => G.arcOf(FB, z, TW.Ro, P);
    // la placa de datos, en la virola, del lado del lector
    const pl = (a, z) => at([XB + (TW.Ro + 0.6) * Math.cos(a * D2R), (TW.Ro + 0.6) * Math.sin(a * D2R), z]);
    const arc = (a0, a1, z) => Array.from({ length: 9 }, (_, i) => pl(a0 + ((a1 - a0) * i) / 8, z));
    const placa = [...arc(24, 52, 1330), ...arc(52, 24, 1395)];
    const rules = [1345, 1362, 1380].map((z) => k.pathOf(arc(28, 48, z), false)).join("");
    turned("B.cuerpo", FB, prof, { owner: "torreB", cls: "sd2-ss", inner: "", extra: Ln(seam(TW.z0) + seam(TW.z1), { tone: "lo" }) + `<path class="sd2-placa" d="${pth1(placa)}"/>` + Ln(k.pathOf(placa, true), { tone: "lo" }) + Ln(rules, { tone: "faint", free: true }) });
    ANCH.TORRE_B = [XB + TW.Ro * HV[0], TW.Ro * HV[1], 1690];
    ANCH.TORRE_B_D = [XB + TW.Ro * 0.97 * Math.cos(-5 * D2R), TW.Ro * Math.sin(-5 * D2R), 1190];
  }
  // las patas: la de adelante de A se fue con la mitad que se quitó
  const PT = SD.pata;
  for (const [t, xc] of [["A", XA], ["B", XB]]) for (const phi of PT.phi) {
    if (t === "A" && phi === 90) continue;
    if (DET) continue;                                             // en el círculo no van: son un fondo que confunde
    const rd = radial(phi), tg = [-rd[1], rd[0], 0], F = { o: [xc, 0, 0], a: ZD, u: rd, v: tg }, r0 = TW.Ro + 0.1, w = PT.w / 2;
    // el ángulo, con el ala contra la virola y la otra hacia afuera (del lado que no mira al lector)
    const s = G.dot3(tg, V3) > 0 ? -1 : 1;
    const sec = [[r0, -w * s], [r0, w * s], [r0 + PT.t, w * s], [r0 + PT.t, (-w + PT.t) * s], [r0 + PT.w, (-w + PT.t) * s], [r0 + PT.w, -w * s]];
    fp(`pata${t}${phi}`, F, s > 0 ? sec : sec.slice().reverse(), ZDK + PT.pieT, PT.z1, { owner: `pata${t}${phi}` });
    {
      const cr = r0 + PT.w / 2, h = PT.pie / 2, c = [xc + cr * rd[0], cr * rd[1]];
      fp(`pie${t}${phi}`, F, rect(cr - h, cr + h, -h, h), ZDK, ZDK + PT.pieT, { owner: `pata${t}${phi}`, extra: Dots([[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([p, q]) => at(G.add3([c[0], c[1], ZDK + PT.pieT + 0.4], G.add3(G.mul3(rd, p * h * 0.74), G.mul3(tg, q * h * 0.74))))), { size: 0.6 }) });
    }
  }
  if (!DET) ANCH.PATA = [XB + (TW.Ro + 20) * Math.cos(330 * D2R), (TW.Ro + 20) * Math.sin(330 * D2R), 320];
}

/* ====================================================================
   3 · adentro de la torre A: el difusor, el anillo, la rejilla con su malla y el lecho, con la cara del corte plana
   ==================================================================== */
{
  const FA = FZ(XA), circ = (x, y, r) => `M${r10(x - r)} ${r10(y)}a${r10(r)} ${r10(r)} 0 1 0 ${r10(2 * r)} 0a${r10(r)} ${r10(r)} 0 1 0 ${r10(-2 * r)} 0Z`;
  const Rb = TW.Ri - 0.3, half = (r, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = PI + (PI * i) / n; return [r * Math.cos(a), r * Math.sin(a)]; });
  // el difusor: un casquete perforado sobre la boquilla de abajo
  {
    const D = SD.difusor, holes = [];
    for (const [z, ph] of [[D.z0 + 6, 0], [D.z0 + 13, 0.13]]) holes.push(...G.dotsOf(FA, z, D.r + 0.2, 24, P, { phase: ph }));
    const tapa = []; for (const r of [9, 19]) tapa.push(...Array.from({ length: r > 10 ? 14 : 7 }, (_, i) => { const a = (TAU * i) / (r > 10 ? 14 : 7); return at([XA + r * Math.cos(a), r * Math.sin(a), D.z1 + 0.3]); }));
    disc("difusor", FA, D.z0, D.z1, D.r, { owner: "torreA", cls: "sd2-ss", extra: Dots(holes, { size: DET ? 1.6 : 0.5 }) + Dots(tapa, { size: DET ? 1.6 : 0.5 }) });
    ANCH.DIFUSOR = [XA + D.r * 0.5, D.r * 0.8, (D.z0 + D.z1) / 2];
  }
  // el anillo soldado a la pared
  vert("anillo", XA, ringRZ(LE.anillo.r, LE.anillo.R, LE.anillo.z0, LE.anillo.z1), { owner: "torreA", skip: [1], sectors: SECF });
  // la rejilla: barras de canto perpendiculares al corte, con la malla encima
  {
    const { z0, z1 } = LE.rejilla, zm = z1 + LE.malla, r = TW.Ri - 0.4, pol = [[XA - r, z0], [XA + r, z0], [XA + r, z1], [XA - r, z1]];
    const f = (x, z) => pr([x, 0, z]);
    let bars = "", lines = "";
    for (let x = -r + 1; x < r - 4; x += 12) { const q = [f(XA + x, z0), f(XA + x + 5, z0), f(XA + x + 5, z1), f(XA + x, z1)]; bars += pth1(q); lines += pth1(q); }
    const malla = [[XA - r, z1], [XA + r, z1], [XA + r, zm], [XA - r, zm]].map(([x, z]) => f(x, z));
    let hilos = ""; for (let x = -r + 1.5; x < r; x += 3) { const a = f(XA + x, z1), b = f(XA + x, zm); hilos += `M${r10(a[0])} ${r10(a[1])}L${r10(b[0])} ${r10(b[1])}`; }
    const svg = `<path class="sd2-hueco" d="${pth1(pol.map(([x, z]) => f(x, z)))}"/><g class="iso-solid sd2-cut"><path class="iso-shade" data-shade="0" d="${bars}"/><path class="iso-line iso-edge" data-tone="mid" d="${lines}"/></g>` +
      `<path class="sd2-malla" d="${pth1(malla)}"/><path class="sd2-hilo" d="${hilos}"/>`;
    put("rejilla", [XA, -r * 0.4, (z0 + zm) / 2], svg, [record(A.prism(FA, half(r), z0, zm, { name: "rejilla", owner: "torreA" }))]);
    ANCH.REJILLA = [XA + r * 0.45, 0, (z0 + zm) / 2];
    ANCH.REJILLA_I = [XA - r * 0.45, 0, (z0 + zm) / 2];
  }
  /* el lecho: medio cilindro de sólidos. En la cara del corte van, de abajo arriba, las tres capas de bolas, la alúmina
     (los primeros 200 mm teñidos del azul del agua), la malla de retención y las bolas de arriba. Las bolas son círculos
     de su tamaño real; las bolitas de la alúmina, un patrón que se repite */
  const cara = (z0, z1) => pth1([[XA - Rb, z0], [XA + Rb, z0], [XA + Rb, z1], [XA - Rb, z1]].map(([x, z]) => pr([x, 0, z])));
  // las bolas de una capa, en filas corridas y cada una de su tamaño: en pantalla una esfera es un círculo, y las de la
  // derecha y las de arriba, que están más cerca, tapan a las otras
  function capa(z0, z1, d) {
    const r = d / 2, paso = d * 0.866, filas = Math.max(1, Math.floor((z1 - z0 - d * 0.7) / paso) + 1), n = Math.floor((2 * Rb - 0.14 * d) / (d * 1.01));
    const r1 = r * 1.14, dx = (2 * Rb - 2 * r1) / (n - 0.5), out = [];
    for (let j = 0; j < filas; j++) for (let i = 0; i < n; i++) {
      const p = [XA - Rb + r1 + (i + (j % 2 ? 0.5 : 0)) * dx + (rnd() - 0.5) * d * 0.04, 0, z0 + r * 1.1 + j * paso + (rnd() - 0.5) * d * 0.04];
      out.push([...pr(p), G.dot3(p, V3)]);
    }
    out.sort((p, q) => p[2] - q[2]);
    const R = r * KS * 0.985, brillo = R > 2.2 ? out.map(([x, y]) => circ(x - R * 0.28, y - R * 0.3, R * 0.34)) : null;
    return out.map(([x, y], i) => `<path class="sd2-bola" d="${circ(x, y, R)}"/>` + (brillo ? `<path class="sd2-bola-l" d="${brillo[i]}"/>` : "")).join("");
  }
  // las bolitas de la alúmina, en la cara del corte: puntos redondos (trazos de largo cero con la punta redonda), en filas
  // corridas. En el círculo van de su tamaño, 3,3 mm; en la vista entera, más grandes, para que se vea que es un sólido
  // en granos
  function granos(z0, z1) {
    const d = DET ? LE.alumina.d : 6.6, n = Math.floor((2 * Rb) / d) - 1, dx = (2 * Rb - 1.1 * d) / (n + 0.5), dz = d * 0.9, filas = Math.floor((z1 - z0 - d) / dz) + 1;
    let D = "", px = 0, py = 0;
    for (let j = 0; j < filas; j++) for (let i = 0; i <= n; i++) {
      const q = pr([XA - Rb + d * 0.55 + (i + (j % 2 ? 0.5 : 0) + (rnd() - 0.5) * 0.24) * dx, 0, z0 + d * 0.55 + (j + (rnd() - 0.5) * 0.24) * dz]).map((v) => Math.round(v * 10) / 10);
      if (DET && Math.hypot(q[0] - W / 2, q[1] - H / 2) > RDET + 4) continue;
      const f = (v) => { const t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, "").replace(/^(-?)0\./, "$1."); return t === "-0" || t === "" ? "0" : t; }, a = f(q[0] - px), b = f(q[1] - py);
      D += D ? `m${a}${b[0] === "-" ? "" : " "}${b}h0` : `M${q[0]} ${q[1]}h0`;
      [px, py] = q;
    }
    return `<path class="sd2-grano" style="stroke-width:${r10(d * KS * 0.86)}px" d="${D}"/>`;
  }
  const AL = LE.alumina, zt = LE.arriba.z1;
  let svg = `<path class="sd2-bolas-f" d="${cara(LE.bolas[0].z0, AL.z0)}"/>` + LE.bolas.map((b) => capa(b.z0, b.z1, b.d)).join("");
  svg += `<path class="sd2-alum" d="${cara(AL.z0, AL.z1)}"/>${granos(AL.z0, AL.z1)}`;
  // el agua: capas del mismo azul que arrancan todas en el pie del lecho y terminan cada vez más arriba, así se
  // desvanece sin costuras: entera hasta unos 160 mm y en cero a unos 260 mm
  {
    const n = 22, h0 = AL.mojada * 0.75, h1 = AL.mojada * 1.35, op = 0.78; let hecho = 0;
    for (let i = n; i >= 0; i--) { const s = i / n, meta = op * (1 - s) ** 1.1, o = 1 - (1 - meta) / (1 - hecho); hecho = meta; if (o > 0.002) svg += `<path class="sd2-mojada" fill-opacity="${o.toFixed(3)}" d="${cara(AL.z0, AL.z0 + h0 + (h1 - h0) * s)}"/>`; }
  }
  // la malla de retención y las bolas de arriba, con su cara de arriba
  svg += `<path class="sd2-malla" d="${cara(AL.z1, LE.arriba.z0)}"/><path class="sd2-bolas-f" d="${cara(LE.arriba.z0, zt)}"/>` + capa(LE.arriba.z0, zt, LE.arriba.d);
  const arribaD = pth1(half(Rb).map(([x, y]) => pr([XA + x, y, zt])));
  let sup = `<path class="sd2-bolas-f" d="${arribaD}"/>`;
  { const d = LE.arriba.d, pts = []; for (let y = -Rb + d; y < -d * 0.3; y += d * 0.9) { const w = Math.sqrt(Rb * Rb - y * y) - d * 0.5; const n = Math.max(1, Math.floor((2 * w) / (d * 1.04))); for (let i = 0; i <= n; i++) pts.push(pr([XA - w + (2 * w * i) / n, y, zt])); } sup += pts.map(([x, y]) => `<path class="sd2-bola" d="${circ(x, y, (d / 2) * KS * 0.95)}"/>`).join(""); }
  // los bordes de las capas y el contorno de la cara
  const raya = (z) => path3([[XA - Rb, 0, z], [XA + Rb, 0, z]]);
  svg += Ln(raya(AL.z1) + raya(LE.arriba.z0), { tone: "mid" }) + `<path class="iso-line" data-tone="mid" d="${cara(LE.bolas[0].z0, zt)}"/>`;
  put("lecho", [XA, -Rb * 0.4, (LE.bolas[0].z0 + zt) / 2], sup + svg, [record(A.prism(FA, half(Rb), LE.bolas[0].z0, zt, { name: "lecho", owner: "lecho" }))]);
  ANCH.BOLAS = [XA + Rb * 0.5, 0, 620];
  ANCH.BOLAS_I = [XA - Rb * 0.5, 0, 634];
  ANCH.BOLAS_ARRIBA = [XA + Rb * 0.4, 0, 2060];
  ANCH.MOJADA = [XA - Rb * 0.45, 0, 790];
  ANCH.MOJADA_D = [XA - Rb * 0.5, 0, 742];
  ANCH.SECA = [XA - Rb * 0.55, 0, 1500];
  ANCH.SECA_D = [XA + Rb * 0.5, 0, 1480];
  ANCH.BOLAS_L = [XA - Rb * 0.8, 0, 640];
  ANCH.MOJADA_T = [XA + Rb * 0.05, 0, 745];
  ANCH.RETENCION = [XA - Rb * 0.3, 0, (AL.z1 + LE.arriba.z0) / 2];
  // las flechas del aire que sube: azul mientras lleva agua, blanca después
  const y = 6;
  if (!DET) {
    arrow("flujo.A0", [[XA, y, 640], [XA, y, 940]], "agua");
    arrow("flujo.A1", [[XA, y, 1060], [XA, y, 1400]], "aire");
    arrow("flujo.A2", [[XA, y, 1530], [XA, y, 1870]], "aire");
  } else {
    arrow("flujo.D0", [[XA - 31, 5, 526], [XA - 44, 6, 533], [XA - 48, 8, 560], [XA - 46, y, 640], [XA - 46, y, 735]], "agua", { w: 5.4, h: 12, r: 4 });
    arrow("flujo.D1", [[XA + 31, 5, 526], [XA + 44, 6, 533], [XA + 48, 8, 560], [XA + 46, y, 640], [XA + 46, y, 735]], "agua", { w: 5.4, h: 12, r: 4 });
  }
}

/* ====================================================================
   4 · abajo: las boquillas, las tes, las cuatro válvulas, el cabezal de entrada con el filtro coalescente y el de
   escape con el silenciador
   ==================================================================== */
const zE = SD.zE, zX = SD.zX, LT = SD.tee.L, VX = SD.valv.x, VH = SD.valv.half;
const FDN = (x) => ({ o: [x, 0, 0], a: [0, 0, -1], u: XD, v: [0, -1, 0] });
for (const [t, xc, sg] of [["A", XA, 1], ["B", XB, -1]]) {
  if (DET && t === "B") continue;
  const zn = 482;                                                  // la cara de la boquilla
  // la boquilla: en A llega al difusor, por el eje; en B nace de la tapa
  if (t === "A") disc("A.boq", FZ(xc), zn, SD.difusor.z0, R1 + 1.5, { owner: "torreA", cls: "sd2-ss" });
  else saddle("B.boq", FDN(xc), R1 + 1.5, () => -zBo(R1 + 1.5), -zn, { owner: "torreB", cls: "sd2-ss", hosts: [A.solid(FZ(xc), ellPts(zBo, TW.Ro, 20).map(([r, z]) => [z, r]))] });
  const s1 = union(`${t}.uni`, FDN(xc), -zn, 32);
  if (DET) continue;
  pipe(`${t}.sube`, [[xc, 0, -s1], [xc, 0, zE + LT]], R1, { owner: `${t}.sube` });
  tee(`${t}.te`, [xc, 0, zE], [ZD, [0, 0, -1], [sg, 0, 0]]);
  // hacia la válvula de entrada y hacia la de escape, con su codo
  pipe(`${t}.in`, [[xc + sg * LT, 0, zE], [sg * -(VX + VH), 0, zE]], R1);
  pipe(`${t}.esc`, [[xc, 0, zE - LT], [xc, 0, zX], [sg * -(VX + VH), 0, zX]], R1, { rad: 46 });
  ANCH[`ENTRADA_${t}`] = onoff(`${t}.vin`, [sg * -VX, 0, zE], t === "A" ? PASO.entradaA : PASO.entradaB);
  ANCH[`CUERPO_ESC_${t}`] = [sg * -VX + (t === "A" ? -40 : 14), 14, zX];
  ANCH[`ESCAPE_${t}`] = onoff(`${t}.vesc`, [sg * -VX, 0, zX], t === "A" ? PASO.escapeA : PASO.escapeB);
  pipe(`${t}.in2`, [[sg * -(VX - VH), 0, zE], [sg * -LT, 0, zE]], R1);
  pipe(`${t}.esc2`, [[sg * -(VX - VH), 0, zX], [sg * -LT, 0, zX]], R1);
}
// el filtro de cabeza y vaso, en línea: la cabeza con sus dos bocas, el indicador de caída de presión, el vaso y la purga
function filtro(name, x, y, z, zBot, { purga = false } = {}) {
  const own = name, FV = FZ(x, y), hx = 48;
  box(`${name}.cabeza`, [x - hx, y - 40, z - 34], [x + hx, y + 40, z + 30], { cls: "sd2-cast", owner: own, r: 12, steps: 5 });
  for (const s of [-1, 1]) disc(`${name}.boca${s}`, FAX([x, y, z], [s, 0, 0]), hx, hx + 13, 24, { owner: own, n: 6, ph: PI / 6 });
  disc(`${name}.dp`, FV, z + 30, z + 40, 17, { owner: own, cls: "sd2-paint" });
  disc(`${name}.dpc`, FV, z + 40, z + 48, 11, { owner: own, cls: "sd2-yel" });
  const zt = z - 34, seam = (q, r) => G.arcOf(FV, q, r, P);
  disc(`${name}.tuerca`, FV, zt - 20, zt, 47, { owner: own, cls: "sd2-cast", extra: Ln(G.ribsOf(FV, zt - 20, zt, 47.2, 28, P, { seams: true }), { tone: "lo" }) });
  turned(`${name}.vaso`, FV, [[zBot, 20], [zBot + 9, 33, 1], [zBot + 26, 42], [zt - 20, 43]], { owner: own, cls: "sd2-paint", extra: Ln(seam(zBot + 60, 42.6), { tone: "faint" }) });
  if (purga) disc(`${name}.purga`, FV, zBot - 14, zBot, 12, { owner: own, cls: "sd2-cast" });
  return hx + 13;
}
if (!DET) {
  const { y: yI, x0 } = SD.entrada, CO = SD.coal;
  const hb = filtro("coal", CO.x, yI, zE, CO.zBot, { purga: true });
  ANCH.COALESCENTE_I = [CO.x - 26, yI + 26, 230];
  ANCH.COALESCENTE = [CO.x + 43 * HV[0], yI + 43 * HV[1], 250];
  // la línea que llega de la izquierda, con su unión, y la que sigue por detrás de la torre A al centro del cabezal
  const FI = FAX([0, yI, zE], XD);
  pipe("aire.llega", [[x0, yI, zE], [-790, yI, zE]], R1, { ends: [false, true], free: [true, false] });
  const su = union("aire.uni", FI, -790, 36, R1);
  pipe("aire.llega2", [[su, yI, zE], [CO.x - hb, yI, zE]], R1);
  tee("aire.codo", [0, yI, zE], [[-1, 0, 0], YD]);
  pipe("aire.sigue", [[CO.x + hb, yI, zE], [-LT, yI, zE]], R1);
  pipe("aire.entra", [[0, yI + LT, zE], [0, -LT, zE]], R1);
  tee("te.entrada", [0, 0, zE], [XD, [-1, 0, 0], [0, -1, 0]]);
  ANCH.AIRE_HUMEDO = [x0 + 60, yI + R1 * HV[1], zE - 4];
  // el poste que sostiene el filtro, detrás
  fp("coal.poste", FZ(CO.x, yI - 40), [[-20, -24], [20, -24], [20, -19], [-15, -19], [-15, 0], [-20, 0]], ZDK, zE + 4, { owner: "coal", ground: false });
  // la purga del coalescente: un tubo delgado que sale por la orilla de la base
  disc("coal.pasa", FZ(CO.x, yI), ZDK, ZDK + 4, 11, { owner: "coal.pasa", cls: "sd2-cast" });
  pipe("coal.dren", [[CO.x, yI, CO.zBot - 14], [CO.x, yI, ZDK + 4]], 5);
  // el escape: la te del centro, el tubo hacia el lector y el silenciador
  tee("te.escape", [0, 0, zX], [XD, [-1, 0, 0], YD]);
  const SI = SD.sil, FS = FAX([0, 0, zX], YD);
  pipe("esc.tubo", [[0, LT, zX], [0, SI.y0 - 24, zX]], R1);
  disc("sil.cuello", FS, SI.y0 - 24, SI.y0, 25, { owner: "sil", n: 6, ph: PI / 6 });
  const dots = []; for (let i = 0; i < 9; i++) dots.push(...G.dotsOf(FS, SI.y0 + 30 + i * 20, SI.r + 0.3, 18, P, { phase: i % 2 ? 0.17 : 0 }));
  disc("sil.cuerpo", FS, SI.y0, SI.y1, SI.r, { owner: "sil", cls: "sd2-ss", extra: Dots(dots, { size: 0.6 }) + Ln(G.arcOf(FS, SI.y0 + 14, SI.r + 0.2, P) + G.arcOf(FS, SI.y1 - 14, SI.r + 0.2, P), { tone: "lo" }) });
  const boca = Array.from({ length: 28 }, (_, i) => { const a = (TAU * i) / 28; return [20 * Math.cos(a), SI.y1 + 8.3, zX + 20 * Math.sin(a)]; });
  disc("sil.tapa", FS, SI.y1, SI.y1 + 8, SI.r - 5, { owner: "sil", cls: "sd2-cast", extra: `<path class="sd2-boca" d="${pth1(boca.map(pr))}"/>` });
  ANCH.SILENCIADOR = [SI.r * 0.2, 190, zX + SI.r * 0.98];
  arrow("flujo.llega", [[x0 - 20, yI + 60, zE + 66], [x0 + 150, yI + 60, zE + 66]], "agua");
  arrow("flujo.haciaA", [[-34, 34, zE - 44], [-150, 34, zE - 44]], "agua");
  arrow("flujo.deB", [[XB + 46, 20, 356], [XB + 46, 20, 226]], "agua");
  arrow("flujo.escape", [[0, SI.y1 + 30, zX], [0, SI.y1 + 140, zX]], "agua");
}

/* ====================================================================
   5 · arriba: las boquillas, las tes con la línea de purga y su válvula de aguja, las retenciones, el cabezal del aire
   seco, el filtro de polvo y la salida
   ==================================================================== */
if (!DET) {
  const zP = SD.zP, zS = SD.zS, RT = SD.ret, xb = SD.xBaja, PO = SD.polvo;
  for (const [t, xc, sg] of [["A", XA, 1], ["B", XB, -1]]) {
    const F = FZ(xc), zn = 2198;
    if (t === "A") disc("A.boqt", F, TW.z1 + TW.hi - 3, zn, R1 + 1.5, { owner: "torreA", cls: "sd2-ss" });
    else saddle("B.boqt", F, R1 + 1.5, () => zTo(R1 + 1.5), zn, { owner: "torreB", cls: "sd2-ss", hosts: [A.solid(F, ellPts(zTo, TW.Ro, 20).reverse().map(([r, z]) => [z, r]).reverse())] });
    union(`${t}.unt`, F, zn, zP - LT - zn);
    // la te de la purga: el brazo hacia la otra torre es de ½ in
    tee(`${t}.tet`, [xc, 0, zP], [ZD, [0, 0, -1], [sg, 0, 0]], { rcs: [SD.tee.rc, SD.tee.rc, 15] });
    // la retención, vertical
    const open = t === "A" ? PASO.retA : PASO.retB, cls = open ? "sd2-cast" : "sd2-cerrada", zc = (RT.z0 + RT.z1) / 2, hr = (RT.z1 - RT.z0) / 2;
    pipe(`${t}.arr`, [[xc, 0, zP + LT], [xc, 0, RT.z0]], R1);
    valveBody(`${t}.ret`, FZ(xc, 0, zc), hr, 23, 29, { owner: `${t}.ret`, cls });
    ANCH[`RETENCION_${t}`] = [xc + 27 * HV[0], 27 * HV[1], zc];
  }
  // el cabezal del aire seco: de la retención de A a la te de B, y de ahí a la derecha y abajo
  tee("te.seco", [XB, 0, zS], [XD, [-1, 0, 0], [0, 0, -1]]);
  pipe("seco.A", [[XA, 0, RT.z1], [XA, 0, zS], [XB - LT, 0, zS]], R1, { rad: 64 });
  pipe("seco.B", [[XB, 0, RT.z1], [XB, 0, zS - LT]], R1);
  const hb = 61;
  // la línea que baja, en tres tramos: cada uno termina en la abrazadera de un soporte
  const ZSOP = [1905, 1640], cab = [xb, 0, 0], en = (z) => [cab[0], 0, z];
  pipe("seco.baja0", [[XB + LT, 0, zS], en(zS), en(ZSOP[0] + 11)], R1, { rad: 46 });
  pipe("seco.baja1", [en(ZSOP[0] - 11), en(ZSOP[1] + 11)], R1);
  pipe("seco.baja2", [en(ZSOP[1] - 11), en(PO.z), [PO.x - hb, 0, PO.z]], R1, { rad: 46 });
  filtro("polvo", PO.x, 0, PO.z, PO.zBot);
  ANCH.POLVO_C = [PO.x - 34, 20, PO.z + 30];
  ANCH.POLVO = [PO.x + 43 * HV[0], 43 * HV[1], 1330];
  // la salida: la te del indicador del punto de rocío y la línea que sigue hacia atrás, a la red
  const xd = PO.x + 130, yF = SD.salida.y1;
  pipe("sale.a", [[PO.x + hb, 0, PO.z], [xd - LT, 0, PO.z]], R1);
  tee("te.rocio", [xd, 0, PO.z], [[0, -1, 0], [-1, 0, 0], ZD]);
  // el indicador: la rosca, el cuello y la cabeza con su pantalla
  const FR = FZ(xd, 0, PO.z);
  disc("rocio.rosca", FR, LT, LT + 12, 17, { owner: "rocio", n: 6, ph: PI / 6 });
  disc("rocio.cuello", FR, LT + 12, LT + 40, 9, { owner: "rocio", cls: "sd2-ss" });
  box("rocio.cabeza", [xd - 32, -20, PO.z + LT + 40], [xd + 32, 20, PO.z + LT + 90], { cls: "sd2-paint", owner: "rocio", r: 6, steps: 4, inner: `<path class="sd2-pantalla" d="${pth1([[-19, 52], [19, 52], [19, 76], [-19, 76]].map(([u, v]) => pr([xd + u, 20.3, PO.z + LT + v])))}"/>` });
  ANCH.ROCIO = [xd, 20, PO.z + LT + 80];
  pipe("sale.b", [[xd, -LT, PO.z], [xd, yF, PO.z]], R1, { ends: [true, false], free: [false, true] });
  ANCH.AIRE_SECO = [xd, yF + 60, PO.z + R1];
  // los dos soportes de la línea que baja, en la virola de B
  for (const [i, z] of ZSOP.entries()) {
    const x0 = XB + TW.Ro;
    disc(`soporte${i}.abrazadera`, FZ(xb), z - 11, z + 11, R1 + 6, { owner: `soporte${i}`, cls: "sd2-paint" });
    box(`soporte${i}.brazo`, [x0 - 0.6, -9, z - 11], [xb - R1 - 5.8, 9, z + 11], { cls: "sd2-paint", owner: `soporte${i}` });
  }
  // la línea de purga, con la válvula de aguja en el centro
  const xv = 36;
  pipe("purga.a", [[XA + LT, 0, zP], [-xv, 0, zP]], R12);
  pipe("purga.b", [[xv, 0, zP], [XB - LT, 0, zP]], R12);
  { const c = [0, 0, zP], F = { o: c, a: XD, u: YD, v: ZD }, { rBody, host } = valveBody("aguja", F, xv, 16, 19, { owner: "aguja", cls: "sd2-cast" });
    saddle("aguja.bonete", { o: c, a: ZD, u: YD, v: XD }, 10, (t) => Math.sqrt(Math.max(0, rBody(10 * Math.sin(t)) ** 2 - (10 * Math.cos(t)) ** 2)) - 0.4, 32, { owner: "aguja", cls: "sd2-cast", hosts: [host] });
    const FV = FZ(...c);
    disc("aguja.tuerca", FV, 32, 42, 14, { owner: "aguja", cls: "sd2-cast", n: 6 });
    disc("aguja.vastago", FV, 42, 62, 4.6, { owner: "aguja", cls: "sd2-ss" });
    disc("aguja.perilla", FV, 62, 74, 21, { owner: "aguja", cls: "sd2-cerrada", extra: Ln(G.ribsOf(FV, 62, 74, 21.2, 18, P, { seams: true }), { tone: "lo" }) });
    ANCH.PURGA = [96, R12 * HV[1], zP - 4]; ANCH.AGUJA = [19 * HV[0], 19 * HV[1], zP - 4]; }
  // el manómetro y, debajo, la válvula de seguridad de cada torre, en la virola y del lado de afuera: en A a la izquierda,
  // un poco detrás del corte, y en B a la derecha
  const FI2 = (xc, phi, zI) => { const rd = radial(phi); return { o: [xc, 0, zI], a: rd, u: [-rd[1], rd[0], 0], v: ZD }; };
  const curva = (a) => (t) => Math.sqrt(TW.Ro ** 2 - (a * Math.cos(t)) ** 2) - 0.4;
  for (const [t, xc] of [["A", XA], ["B", XB]]) {
    const host = [A.solid(FZ(xc), [[TW.z0, TW.Ro], [TW.z1, TW.Ro]])], tor = `torre${t}`;
    { const zI = SD.inst.man, F = FI2(xc, t === "A" ? 190 : 350, zI), rd = F.a, pt = (s, z = 0) => [xc + s * rd[0], s * rd[1], zI + z];
      saddle(`${t}.man.toma`, F, 10, curva(10), TW.Ro + 22, { owner: tor, cls: "sd2-ss", hosts: host });
      pipe(`${t}.man.tubo`, [pt(TW.Ro + 22), pt(TW.Ro + 84), pt(TW.Ro + 84, 40)], 6, { rad: 18 });
      const Rm = 34, cg = G.sub3(pt(TW.Ro + 84, 40 + Rm - 1), [HV[0] * 8, HV[1] * 8, 0]);
      gauge(`${t}.man`, cg, HV, Rm, { owner: `${t}.man`, needle: t === "A" ? 0.7 : 0 });
      ANCH[`MANOMETRO_${t}`] = cg; }
    { const zI = SD.inst.psv, F = FI2(xc, t === "A" ? 190 : 350, zI), rd = F.a, pt = (s, z = 0) => [xc + s * rd[0], s * rd[1], zI + z], rp = TW.Ro + 62;
      saddle(`${t}.psv.toma`, F, 12, curva(12), TW.Ro + 22, { owner: tor, cls: "sd2-ss", hosts: host });
      const cc = pt(rp);
      pipe(`${t}.psv.tubo`, [pt(TW.Ro + 22), cc, pt(rp, 32)], 9, { rad: 20 });
      const FP = FZ(...cc);
      disc(`${t}.psv.hex`, FP, 32, 44, 17, { owner: `${t}.psv`, n: 6 });
      turned(`${t}.psv.cuerpo`, FP, [[44, 13], [84, 13], [90, 10]], { owner: `${t}.psv`, cls: "sd2-cast", extra: Dots(G.dotsOf(FP, 58, 13.2, 6, P), { size: 0.8 }) });
      disc(`${t}.psv.vastago`, FP, 90, 104, 4, { owner: `${t}.psv`, cls: "sd2-ss" });
      disc(`${t}.psv.tapa`, FP, 104, 109, 8, { owner: `${t}.psv`, cls: "sd2-yel" });
      ANCH[`SEGURIDAD_${t}`] = pt(rp, 66); }
  }
  // el tablero, sobre dos platinas soldadas a las virolas, y los tubos del aire de mando a los cuatro actuadores
  {
    const TB = SD.tablero, yb = TB.y0, h = 14, xs = TW.x - Math.sqrt(TW.Ro ** 2 - (yb - 3) ** 2);
    TB.plat.forEach((z, i) => box(`tablero.platina${i}`, [-xs - 0.6, yb - 6, z - h], [xs + 0.6, yb, z + h], { cls: "sd2-paint", owner: "platinas" }));
    const f = (x, z) => pr([x, TB.y1 + 0.3, z]);
    const q = (x0, x1, z0, z1) => pth1([f(x0, z0), f(x1, z0), f(x1, z1), f(x0, z1)]);
    const pil = [-45, -15, 15, 45].map((x) => { const c = Array.from({ length: 16 }, (_, i) => f(x + 8 * Math.cos((TAU * i) / 16), 868 + 8 * Math.sin((TAU * i) / 16))); return [x, pth1(c)]; });
    const cara = Ln(q(-TB.x + 9, TB.x - 9, TB.z0 + 9, TB.z1 - 9), { tone: "faint" }) + `<path class="sd2-pantalla" d="${q(-48, 48, 915, 978)}"/>` +
      pil.map(([x, d]) => `<path class="${x === -45 || x === 45 ? "sd2-piloto" : "sd2-piloto-o"}" d="${d}"/>`).join("");
    box("tablero", [-TB.x, TB.y0, TB.z0], [TB.x, TB.y1, TB.z1], { cls: "sd2-paint", r: 4, steps: 3, extra: cara });
    ANCH.TABLERO = [TB.x * 0.5, TB.y1, 1000];
    const AC = SD.valv.act;
    for (const sg of [-1, 1]) for (const [zv, x0, y0] of [[zE, 34, -10], [zX, 62, -22]]) {
      const zc = zv + (AC.z0 + AC.z1) / 2 + 26, n = `mando.${sg < 0 ? "A" : "B"}.${zv === zE ? "in" : "esc"}`;
      pipe(n, [[sg * x0, y0, TB.z0], [sg * x0, y0, zc], [sg * (VX - Math.sqrt(AC.r ** 2 - 36)), -6, zc]], 3.2, { rad: 14, cls: "sd2-mando", maxLength: 90 });
    }
  }
  // las flechas: la que baja en B por fuera de la virola (blanca arriba, azul abajo) y las del aire seco
  const fr = (x, z, d = TW.Ro + 9) => [x + d * HV[0], d * HV[1], z];
  arrow("flujo.B0", [fr(XB, 1960), fr(XB, 1640)], "aire");
  arrow("flujo.B1", [fr(XB, 1210), fr(XB, 890)], "agua");
  arrow("flujo.seco", [[-90, 42, zS + 26], [90, 42, zS + 26]], "aire");
  arrow("flujo.purga", [[-172, 0, zP + 34], [-62, 0, zP + 34]], "aire");
  arrow("flujo.baja", [[xb + 46, 20, 2330], [xb + 46, 20, 2080]], "aire");
  arrow("flujo.sale", [[xd, yF - 34, PO.z], [xd, yF - 200, PO.z]], "aire");
}

/* ====================================================================
   6 · la persona de referencia, de pie al lado de la torre B
   ==================================================================== */
if (!DET) {
  const per = personaDePie({ P, pie: [PER.x, PER.y, 0], rumbo: PER.rumbo, mm: 1, adelante: "izq" });
  per.shapes.forEach(record);
  put("persona", per.ref, per.svg, per.shapes);
  ANCH.PERSONA = per.anclas.PECHO;
  ANCH.CABEZA = [PER.x + 55, PER.y, 1640];
}

/* ====================================================================
   salida: orden, SVG, hoja y audit
   ==================================================================== */
if (process.env.SD_ITEM) {
  for (const nm of process.env.SD_ITEM.split(",")) {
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
const CSS = `.sd2-ss{${shades(...ACERO)}}.sd2-cast{${shades(...FUND)}}.sd2-paint{${shades(...PINT)}}.sd2-cerrada,.sd2-mando{${shades(...CAUC)}}.sd2-yel{${shades(...AMAR)}}.sd2-cut{${flat("#AEB4BA")}}
.sd2-hueco{fill:#8A96A3;stroke:none}.sd2-malla{fill:#EEF0F2;stroke:#525C64;stroke-width:.5px}.sd2-hilo{fill:none;stroke:#525C64;stroke-width:.35px}
.sd2-bolas-f{fill:#B9A06B;stroke:none}.sd2-bola{fill:#EADBB5;stroke:#8E7A4C;stroke-width:.3px}.sd2-bola-l{fill:#F6EED8;stroke:none}
.sd2-alum{fill:#D2CFC8;stroke:none}.sd2-grano{fill:none;stroke:#EFEDE9;stroke-linecap:round}.sd2-mojada{fill:#5E94C8;stroke:none}
.sd2-dial{fill:#fff;stroke:none}.sd2-placa{fill:#F7F8F9;stroke:none}.sd2-pantalla{fill:#525C64;stroke:none}.sd2-piloto{fill:#F0D257;stroke:#525C64;stroke-width:.5px}.sd2-piloto-o{fill:#fff;stroke:#525C64;stroke-width:.5px}.sd2-boca{fill:#525C64;stroke:none}
.sd2-agua-o,.sd2-aire-o{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:4px}.sd2-agua,.sd2-aire{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:2.2px}
.sd2-aire-o{stroke:#525C64}.sd2-aire{stroke:#fff}.sd2-aire-p{fill:#fff;stroke:#525C64;stroke-width:1px;stroke-linejoin:round}
.sd2-agua-o{stroke:#fff}.sd2-agua{stroke:#1F5F99}.sd2-agua-p{fill:#1F5F99;stroke:#fff;stroke-width:.8px;stroke-linejoin:round}
.sd2-det-fondo{fill:#fff;stroke:none}.sd2-det-marco{fill:none;stroke:#525C64;stroke-width:1px}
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
const NOMBRE = DET ? "El pie del lecho de la torre A, ampliado" : "Secador de aire sin calor de dos torres";
const svg = DET
  ? k.figureSvg({ width: W, height: H, label: NOMBRE, body: [`<style>${CSS}</style><defs><clipPath id="sd2Det"><circle cx="${W / 2}" cy="${H / 2}" r="${RDET}"/></clipPath></defs><g class="sd2-items" clip-path="url(#sd2Det)"><circle class="sd2-det-fondo" cx="${W / 2}" cy="${H / 2}" r="${RDET}"/>${groupsSvg.join("")}</g><circle class="sd2-det-marco" cx="${W / 2}" cy="${H / 2}" r="${RDET}"/>`] })
  : k.figureSvg({ width: W, height: H, label: NOMBRE, body: [`<style>${CSS}</style><g class="sd2-items">${groupsSvg.join("")}</g>`] });
const OUT = join(HERE, "out");
mkdirSync(OUT, { recursive: true });
const svgOut = compact(svg), base = DET ? "detalle" : "fig";
writeFileSync(join(OUT, `${base}.svg`), svgOut);
writeFileSync(join(OUT, "fig.css"), k.ISO_CSS);
writeFileSync(DET ? join(OUT, "preview-detalle.html") : join(HERE, "preview.html"), k.pageHtml({ title: NOMBRE, theme: "light", width: DET ? 420 : 1000, body: `<div class="iso-stage">${svgOut}</div>`, script: "" }));
console.log("items", R_.items.length, "scale", KS.toFixed(4), W, "x", H, "svg", Math.round(svgOut.length / 1024), "KB");
writeFileSync(join(OUT, `${base}_data.json`), JSON.stringify({ P, W, H, ANCLAS: ANCH, CDET, MDET, RDET }));
// los tubos delgados del aire de mando pasan por delante de la línea del aire húmedo, a unos 200 mm: en pantalla se
// cruzan cerca del codo y de la te, y así se leen
if (!FAST) A.auditOrExit(R_, PA, { crowd: [["mando*", "aire.sigue*"], ["mando*", "aire.entra*"]] });
