/* ====================================================================
   La columna de pared mojada de laboratorio en isométrico (skill anatomy), para el capítulo 38 del libro.
   Concepto: un tubo de vidrio vertical, entero (es transparente: la película y el gas se ven a través), por cuya pared
   interna baja una película de agua mientras el gas sube por el centro. Arriba, la cabeza: la cámara de calma de
   vidrio, donde el agua entra por la placa de abajo, sube por la placa perforada y rebosa por el vertedero (el borde del
   tubo, biselado por fuera) para formar la película; el gas sale por el centro de la placa de arriba. Abajo, el pie: el
   gas entra por un costado a la cámara de distribución, sube por la placa perforada y por el centro del anillo colector,
   que recibe el agua del labio y la lleva por el drenaje al sello hidráulico en U. Sobre el bastidor de perfiles: el
   tanque de carga de nivel constante, la válvula de aguja y el rotámetro del agua (a la izquierda), el soplador, el
   rotámetro del gas, el cilindro y el manómetro en U (a la derecha), tres termómetros y dos tomas de muestra; la mesa
   con la bandeja de goteo y la persona de referencia (../persona.mjs, personaDePie) leyendo el rotámetro del agua.
   --detalle: un tramo de la pared, cortado por el plano que pasa por el eje: el vidrio, la película de agua con su
   espesor, la interfaz y el gas que sube con su capa límite.
   Uso: node build.mjs [--audit] [--fast] [--orden] [--detalle]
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
const X = await import(join(HERE, "../columna-platos/xprism.mjs"));
const { TS } = await import(join(HERE, "geo.mjs"));
const { personaDePie, CSS_PERSONA } = await import(join(HERE, "../persona.mjs"));
const FAST = process.argv.includes("--fast");
const DET = process.argv.includes("--detalle");
const STEP = Number(process.env.PM_STEP || (DET ? 2 : 0.6));
const PI = Math.PI, TAU = 2 * Math.PI, D2R = PI / 180;
const XD = [1, 0, 0], YD = [0, 1, 0], ZD = [0, 0, 1];
const ANCH = {};
const TU = TS.tubo, PE = TS.pie, CB = TS.cabeza, BS = TS.bastidor, TQ = TS.tanque, SL = TS.sello, MN = TS.manometro;
const ri = TU.ri, ro = TU.ri + TU.t, ef = TS.pelicula.e, rf = ri - ef;
const radial = (phi) => [Math.cos(phi * D2R), Math.sin(phi * D2R), 0];

/* ---------- la cámara ---------- */
const DT = TS.detalle;
const W_ = DET ? 2 * DT.RDET + 20 : 1000, H_ = DET ? 2 * DT.RDET + 20 : 1700;
const EXT = [
  [BS.x + 20, BS.pie[0], 0], [-BS.x - 20, BS.pie[0], 0], [BS.x + 20, BS.mesa.y1, 0], [-BS.x - 20, BS.mesa.y1, 0],
  [-BS.x - 20, BS.y - 20, TQ.z0 + TQ.alto + 120], [BS.x + 20, BS.estante.y1, BS.alto + 10], [CB.salida.lado + 170, 0, CB.salida.sube + 40],
  [TQ.x, -460, TQ.z0 + TQ.alto + 120], [TS.cilindro.x + 100, TS.cilindro.y - 100, 0], [TS.cilindro.x + 100, TS.cilindro.y + 100, 1000],
  [TS.persona.x - 250, TS.persona.y + 250, 0], [TS.persona.x, TS.persona.y, 1800],
];
const PMAIN = k.fitProjection(EXT, 1000, 1700, { pad: 14, azimuth: TS.AZ, elevation: TS.EL });
const CDET = [DT.x, DT.y, DT.z], RDET = DT.RDET, MDET = RDET / (DT.r * PMAIN.scale);
const P = DET ? (() => { const Q = { origin: [0, 0], scale: PMAIN.scale * MDET, azimuth: DT.AZ, elevation: DT.EL }; const c = k.iso(CDET, Q); Q.origin = [W_ / 2 - c[0], H_ / 2 - c[1]]; return Q; })() : PMAIN;
const C = X.xCam(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const V3 = G.viewOf(P), L3 = G.lightOf(P);
const KS = G.scaleOf(P);
const PHV = Math.atan2(V3[1], V3[0]) / D2R;                      // el lado del lector, alrededor de un eje vertical
const VH = G.unit3([V3[0], V3[1], 0]);
const pr = (p) => C.pr(p[0], p[1], p[2]);
const r10 = (v) => { const t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ""); return t === "-0" ? "0" : t; };
const r100 = (v) => { const t = (Math.round(v * 100) / 100).toFixed(2).replace(/\.?0+$/, ""); return t === "-0" ? "0" : t; };
const rr = DET ? r100 : r10;
const pth1 = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + rr(x) + " " + rr(y)).join("") + "Z";
const pthO = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + rr(x) + " " + rr(y)).join("");
const seg = (a, b) => { const p = pr(a), q = pr(b); return `M${rr(p[0])} ${rr(p[1])}L${rr(q[0])} ${rr(q[1])}`; };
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
const keyOfN = (n) => { const b = BAND(G.dot3(n, L3)); return b >= 4 ? `<path class="iso-top" d="D"/>` : `<path class="iso-shade" data-shade="${b}" d="D"/>`; };
const faceSvg = (d, cls, tone = "mid", n = null) => `<g class="iso-solid ${cls}"><path class="iso-fill" d="${d}"/>${n ? keyOfN(n).replace("D", d) : `<path class="iso-shade" data-shade="0" d="${d}"/>`}<path class="iso-line iso-edge" data-tone="${tone}" d="${d}"/></g>`;

/* ---------- piezas sencillas ---------- */
function box(name, [x0, y0, z0], [x1, y1, z1], { cls = "pm-perfil", owner = name, ref, rec = true, ground = false, extra = "", r = 0 } = {}) {
  const plan = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r };
  const sh = A.box([x0, y0, z0], [x1, y1, z1], { name, owner, ...(ground ? { ground } : {}) });
  if (rec) record(sh);
  put(name, ref || [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], wrap(S(k.slabOf(plan, z0, z1 - z0, P, 1, 0), { tone: "mid" }), cls) + extra, [sh]);
  return sh;
}
const ngon = (r, m, ph = 0) => Array.from({ length: m }, (_, i) => { const t = (TAU * i) / m + ph; return [r * Math.cos(t), r * Math.sin(t)]; });
function disc(name, F, s0, s1, r, { cls = "pm-ss", owner = name, n = 0, ph = 0, ref, cut, extra = "", rec = true, seated, ground = false } = {}) {
  const m = n || Math.max(16, Math.min(72, Math.round((r * KS) / 1.1)));
  const sh = A.disc(F, Math.min(s0, s1), Math.max(s0, s1), r, { name, owner, ...(cut ? { cut } : {}), ...(seated ? { seated } : {}), ...(ground ? { ground } : {}) });
  if (rec) record(sh);
  put(name, ref || G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), X.prismSvg(C, ngon(r, m, ph), Math.min(s0, s1), Math.max(s0, s1), { F, tone: "mid", cls }) + extra, [sh]);
  return sh;
}
function ball(name, c, Rb, { cls = "pm-ss", owner = name } = {}) {
  const sh = record(A.ball(c, Rb, { name, owner }));
  put(name, c, wrap(S(G.sphereOf(c, Rb, P), { tone: "mid" }), cls), [sh]);
  return { c, Rb };
}
const entry = (Rb, r) => Math.sqrt(Math.max(0, Rb * Rb - r * r)) - 0.3;
const onBall = (b, d, r) => G.add3(b.c, G.mul3(G.unit3(d), entry(b.Rb, r)));
function turned(name, F, meridian, { cls = "pm-ss", extra = "", owner = name, steps = 48, rec = true, ground = false } = {}) {
  const paths = G.lathe(meridian, F, P, { steps });
  const sh = A.lathe(F, meridian, { name, owner, ...(ground ? { ground } : {}) });
  if (rec) record(sh);
  const s0 = Math.min(...meridian.map((q) => q[0])), s1 = Math.max(...meridian.map((q) => q[0]));
  put(name, G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), wrap(S(paths, { tone: "mid" }), cls) + extra, [sh]);
  return sh;
}
const FZp = (x, y) => ({ o: [x, y, 0], a: ZD, u: XD, v: YD });

/* ---------- el barrido: una sección (s, r) que gira alrededor de un eje, cara por cara, de atrás hacia adelante ---------- */
function sweepSvg({ F, profile, a0, a1, steps = 0, skip = [], cls = "pm-ss", tone = "mid", noEdge = [] }) {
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
    if (vis(fa) !== vis(fb) || (vis(fa) && vis(fb))) edges.get(later(fa, fb)).push([Pg[i][j], Pg[i + 1][j]]);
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
    for (const [p, q] of edges.get(f)) { const a = pr(p), b = pr(q); runE.push("M" + rr(a[0]) + " " + rr(a[1]) + "L" + rr(b[0]) + " " + rr(b[1])); }
  }
  flush();
  return out.join("");
}

/* ---------- los cortes del audit ---------- */
const BIG = 30000;
const halfSpaceAt = (n, o) => { n = G.unit3(n); const p = G.unit3(Math.abs(n[2]) < 0.9 ? G.cross3(ZD, n) : G.cross3(XD, n)); return A.orientedBox(G.add3(o, G.mul3(n, BIG)), [n, p, G.cross3(n, p)], [BIG, BIG, BIG], { name: "corte" }); };
const wedgeCutsF = (F, a0, a1) => { const p0 = a0 * D2R, p1 = a1 * D2R; return [halfSpaceAt(G.sub3(G.mul3(F.u, Math.sin(p0)), G.mul3(F.v, Math.cos(p0))), F.o), halfSpaceAt(G.add3(G.mul3(F.u, -Math.sin(p1)), G.mul3(F.v, Math.cos(p1))), F.o)]; };
const FY = { o: [0, 0, 0], a: YD, u: XD, v: ZD };
const FZ = { o: [0, 0, 0], a: ZD, u: XD, v: YD };
// una pieza entera alrededor de un eje vertical va en cuatro cuartos, dos detrás y dos delante (del lado del lector)
const SECT = [[PHV - 90, PHV], [PHV, PHV + 90], [PHV + 90, PHV + 180], [PHV + 180, PHV + 270]];
const SEMI = [[180, 270], [270, 360]];                         // la mitad de atrás (y ≤ 0), en el corte del detalle
const delante = (a0, a1) => { const am = (a0 + a1) / 2; return Math.cos((am - PHV) * D2R) > 0; };

/* una pieza de revolución alrededor de un eje vertical en (xa, ya): prof en (r, z) */
function revV(name, prof, { xa = 0, ya = 0, cls = "pm-ss", owner = name, sectors = SECT, skip = [], extras = null, steps0 = 5, noEdge = [], ground = false, rec = true, clsDe = null } = {}) {
  const F = FZp(xa, ya);
  const profile = prof.map(([r, z]) => [z, r]);
  const rmax = Math.max(...prof.map((q) => q[0])), zc = prof.reduce((q, p) => q + p[1], 0) / prof.length;
  for (const [a0, a1] of sectors) {
    const steps = Math.max(3, Math.round((a1 - a0) / steps0));
    const c = clsDe ? clsDe(a0, a1) : cls;
    const svg = sweepSvg({ F, profile, a0: a0 * D2R, a1: a1 * D2R, cls: c, skip, steps, noEdge }) + (extras ? extras(a0, a1) : "");
    const sh = A.lathe(F, profile, { name: `${name}.${Math.round(a0)}`, owner, cut: wedgeCutsF(F, a0, a1), ...(ground ? { ground } : {}) });
    if (rec) record(sh);
    const am = ((a0 + a1) / 2) * D2R;
    put(sectors.length > 1 ? `${name}.${Math.round(a0)}` : name, [xa + rmax * 0.8 * Math.cos(am), ya + rmax * 0.8 * Math.sin(am), zc], svg, [sh]);
  }
}
/* una cara del corte del detalle: polígono en (x, z) en el plano y = 0 */
function cap(name, polyXZ, { cls = "pm-vidrio-corte", owner = name, extra = "", rec = true, ground = false } = {}) {
  const d = pth1(polyXZ.map(([x, z]) => pr([x, 0, z])));
  const sh = A.prism(FY, polyXZ, -0.03, 0, { name, owner, ...(ground ? { ground } : {}) });
  if (rec) record(sh);
  const cx = polyXZ.reduce((q, p) => q + p[0], 0) / polyXZ.length, cz = polyXZ.reduce((q, p) => q + p[1], 0) / polyXZ.length;
  put(name, [cx, 0, cz], faceSvg(d, cls) + extra, [sh]);
}
const ringRZ = (r0, r1, z0, z1) => [[r0, z0], [r1, z0], [r1, z1], [r0, z1]];
// los puntos de los pernos o de los orificios sobre una cara horizontal, en la mitad que se ve
function dotsOnTop(xa, ya, z, r, n, { all = false, size = 0.7, ph = 0.5 } = {}) {
  const pts = [];
  for (let i = 0; i < n; i++) { const t = ((i + ph) / n) * TAU; if (all || Math.cos(t - PHV * D2R) > -0.3) pts.push(at([xa + r * Math.cos(t), ya + r * Math.sin(t), z + 0.4])); }
  return Dots(pts, { size, tone: "mid" });
}

/* ---------- las flechas del flujo: un trazo a lo largo de puntos 3D, con la punta ---------- */
function arrow(name, P3, { head = 9, w = 4, cls = "pm-flujo", hcls = "pm-flecha", shift = 0 } = {}) {
  const sc = P3.map(at), n = sc.length;
  const hw = (w * 0.6) / KS;
  // shift: el registro se corre hacia el lector por la visual (no cambia en pantalla), para que la flecha se pinte encima
  const shapes = [A.tube(P3.map((p) => G.add3(p, G.mul3(V3, shift))), hw)];
  const b = sc[n - 1];
  let j = n - 2; while (j > 0 && Math.hypot(sc[j][0] - b[0], sc[j][1] - b[1]) < head) j--;
  const a = sc[j], Lh = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / Lh, uy = (b[1] - a[1]) / Lh;
  const base = [b[0] - ux * head, b[1] - uy * head];
  const d = sc.slice(0, j + 1).map(([x, yy], i) => (i ? "L" : "M") + rr(x) + " " + rr(yy)).join("") + "L" + rr(base[0]) + " " + rr(base[1]);
  const tr = `M${rr(b[0])} ${rr(b[1])}L${rr(base[0] - uy * w)} ${rr(base[1] + ux * w)}L${rr(base[0] + uy * w)} ${rr(base[1] - ux * w)}Z`;
  put(name, P3[Math.floor(n / 2)], `<path class="${cls}" d="${d}"/><path class="${hcls}" d="${tr}"/>`, shapes);
}

/* ---------- los tubos de las líneas ---------- */
function tubeShape(part) {
  const pts = [], rs = [];
  part.points.forEach((q, i) => { if (!pts.length || G.len3(G.sub3(q, pts[pts.length - 1])) > 1 || i === part.points.length - 1) { if (pts.length > 1 && i === part.points.length - 1 && G.len3(G.sub3(q, pts[pts.length - 1])) <= 1) { pts.pop(); rs.pop(); } pts.push(q); rs.push(part.radii[i]); } });
  return A.tube(pts, rs);
}
function route(name, ctl, r, bend, { cls = "pm-ss", owner = name, ends = [true, true], free = [false, false], maxLength = 260 } = {}) {
  const line = G.fillet(ctl, bend, 12, { P, tube: r });
  R_.route(name, line.map((p) => p.map((v) => v * U)), r * U, { owner, gaps: [], ends, free, piece: "frame", move: [0, 0, 0], ride: "frame" });
  tubePieces(line, r, P, { maxLength, spacing: Math.max(2, Math.min(40, r * 0.5)), gaps: [], caps: true, breaks: [] }).forEach((part, index) => {
    R_.put({ piece: "frame", ride: "frame", at: part.mid.map((v) => v * U), svg: wrap(tubeSvg(part, { tone: "mid" }), cls), move: [0, 0, 0], name: `${name}:${index}`, route: name, chunk: index, shapes: [cm(tubeShape(part))] });
  });
  return line;
}

/* ---------- el termómetro de carátula: el vástago desde la base hacia arriba y la carátula mirando al lector ---------- */
function termometro(name, base, largo, Rd, { owner = name } = {}) {
  const Fs = { o: base, a: ZD, u: XD, v: YD };
  disc(`${name}.vastago`, Fs, 0, largo, 3, { cls: "pm-ss", owner });
  const c = G.add3(base, [0, 0, largo + Rd]);
  const v = ZD, u = G.unit3(G.cross3(ZD, VH));
  const F = { o: c, a: VH, u, v };
  const pts = (r, s) => Array.from({ length: 40 }, (_, i) => pr(G.add3(G.add3(c, G.mul3(VH, s)), G.add3(G.mul3(u, r * Math.cos((TAU * i) / 40)), G.mul3(v, r * Math.sin((TAU * i) / 40))))));
  let ticks = "";
  for (let i = 0; i <= 8; i++) {
    const t = (-225 + (270 * i) / 8) * D2R, d = (r) => G.add3(G.add3(c, G.mul3(VH, 6.4)), G.add3(G.mul3(u, -r * Math.cos(t)), G.mul3(v, -r * Math.sin(t))));
    ticks += seg(d(Rd * 0.62), d(Rd * 0.76));
  }
  const ta = 30 * D2R, tip = G.add3(G.add3(c, G.mul3(VH, 6.6)), G.add3(G.mul3(u, -Rd * 0.6 * Math.cos(ta)), G.mul3(v, Rd * 0.6 * Math.sin(ta))));
  const face = `<path class="pm-esfera" d="${pth1(pts(Rd * 0.82, 6.3))}"/>` + Ln(ticks, { tone: "mid" }) + `<path class="pm-aguja" d="${seg(G.add3(c, G.mul3(VH, 6.6)), tip)}"/>`;
  disc(`${name}.caja`, F, -6, 6, Rd, { cls: "pm-ss", owner, extra: face });
  return c;
}
/* la toma de muestra: un niple corto con su tapa de septo de caucho, a lo largo de F.a desde s0 */
function toma(name, F, s0, largo, { owner = name, ro: rn = 4 } = {}) {
  disc(`${name}.niple`, F, s0, s0 + largo, rn, { cls: "pm-ss", owner });
  disc(`${name}.septo`, F, s0 + largo, s0 + largo + 8, rn + 3.5, { cls: "pm-caucho", owner });
  return G.add3(F.o, G.mul3(F.a, s0 + largo + 8));
}

/* ====================================================================
   1 · el bastidor: los parales de perfil con sus pies, los travesaños de atrás, la mesa con sus patas y el estante del
   tanque con sus brazos
   ==================================================================== */
const ha = BS.a / 2;
{
  const own = "bastidor";
  for (const s of [-1, 1]) {
    const x = s * BS.x;
    box(`bastidor.pie${s}`, [x - ha, BS.pie[0], 0], [x + ha, BS.pie[1], BS.a], { owner: own, ground: true, extra: Ln(seg([x, BS.pie[0] + 4, BS.a + 0.4], [x, BS.pie[1] - 4, BS.a + 0.4]), { tone: "faint" }) });
    box(`bastidor.paral${s}`, [x - ha, BS.y - ha, BS.a], [x + ha, BS.y + ha, BS.alto], { owner: own, extra: Ln(seg([x, BS.y + ha + 0.4, BS.a + 6], [x, BS.y + ha + 0.4, BS.alto - 6]), { tone: "faint" }) });
  }
  for (const [z0, z1] of BS.travesanos) box(`bastidor.trav${z0}`, [-BS.x + ha, BS.y - ha, z0], [BS.x - ha, BS.y + ha, z1], { owner: own });
  // la mesa: las patas de adelante y la placa, que se apoya en el travesaño de abajo
  const M = BS.mesa, xm = BS.x - ha;
  for (const s of [-1, 1]) box(`mesa.pata${s}`, [s > 0 ? M.patas - BS.a : -M.patas, M.y1 - BS.a, 0], [s > 0 ? M.patas : -M.patas + BS.a, M.y1, M.z], { owner: own, ground: true });
  box("mesa.placa", [-xm, BS.y + ha, M.z], [xm, M.y1, M.z + M.t], { cls: "pm-paint", owner: own });
  ANCH.MESA = [-200, 150, M.z + M.t];
  // el estante del tanque: los brazos sobre los parales y la placa
  const zE = BS.travesanos[4];
  for (const s of [-1, 1]) box(`estante.brazo${s}`, [s * BS.x - ha, BS.y + ha, zE[0]], [s * BS.x + ha, BS.estante.y1, zE[1]], { owner: own });
  box("estante.placa", [-BS.x - ha, BS.y - ha, BS.alto], [BS.x + ha, BS.estante.y1, BS.alto + BS.estante.t], { cls: "pm-paint", owner: own });
  ANCH.BASTIDOR = [BS.x, BS.y + ha, 1200];
}
const ZM = BS.mesa.z + BS.mesa.t;                     // la cara de arriba de la mesa
const ZE = BS.alto + BS.estante.t;                    // la del estante
const ZEb = BS.alto;                                  // la de abajo del estante

/* ====================================================================
   2 · el tubo de vidrio con la película: entero en la vista (cuatro cuartos translúcidos); en el detalle, la mitad de
   atrás con el corte
   ==================================================================== */
const zL = TU.labio, zV = TU.vertedero;
const perfilTubo = [[ri, zL], [ro, zL], [ro, zV - TU.bisel], [ri + 0.5, zV], [ri, zV]];
const perfilPel = [[rf, zL], [ri, zL], [ri, zV], [rf, zV]];
// las ondas de la película: anillos sobre la cara de adentro, en la mitad de abajo, solo en los cuartos de atrás
const ondas = (a0, a1) => {
  if (delante(a0, a1) || DET) return "";
  let d = "";
  for (let i = 0; i < 9; i++) {
    const z0 = 990 + i * 52, pts = [];
    for (let j = 0; j <= 24; j++) { const f = (a0 + ((a1 - a0) * j) / 24) * D2R; pts.push(pr([rf * Math.cos(f), rf * Math.sin(f), z0 + 2.4 * Math.sin(3 * f + i)])); }
    d += pthO(pts);
  }
  return `<path class="pm-onda" d="${d}"/>`;
};
// el brillo del vidrio: una raya blanca a lo largo del cuarto de adelante de la izquierda
const brillo = (z0, z1, r, xa = 0, ya = 0) => (a0, a1) => {
  const f = PHV - 42;
  if (f < a0 || f > a1) return "";
  return `<path class="pm-brillo" d="${seg([xa + r * Math.cos(f * D2R), ya + r * Math.sin(f * D2R), z0], [xa + r * Math.cos(f * D2R), ya + r * Math.sin(f * D2R), z1])}"/>`;
};
if (!DET) {
  revV("tubo", perfilTubo, { cls: "pm-vidrio", owner: "tubo", steps0: 4, extras: brillo(1080, 1800, ro + 0.2) });
  revV("pelicula", perfilPel, { cls: "pm-pelicula", owner: "pelicula", steps0: 4, rec: false, extras: ondas });
  ANCH.TUBO = [ro * Math.cos((PHV + 80) * D2R), ro * Math.sin((PHV + 80) * D2R), 1640];
  ANCH.PELICULA = [rf * Math.cos((PHV + 150) * D2R), rf * Math.sin((PHV + 150) * D2R), 1150];
  ANCH.VERTEDERO = [(ri + 0.5) * Math.cos((PHV + 150) * D2R), (ri + 0.5) * Math.sin((PHV + 150) * D2R), zV];
} else {
  // el detalle: la mitad de atrás y las caras del corte (a la derecha, x > 0, donde mira el círculo)
  // solo el tramo que cae en el círculo, para que el orden de pintura no trabaje con el metro entero a esta escala
  const z0 = DT.z - 40, z1 = DT.z + 40;
  revV("tubo", ringRZ(ri, ro, z0, z1), { cls: "pm-vidrio", owner: "tubo", sectors: SEMI, steps0: 2, ground: true });
  revV("pelicula", ringRZ(rf, ri, z0 + 1, z1 - 1), { cls: "pm-pelicula", owner: "pelicula", sectors: SEMI, steps0: 2, rec: false });
  cap("tubo.corte", [[ri, z0], [ro, z0], [ro, z1], [ri, z1]], { cls: "pm-vidrio-corte", owner: "tubo", ground: true });
  cap("pelicula.corte", [[rf, z0 + 1], [ri, z0 + 1], [ri, z1 - 1], [rf, z1 - 1]], { cls: "pm-pelicula-corte", owner: "pelicula", rec: false });
}

/* ====================================================================
   3 · el pie: la placa de fondo, la cámara de distribución, la placa distribuidora, el tramo de vidrio con sus
   tirantes, la placa de arriba y el prensaestopas; adentro, el anillo colector con su agua y el drenaje; afuera, la
   boquilla del gas con la cruz, el termómetro del gas a la entrada y la toma de muestra
   ==================================================================== */
const sellos = ro + 0.2;                                // el agujero de las placas y de los prensaestopas
let CRUZ = null;
{
  const own = "pie", Cm = PE.camara, Vd = PE.vidrio;
  revV("pie.fondo", ringRZ(0, PE.R, PE.fondo[0], PE.fondo[1]), { owner: own, extras: (a0, a1) => (delante(a0, a1) ? dotsOnTop(0, 0, PE.fondo[1], PE.R - 8, 8) : "") });
  revV("pie.camara", ringRZ(Cm.ri, Cm.ri + Cm.t, Cm.z[0], Cm.z[1]), { owner: own, skip: [0] });
  revV("pie.distribuidora", ringRZ(0, PE.R, PE.distribuidora[0], PE.distribuidora[1]), { owner: own,
    extras: (a0, a1) => { let s = ""; for (const r of [20, 32, 46]) s += dotsOnTop(0, 0, PE.distribuidora[1], r, Math.round(r / 3.5), { all: true, size: 0.55 }); return delante(a0, a1) ? dotsOnTop(0, 0, PE.distribuidora[1], PE.R - 8, 8) : s; } });
  revV("pie.vidrio", ringRZ(Vd.ri, Vd.ri + Vd.t, Vd.z[0], Vd.z[1]), { cls: "pm-vidrio", owner: own, extras: brillo(Vd.z[0] + 12, Vd.z[1] - 12, Vd.ri + Vd.t + 0.2) });
  for (const phi of PE.tirantes.phi) {
    const c = radial(phi).map((v) => v * PE.tirantes.r);
    disc(`pie.tirante${phi}`, FZp(c[0], c[1]), PE.distribuidora[1], PE.tapa[0], PE.tirantes.ro, { owner: own });
    disc(`pie.tuerca${phi}`, FZp(c[0], c[1]), PE.tapa[1], PE.tapa[1] + 6, 5.5, { owner: own, n: 6 });
  }
  revV("pie.tapa", ringRZ(sellos, PE.R, PE.tapa[0], PE.tapa[1]), { owner: own, skip: [3] });
  revV("pie.prensa", ringRZ(sellos, PE.prensa.ro, PE.prensa.z[0], PE.prensa.z[1]), { owner: own, skip: [3] });
  // el anillo colector y su agua, bajo el labio del tubo; el drenaje que baja a la placa distribuidora
  const K = PE.colector;
  const perfilK = [[K.ri, K.fondo], [K.ro, K.fondo], [K.ro, K.borde], [K.ro - K.t, K.borde], [K.ro - K.t, K.fondo + 4], [K.ri + K.t, K.fondo + 4], [K.ri + K.t, K.borde], [K.ri, K.borde]];
  // el agua del canal: solo su superficie, que es lo que se ve por la boca del canal
  const aguaK = (a0, a1) => {
    if (delante(a0, a1)) return "";
    const zw = K.borde - 9, r0 = K.ri + K.t + 0.3, r1 = K.ro - K.t - 0.3, n = 16, pts = [];
    for (let j = 0; j <= n; j++) { const f = (a0 + ((a1 - a0) * j) / n) * D2R; pts.push(pr([r1 * Math.cos(f), r1 * Math.sin(f), zw])); }
    for (let j = n; j >= 0; j--) { const f = (a0 + ((a1 - a0) * j) / n) * D2R; pts.push(pr([r0 * Math.cos(f), r0 * Math.sin(f), zw])); }
    return `<path class="pm-liq-sup" d="${pth1(pts)}"/>`;
  };
  revV("pie.colector", perfilK, { owner: own, steps0: 6, extras: aguaK });
  disc("pie.drenaje", FZp(PE.drenaje.x, PE.drenaje.y), PE.distribuidora[1], K.fondo, PE.drenaje.ro, { owner: own });
  ANCH.COLECTOR = [K.ro * Math.cos((PHV + 60) * D2R), K.ro * Math.sin((PHV + 60) * D2R), K.borde - 6];
  ANCH.PIE = [(Cm.ri + Cm.t) * Math.cos((PHV + 70) * D2R), (Cm.ri + Cm.t) * Math.sin((PHV + 70) * D2R), Cm.z[0] + 30];
  ANCH.DISTRIBUIDORA = [PE.R * Math.cos((PHV + 30) * D2R), PE.R * Math.sin((PHV + 30) * D2R), PE.distribuidora[1]];
  // la boquilla del gas (radial, en φ = 0) y la cruz
  const B = PE.boquilla, Rb = B.ro * 1.9;
  const Fb = { o: [0, 0, B.z], a: XD, u: YD, v: ZD };
  disc("pie.boquilla", Fb, Math.sqrt((Cm.ri + Cm.t) ** 2 - B.ro ** 2) - 1, B.cruz - entry(Rb, B.ro), B.ro, { owner: own });
  CRUZ = ball("pie.cruz", [B.cruz, 0, B.z], Rb, { cls: "pm-cast", owner: own });
  ANCH.T_GAS_ENTRA = termometro("pie.termometro", [90, 0, B.z + B.ro - 0.3], 18, 15, { owner: own });
  ANCH.ENTRADA_GAS = [B.cruz - Rb - 12, 0, B.z + B.ro * 0.6];
  // la toma de muestra del gas a la entrada: radial, en la cámara
  const Tm = PE.toma, Ft = { o: [0, 0, Tm.z], a: radial(Tm.phi), u: [-Math.sin(Tm.phi * D2R), Math.cos(Tm.phi * D2R), 0], v: ZD };
  ANCH.TOMA_ENTRA = toma("pie.toma", Ft, Math.sqrt((Cm.ri + Cm.t) ** 2 - Tm.ro ** 2) - 0.5, Tm.largo, { owner: own });
}

/* ====================================================================
   4 · la cabeza: el prensaestopas, la placa de abajo, la cámara de calma de vidrio con sus tirantes, la placa
   perforada de calma, el agua con su rebose por el vertedero y la placa de arriba; encima, el termómetro, la toma de
   muestra y la toma del manómetro
   ==================================================================== */
{
  const own = "cabeza", Vd = CB.vidrio;
  revV("cabeza.prensa", ringRZ(sellos, CB.prensa.ro, CB.prensa.z[0], CB.prensa.z[1]), { owner: own, skip: [3] });
  const e = CB.entrada, ce = radial(e.phi).map((v) => v * e.r);
  revV("cabeza.fondo", ringRZ(sellos, CB.R, CB.fondo[0], CB.fondo[1]), { owner: own, skip: [3],
    extras: (a0, a1) => { const pts = Array.from({ length: 16 }, (_, i) => pr([ce[0] + (e.ro - 1) * Math.cos((TAU * i) / 16), ce[1] + (e.ro - 1) * Math.sin((TAU * i) / 16), CB.fondo[1] + 0.3])); return (e.phi >= a0 && e.phi <= a1) || (e.phi - 360 >= a0 && e.phi - 360 <= a1) ? `<path class="pm-boca" d="${pth1(pts)}"/>` : ""; } });
  // el agua de la cámara: del fondo al nivel, por fuera del tubo, y la cresta sobre el vertedero (sin registrar: no
  // sostiene nada)
  const nivel = CB.nivel;
  const perfilAgua = [[ro, CB.fondo[1]], [Vd.ri, CB.fondo[1]], [Vd.ri, nivel], [rf, nivel], [rf, zV], [ri + 0.5, zV], [ro, zV - TU.bisel]];
  if (!DET) revV("cabeza.agua", perfilAgua, { cls: "pm-agua", owner: own, rec: false, steps0: 5 });
  revV("cabeza.calma", ringRZ(CB.calma.ri, Vd.ri, CB.calma.z, CB.calma.z + 3), { owner: own, extras: (a0, a1) => { let s = ""; for (const r of [37, 44, 51]) s += dotsOnTop(0, 0, CB.calma.z + 3, r, Math.round(r / 3), { all: true, size: 0.45 }); return delante(a0, a1) ? "" : s; } });
  revV("cabeza.vidrio", ringRZ(Vd.ri, Vd.ri + Vd.t, Vd.z[0], Vd.z[1]), { cls: "pm-vidrio", owner: own, extras: brillo(Vd.z[0] + 10, Vd.z[1] - 10, Vd.ri + Vd.t + 0.2) });
  for (const phi of CB.tirantes.phi) {
    const c = radial(phi).map((v) => v * CB.tirantes.r);
    disc(`cabeza.tirante${phi}`, FZp(c[0], c[1]), CB.fondo[1], CB.tapa[0], CB.tirantes.ro, { owner: own });
    disc(`cabeza.tuerca${phi}`, FZp(c[0], c[1]), CB.tapa[1], CB.tapa[1] + 6, 5.5, { owner: own, n: 6 });
  }
  revV("cabeza.tapa", ringRZ(0, CB.R, CB.tapa[0], CB.tapa[1]), { owner: own });
  ANCH.CALMA = [Vd.ri * Math.cos((PHV + 100) * D2R), Vd.ri * Math.sin((PHV + 100) * D2R), (CB.calma.z + nivel) / 2];
  ANCH.CABEZA = [(Vd.ri + Vd.t) * Math.cos((PHV - 70) * D2R), (Vd.ri + Vd.t) * Math.sin((PHV - 70) * D2R), Vd.z[1] - 30];
  ANCH.ENTRADA_AGUA = [ce[0], ce[1], CB.prensa.z[0] - 20];
  // el termómetro del gas a la salida y la toma de muestra, sobre la placa de arriba
  ANCH.T_GAS_SALE = termometro("cabeza.termometro", [CB.termometro.x, CB.termometro.y, CB.tapa[1]], 38, 19, { owner: own });
  ANCH.TOMA_SALE = toma("cabeza.toma", FZp(CB.toma.x, CB.toma.y), CB.tapa[1], 22, { owner: own });
}

/* ====================================================================
   5 · las abrazaderas: la del pie, la del tubo (con su forro de caucho) y la de la cabeza, cada una con su brazo al
   travesaño
   ==================================================================== */
{
  const own = "abrazaderas", yT = BS.y + ha, w = 12;
  const zp = BS.travesanos[1], rp = PE.camara.ri + PE.camara.t;
  revV("abrazadera.pie", ringRZ(rp, rp + 7, zp[0] + 5, zp[1] - 5), { owner: own });
  box("abrazadera.pie.brazo", [-w, yT, zp[0] + 5], [w, -(rp + 6.6), zp[1] - 5], { cls: "pm-ss", owner: own });
  const Az = TS.abrazadera, r1 = ro + Az.caucho, r2 = r1 + Az.banda;
  revV("abrazadera.tubo.forro", ringRZ(ro, r1, Az.z[0], Az.z[1]), { cls: "pm-caucho", owner: own });
  revV("abrazadera.tubo", ringRZ(r1, r2, Az.z[0] + 3, Az.z[1] - 3), { owner: own });
  box("abrazadera.tubo.brazo", [-w, yT, Az.z[0] + 5], [w, -(r2 - 0.4), Az.z[1] - 5], { cls: "pm-ss", owner: own });
  const zc = BS.travesanos[3];
  box("abrazadera.cabeza.brazo", [-w, yT, CB.fondo[0]], [w, -(CB.R - 0.4), CB.fondo[1]], { cls: "pm-ss", owner: own });
  void zc;
  ANCH.ABRAZADERA = [r2 * Math.cos((PHV - 60) * D2R), r2 * Math.sin((PHV - 60) * D2R), (Az.z[0] + Az.z[1]) / 2];
}

/* ====================================================================
   6 · el tanque de carga: la placa de fondo, el cilindro de acrílico, la tapa, el tubo de rebose por dentro y el agua;
   la entrada desde la red por la tapa
   ==================================================================== */
{
  const own = "tanque", z0 = ZE, zb = z0 + TQ.fondo, z1 = TQ.z0 + TQ.alto, R2 = TQ.ri + TQ.t + 8;
  revV("tanque.fondo", ringRZ(0, R2, z0, zb), { xa: TQ.x, ya: TQ.y, owner: own, extras: (a0, a1) => (delante(a0, a1) ? dotsOnTop(TQ.x, TQ.y, zb, R2 - 4, 12) : "") });
  const xr = TQ.x + TQ.rebose.dx, yr = TQ.y + TQ.rebose.dy;
  disc("tanque.rebose", FZp(xr, yr), zb, TQ.nivel - 1.5, TQ.rebose.ro, { owner: own, extra: `<path class="pm-boca" d="${pth1(Array.from({ length: 20 }, (_, i) => pr([xr + (TQ.rebose.ro - 1.5) * Math.cos((TAU * i) / 20), yr + (TQ.rebose.ro - 1.5) * Math.sin((TAU * i) / 20), TQ.nivel - 1.2])))}"/>` });
  if (!DET) revV("tanque.agua", ringRZ(0, TQ.ri, zb, TQ.nivel - 0.5), { xa: TQ.x, ya: TQ.y, cls: "pm-agua", owner: own, rec: false });
  revV("tanque.cilindro", ringRZ(TQ.ri, TQ.ri + TQ.t, zb, z1), { xa: TQ.x, ya: TQ.y, cls: "pm-vidrio", owner: own, extras: brillo(zb + 20, z1 - 20, TQ.ri + TQ.t + 0.2, TQ.x, TQ.y) });
  revV("tanque.tapa", ringRZ(0, R2, z1, z1 + 10), { xa: TQ.x, ya: TQ.y, owner: own, extras: (a0, a1) => (delante(a0, a1) ? dotsOnTop(TQ.x, TQ.y, z1 + 10, R2 - 4, 12) : "") });
  ANCH.TANQUE = [TQ.x + (TQ.ri + TQ.t) * Math.cos((PHV + 60) * D2R), TQ.y + (TQ.ri + TQ.t) * Math.sin((PHV + 60) * D2R), z1 - 60];
  ANCH.REBOSE = [xr + TQ.rebose.ro * Math.cos(PHV * D2R), yr + TQ.rebose.ro * Math.sin(PHV * D2R), TQ.nivel - 30];
  // la entrada desde la red: por la tapa, sube, va hacia atrás y termina en una conexión de manguera
  const xs = TQ.x + 50, ys = TQ.y + 30, zt = z1 + 10;
  route("tanque.red", [[xs, ys, zt], [xs, ys, zt + 70], [xs, -440, zt + 70]], 7, 22);
  disc("tanque.red.conexion", { o: [xs, 0, zt + 70], a: [0, -1, 0], u: XD, v: ZD }, 440, 470, 9, { owner: own });
}

/* ====================================================================
   7 · la línea del agua: del tanque por el estante a la válvula de aguja, al rotámetro y a la cabeza
   ==================================================================== */
function rotametro(name, R, { owner = name, flot = 0.45 } = {}) {
  const [za, zb, zc, zd] = R.z, F = FZp(R.x, R.y);
  disc(`${name}.cabezal-abajo`, F, za, zb, 16, { cls: "pm-ss", owner });
  disc(`${name}.cabezal-arriba`, F, zc, zd, 16, { cls: "pm-ss", owner });
  // las ménsulas al paral
  for (const [z0, z1, t] of [[za, zb, "a"], [zc, zd, "b"]]) box(`${name}.mensula-${t}`, [R.x - 8, BS.y + ha, z0 + 4], [R.x + 8, R.y - 15.6, z1 - 4], { cls: "pm-ss", owner });
  // el flotador (no se registra: flota)
  const zf = zb + flot * (zc - zb);
  put(`${name}.flotador`, [R.x, R.y, zf], wrap(S(G.lathe([[zf - 9, 0.01], [zf - 9, 2], [zf, R.ri - 1.4], [zf + 3, R.ri - 1.4], [zf + 3, 0.01]], F, P, { steps: 32 }), { tone: "mid" }), "pm-cast"), [A.lathe(F, [[zf - 9, 0.01], [zf - 9, 2], [zf, R.ri - 1.4], [zf + 3, R.ri - 1.4], [zf + 3, 0.01]], {})]);
  // la escala: rayas sobre el vidrio, del lado del lector
  const esc = (a0, a1) => {
    const f = PHV + 22;
    if (f < a0 || f > a1) return "";
    const n = [Math.cos(f * D2R), Math.sin(f * D2R), 0], t = [-Math.sin(f * D2R), Math.cos(f * D2R), 0];
    let d = "";
    for (let i = 0; i <= 20; i++) { const z = zb + 12 + ((zc - zb - 24) * i) / 20, p = G.add3([R.x, R.y, z], G.mul3(n, R.ro + 0.2)); d += seg(p, G.add3(p, G.mul3(t, i % 5 ? 2.5 : 5))); }
    return `<path class="pm-escala" d="${d}"/>`;
  };
  revV(`${name}.vidrio`, ringRZ(R.ri, R.ro, zb, zc), { xa: R.x, ya: R.y, cls: "pm-vidrio", owner, steps0: 8, extras: (a0, a1) => esc(a0, a1) + brillo(zb + 8, zc - 8, R.ro + 0.2, R.x, R.y)(a0, a1) });
  return { abajo: [R.x, R.y, za], arriba: [R.x, R.y, zd] };
}
let RA = null;
{
  const own = "linea-agua", Ra = TS.rotAgua, Vv = TS.valvula, r = 6;
  RA = rotametro("rot-agua", Ra, { owner: own, flot: 0.52 });
  // la válvula de aguja: el cuerpo, el bonete y la perilla
  const V1 = ball("valvula.cuerpo", [Vv.x, Ra.y, Vv.z], 16, { cls: "pm-cast", owner: own });
  disc("valvula.bonete", FZp(Vv.x, Ra.y), Vv.z + entry(16, 8), Vv.z + 36, 8, { cls: "pm-cast", owner: own });
  disc("valvula.perilla", FZp(Vv.x, Ra.y), Vv.z + 36, Vv.z + 48, 14, { cls: "pm-caucho", owner: own, n: 18 });
  const so = TQ.salida;
  route("agua.tanque", [[so.x, so.y, ZEb], [so.x, so.y, Vv.z], onBall(V1, [-1, 0, 0].map((v) => -v), r)], r, 26);
  route("agua.valvula", [onBall(V1, [-1, 0, 0], r), [Ra.x, Ra.y, Vv.z], RA.abajo], r, 26);
  const e = CB.entrada, ce = radial(e.phi).map((v) => v * e.r), zr = RA.arriba[2] + 70;
  route("agua.cabeza", [RA.arriba, [Ra.x, Ra.y, zr], [ce[0], ce[1], zr], [ce[0], ce[1], CB.fondo[0]]], e.ro, 26);
  ANCH.VALVULA = [Vv.x, Ra.y, Vv.z + 44];
  ANCH.ROT_AGUA = [Ra.x + Ra.ro * Math.cos((PHV + 20) * D2R), Ra.y + Ra.ro * Math.sin((PHV + 20) * D2R), (Ra.z[1] + Ra.z[2]) / 2 + 40];
}
// el rebose del tanque baja a la bandeja (la bandeja, en el apartado 9)

/* ====================================================================
   8 · el sello hidráulico en U: de la placa de fondo baja, cruza y sube a la te; el termómetro del agua a la salida y el
   rebose a la bandeja
   ==================================================================== */
const ZB = ZM + TS.bandeja.alto;                      // la cara de arriba de la bandeja (el agua)
{
  const own = "sello", d = PE.drenaje, x2 = SL.x;
  const T3 = ball("sello.te", [x2, d.y, SL.tope], 8.5, { cls: "pm-cast", owner: own });
  route("sello.u", [[d.x, d.y, PE.fondo[0]], [d.x, d.y, SL.fondo], [x2, d.y, SL.fondo], onBall(T3, [0, 0, -1], SL.ro)], SL.ro, 24, { cls: "pm-sello" });
  ANCH.T_AGUA_SALE = termometro("sello.termometro", onBall(T3, ZD, 3), 36, 17, { owner: own });
  route("sello.rebose", [onBall(T3, [-1, 0, 0], SL.ro), [SL.rebose, d.y, SL.tope], [SL.rebose, d.y, ZB]], SL.ro, 24, { cls: "pm-sello" });
  ANCH.SELLO = [(d.x + x2) / 2, d.y, SL.fondo - SL.ro];
}

/* ====================================================================
   9 · la bandeja de goteo sobre la mesa, con su agua, y el rebose del tanque que llega a ella
   ==================================================================== */
{
  const own = "bandeja", Bj = TS.bandeja;
  const pts = (z) => [[Bj.x[0] + 6, Bj.y[0] + 6], [Bj.x[1] - 6, Bj.y[0] + 6], [Bj.x[1] - 6, Bj.y[1] - 6], [Bj.x[0] + 6, Bj.y[1] - 6]].map(([x, y]) => pr([x, y, z]));
  box("bandeja", [Bj.x[0], Bj.y[0], ZM], [Bj.x[1], Bj.y[1], ZB], { cls: "pm-ss", owner: own, extra: `<path class="pm-liq-sup" d="${pth1(pts(ZB + 0.3))}"/>` + Ln(pthO([...pts(ZB + 0.3), pts(ZB + 0.3)[0]]), { tone: "lo" }) });
  ANCH.BANDEJA = [Bj.x[0] + 30, Bj.y[1], ZB - 12];
  const xr = TQ.x + TQ.rebose.dx, yr = TQ.y + TQ.rebose.dy;
  route("tanque.rebose.linea", [[xr, yr, ZEb], [xr, yr, ZB]], TQ.rebose.ro, 30);
}

/* ====================================================================
   10 · la línea del gas: el soplador sobre la mesa, el rotámetro del gas, la cruz del pie; el cilindro con su válvula y
   su regulador, que llega a la cruz por abajo
   ==================================================================== */
{
  const own = "linea-gas", So = TS.soplador, Rg = TS.rotGas;
  // el soplador: la base, el pedestal, la voluta (eje a lo largo de y), el motor con sus patas, la boca de succión con
  // su malla y la salida con su brida
  box("soplador.base", [So.x - 75, So.y - 95, ZM], [So.x + 75, So.y + 60, ZM + 8], { cls: "pm-paint", owner: own });
  box("soplador.pedestal", [So.x - 30, So.y - 15, ZM + 8], [So.x + 30, So.y + 15, So.z - So.r + 2], { cls: "pm-paint", owner: own });
  const Fy = { o: [So.x, 0, So.z], a: YD, u: XD, v: ZD };
  disc("soplador.voluta", Fy, So.y - So.ancho / 2, So.y + So.ancho / 2, So.r, { cls: "pm-cast", owner: own });
  disc("soplador.succion", Fy, So.y + So.ancho / 2, So.y + So.ancho / 2 + 14, 28, { cls: "pm-cast", owner: own,
    extra: `<path class="pm-boca" d="${pth1(Array.from({ length: 28 }, (_, i) => pr([So.x + 22 * Math.cos((TAU * i) / 28), So.y + So.ancho / 2 + 14.3, So.z + 22 * Math.sin((TAU * i) / 28)])))}"/>` });
  const rm = 44, ym0 = So.y - So.ancho / 2 - 70;
  box("soplador.motor.patas", [So.x - 40, ym0 + 8, ZM + 8], [So.x + 40, ym0 + 62, So.z - rm + 2], { cls: "pm-paint", owner: own });
  disc("soplador.motor", Fy, ym0, So.y - So.ancho / 2, rm, { cls: "pm-paint", owner: own, extra: Ln(Array.from({ length: 6 }, (_, i) => seg([So.x - rm - 0.3, ym0 + 8 + i * 9, So.z - 20], [So.x - rm - 0.3, ym0 + 8 + i * 9, So.z + 20])).join(""), { tone: "lo" }) });
  const xo = So.salida.x, zo0 = So.z + Math.sqrt(So.r ** 2 - (xo - So.x) ** 2) - 1;
  disc("soplador.salida", FZp(xo, So.y), zo0, zo0 + 16, So.salida.ro, { cls: "pm-cast", owner: own });
  disc("soplador.brida", FZp(xo, So.y), zo0 + 16, zo0 + 24, 21, { cls: "pm-cast", owner: own, extra: dotsOnTop(xo, So.y, zo0 + 24, 17, 4) });
  ANCH.SOPLADOR = [So.x - So.r * 0.7, So.y + So.ancho / 2, So.z + So.r * 0.2];
  // el rotámetro del gas y las dos líneas
  const RG = rotametro("rot-gas", Rg, { owner: own, flot: 0.4 });
  const zs = zo0 + 24, rg = So.salida.ro;
  route("gas.soplador", [[xo, So.y, zs], [xo, So.y, zs + 70], [Rg.x, So.y, zs + 70], [Rg.x, Rg.y, zs + 70], RG.abajo], rg, 32);
  const B = PE.boquilla, zg = RG.arriba[2] + 90;
  route("gas.rotametro", [RG.arriba, [Rg.x, Rg.y, zg], [B.cruz, Rg.y, zg], [B.cruz, 0, zg], onBall(CRUZ, ZD, rg)], rg, 40);
  ANCH.ROT_GAS = [Rg.x + Rg.ro * Math.cos((PHV + 20) * D2R), Rg.y + Rg.ro * Math.sin((PHV + 20) * D2R), (Rg.z[1] + Rg.z[2]) / 2 + 40];
  // el cilindro: el cuerpo, el hombro, el cuello, la válvula con su volante y el regulador con su manómetro
  const Cl = TS.cilindro, Fc = FZp(Cl.x, Cl.y), zc = Cl.alto;
  disc("cilindro.cuerpo", Fc, 0, zc, Cl.r, { cls: "pm-cil", owner: own, ground: true });
  const hombro = [[zc, 0.01], [zc, Cl.r]];
  for (let i = 1; i <= 10; i++) { const t = (i / 10) * (PI / 2); hombro.push([zc + 70 * Math.sin(t), Math.max(24, Cl.r * Math.cos(t))]); }
  hombro.push([zc + 70, 0.01]);
  turned("cilindro.hombro", Fc, hombro, { cls: "pm-cil", owner: own });
  disc("cilindro.cuello", Fc, zc + 70, zc + 100, 22, { cls: "pm-ss", owner: own });
  box("cilindro.valvula", [Cl.x - 22, Cl.y - 20, zc + 100], [Cl.x + 22, Cl.y + 20, zc + 140], { cls: "pm-cast", owner: own });
  disc("cilindro.vastago", Fc, zc + 140, zc + 150, 4, { cls: "pm-ss", owner: own });
  disc("cilindro.volante", Fc, zc + 150, zc + 158, 22, { cls: "pm-cast", owner: own, n: 20 });
  const Fr = { o: [0, Cl.y, zc + 120], a: XD, u: YD, v: ZD };
  disc("cilindro.regulador", Fr, Cl.x - 22 - 50, Cl.x - 22, 26, { cls: "pm-cast", owner: own });
  termometro("cilindro.manometro", [Cl.x - 47, Cl.y, zc + 120 + 26 - 0.5], 14, 16, { owner: own });
  const rn = 4.5, B2 = PE.boquilla, zn = 700;
  route("gas.cilindro", [[Cl.x - 72, Cl.y, zc + 120], [Cl.x - 130, Cl.y, zc + 120], [Cl.x - 130, Cl.y, zn], [B2.cruz, Cl.y, zn], [B2.cruz, 0, zn], onBall(CRUZ, [0, 0, -1], rn)], rn, 22, { cls: "pm-ss" });
  ANCH.CILINDRO = [Cl.x + Cl.r * Math.cos((PHV + 30) * D2R), Cl.y + Cl.r * Math.sin((PHV + 30) * D2R), 480];
}

/* ====================================================================
   11 · el manómetro en U: el tablero en el paral derecho, las dos piernas de vidrio con el agua a dos niveles, el codo
   de abajo y las dos mangueras: del pie (la presión de abajo) y de la cabeza (la de arriba)
   ==================================================================== */
{
  const own = "manometro", yb = MN.y + 10, yl = yb + 9;
  let esc = "";
  for (let z = MN.fondo + 20; z <= MN.tope - 20; z += 10) { const big = (z - MN.fondo) % 50 === 0; esc += seg([300 - (big ? 8 : 4), yb + 0.3, z], [300 + (big ? 8 : 4), yb + 0.3, z]); }
  box("manometro.tablero", [MN.x[0], MN.y, MN.z[0]], [MN.x[1], yb, MN.tope], { cls: "pm-tablero", owner: own, extra: Ln(esc, { tone: "mid" }) });
  MN.piernas.forEach((x, i) => {
    revV(`manometro.liquido${i}`, ringRZ(0, MN.ri - 0.2, MN.fondo, MN.niveles[i]), { xa: x, ya: yl, cls: "pm-manom", owner: own, rec: false, steps0: 15 });
    revV(`manometro.pierna${i}`, ringRZ(MN.ri, MN.ro, MN.fondo, MN.tope), { xa: x, ya: yl, cls: "pm-vidrio", owner: own, steps0: 15 });
    // las grapas que sujetan la pierna al tablero
    // las uniones de caucho de abajo (al codo) y de arriba (a la manguera)
    disc(`manometro.union-abajo${i}`, FZp(x, yl), MN.fondo - 10, MN.fondo, MN.ro + 1.5, { cls: "pm-caucho", owner: own });
    disc(`manometro.union-arriba${i}`, FZp(x, yl), MN.tope, MN.tope + 10, MN.ro + 1.5, { cls: "pm-caucho", owner: own });
    for (const zg of [MN.fondo + 40, MN.tope - 40]) box(`manometro.grapa${i}.${zg}`, [x - 4, yb, zg - 6], [x + 4, yl - MN.ro + 0.5, zg + 6], { cls: "pm-ss", owner: own });
  });
  const [xa, xb] = MN.piernas;
  route("manometro.codo", [[xa, yl, MN.fondo - 10], [xa, yl, MN.fondo - 32], [xb, yl, MN.fondo - 32], [xb, yl, MN.fondo - 10]], MN.ro, 12, { cls: "pm-manom" });
  const m = CB.manometro, rt = 3;
  const zp = PE.prensa.z[0] - 0;
  route("manometro.pie", [[m.x, m.y, PE.tapa[1]], [m.x, m.y, 1790], [xa, m.y, 1790], [xa, yl, 1790], [xa, yl, MN.tope + 10]], rt, 14, { cls: "pm-caucho" });
  route("manometro.cabeza", [[m.x, m.y, CB.tapa[1]], [m.x, m.y, 2105], [xb, m.y, 2105], [xb, yl, 2105], [xb, yl, MN.tope + 10]], rt, 14, { cls: "pm-caucho" });
  void zp;
  ANCH.MANOMETRO = [xb + MN.ro, yl, (MN.niveles[1] + MN.tope) / 2];
}

/* ====================================================================
   12 · la salida del gas: sube de la placa de arriba, va hacia atrás y termina en una conexión (a la campana)
   ==================================================================== */
{
  const own = "salida-gas", Sg = CB.salida;
  disc("cabeza.salida.brida", FZp(0, 0), CB.tapa[1], CB.tapa[1] + 10, 22, { owner: "cabeza", extra: dotsOnTop(0, 0, CB.tapa[1] + 10, 17, 4) });
  route("gas.salida", [[0, 0, CB.tapa[1] + 10], [0, 0, Sg.sube], [Sg.lado, 0, Sg.sube]], Sg.ro, 34);
  disc("gas.salida.conexion", { o: [0, 0, Sg.sube], a: XD, u: YD, v: ZD }, Sg.lado, Sg.lado + 34, 17, { owner: own });
  ANCH.SALIDA_GAS = [Sg.lado - 60, 0, Sg.sube + Sg.ro];
}

/* ====================================================================
   13 · la persona, de pie junto al bastidor, leyendo el rotámetro del agua
   ==================================================================== */
{
  const PS = TS.persona;
  const per = personaDePie({ P: DET ? PMAIN : P, pie: [PS.x, PS.y, 0], rumbo: PS.rumbo, mm: 1, adelante: "der" });
  per.shapes.forEach(record);
  if (!DET) put("persona", per.ref, per.svg, per.shapes);
  if (!DET) ANCH.PERSONA = per.anclas.PECHO;
}

/* ====================================================================
   14 · las flechas: el gas (naranja) entra por el pie, sube por el centro y sale; el agua (azul) baja por la película
   y sale por el rebose del sello
   ==================================================================== */
if (!DET) {
  const Gz = { cls: "pm-gas", hcls: "pm-gas-p", w: 4, head: 10 };
  const Wz = { cls: "pm-flujo", hcls: "pm-flecha", w: 3.2, head: 8 };
  arrow("flecha.gas-sube", [[0, 0, 1080], [0, 0, 1390]], { ...Gz, shift: 42 });
  arrow("flecha.gas-pie", [[0, 0, PE.distribuidora[1] + 6], [0, 0, PE.colector.borde + 12]], { ...Gz, head: 7, w: 3.2 });
  arrow("flecha.gas-sale", [[CB.salida.lado + 50, 0, CB.salida.sube], [CB.salida.lado + 150, 0, CB.salida.sube]], Gz);
  arrow("flecha.gas-entra", [[PE.boquilla.cruz + 12, 34, 1040], [PE.boquilla.cruz + 12, 34, 930]], Gz);
  for (const f of [PHV + 52, PHV - 52]) arrow(`flecha.agua${Math.round(f)}`, [[(rf - 1.5) * Math.cos(f * D2R), (rf - 1.5) * Math.sin(f * D2R), 1790], [(rf - 1.5) * Math.cos(f * D2R), (rf - 1.5) * Math.sin(f * D2R), 1530]], { ...Wz, shift: 16 });
  arrow("flecha.agua-sale", [[SL.rebose - 22, PE.drenaje.y, SL.tope - 60], [SL.rebose - 22, PE.drenaje.y, SL.tope - 240]], Wz);
  ANCH.GAS = [0, 0, 1300];
}

/* ====================================================================
   15 · el detalle: la pared en corte a media altura de la mitad de abajo; la interfaz, la capa límite del gas, la
   velocidad del gas a varias distancias de la interfaz y la de la superficie de la película
   ==================================================================== */
if (DET) {
  for (const key of Object.keys(ANCH)) delete ANCH[key];
  const z = DT.z, y = 0.02, d = 1.0;                      // d: el espesor de la capa límite que se dibuja
  const xi = rf, esc = 0.6;                              // 1 m/s se dibuja como 0,6 mm
  const linea = (name, x, cls) => put(name, [x, y, z], `<path class="${cls}" d="${seg([x, y, z - 6], [x, y, z + 6])}"/>`, [A.prism(FY, [[x - 0.02, z - 6], [x + 0.02, z - 6], [x + 0.02, z + 6], [x - 0.02, z + 6]], y, y + 0.01, {})]);
  linea("d.interfaz", xi, "pm-interfaz");
  linea("d.capa", xi - d, "pm-capa");
  // el gas: la velocidad sube de la de la superficie de la película (hacia abajo) a la del núcleo en la capa límite
  const uS = 0.49, uC = 3.3 * 1.15;
  const u = (dd) => -uS + (uC + uS) * (1 - Math.exp(-dd / (d / 3)));
  const G2 = { cls: "pm-gas", hcls: "pm-gas-p", w: 2.6, head: 7 };
  [0.12, 0.35, 0.7, 1.2, 1.9, 2.8].forEach((dd, i) => {
    const x = xi - dd, L = u(dd) * esc, z0 = z - L / 2, z1 = z + L / 2;
    if (Math.abs(L) > 0.12) arrow(`d.gas${i}`, [[x, y, z0], [x, y, z1]], { ...G2, head: Math.min(7, Math.abs(L) * KS * 0.45) });
  });
  // la superficie de la película: baja a 0,49 m/s
  const Lp = uS * esc;
  arrow("d.superficie", [[ri - ef * 0.3, y, z + Lp / 2 + 0.9], [ri - ef * 0.3, y, z - Lp / 2 + 0.9]], { cls: "pm-flujo", hcls: "pm-flecha", w: 2.2, head: 6 });
  // todas dentro del círculo (cubre unos 2,8 mm de radio)
  ANCH.D_VIDRIO = [ri + 1.6, 0, z + 1.3];
  ANCH.D_PELICULA = [ri - ef / 2, 0, z - 2.4];
  ANCH.D_INTERFAZ = [xi, 0, z + 2.2];
  ANCH.D_CAPA = [xi - d, 0, z - 1.6];
  ANCH.D_GAS = [xi - 1.9, 0, z + 0.6];
}

/* ---------- orden y salida ---------- */
if (process.env.PM_ITEM) {
  for (const nm of process.env.PM_ITEM.split(",")) {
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
  const cx = W_ / 2, cy = H_ / 2, rq = RDET + 4;
  const inView = (it) => it.shapes.some((sh) => {
    const bd = A.boundsOf(sh); if (!bd) return true;
    const [lo, hi] = Array.isArray(bd) ? bd : [bd.min, bd.max];
    const cs = []; for (const x of [lo[0], hi[0]]) for (const yy of [lo[1], hi[1]]) for (const zz of [lo[2], hi[2]]) cs.push(k.iso([x / U, yy / U, zz / U], P));
    const x0 = Math.min(...cs.map((c) => c[0])), x1 = Math.max(...cs.map((c) => c[0])), y0 = Math.min(...cs.map((c) => c[1])), y1 = Math.max(...cs.map((c) => c[1]));
    return x1 > cx - rq && x0 < cx + rq && y1 > cy - rq && y0 < cy + rq;
  });
  const keep = R_.items.filter((it) => inView(it));
  R_.items.splice(0, R_.items.length, ...keep);
  // las líneas que no caen en el círculo ya se revisaron en la vista; a esta escala, revisarlas en pantalla tarda horas
  const vistas = new Set(keep.filter((it) => it.route).map((it) => it.route));
  R_.routes.splice(0, R_.routes.length, ...R_.routes.filter((rt) => vistas.has(rt.name)));
}
const t0 = Date.now();
if (!FAST) A.settle(R_, PA, { step: STEP, tolerance: DET ? 0.002 : 0.03 });
if (!FAST) console.log("orden:", ((Date.now() - t0) / 1000).toFixed(1), "s");
R_.items.sort((a, b) => a.key - b.key);

const shades = (f, t, s) => `--anatomy-paper:${f};--anatomy-face:${f};--anatomy-top:${t};--anatomy-shade-0:${s[0]};--anatomy-shade-1:${s[1]};--anatomy-shade-2:${s[2]};--anatomy-shade-3:${s[3]}`;
const flat = (c) => shades(c, c, [c, c, c, c]);
const ACERO = ["#EEF0F2", "#F7F8F9", ["#C9CED3", "#D6DADE", "#E1E4E7", "#ECEEF0"]];
const FUND = ["#DFE2E5", "#E9EBED", ["#C1C6CB", "#CACFD3", "#D3D7DA", "#DADDE0"]];
const PINT = ["#E4E8EA", "#EDF0F1", ["#C7CDD1", "#D0D5D8", "#D8DCDF", "#DFE2E4"]];
const VIDRIO = ["#F1F6FA", "#F7FBFD", ["#DFE9F1", "#E6EEF4", "#ECF2F7", "#F1F6FA"]];
const AGUA = ["#E4EEF7", "#EEF4FA", ["#BCD0E6", "#C9D9EB", "#D6E3F1", "#DDE8F4"]];
const CAUCHO = ["#5D666E", "#6B747C", ["#3E464D", "#475057", "#505960", "#576067"]];
const AMAR = ["#F3E9A6", "#F8F1C4", ["#DCCF7E", "#E4D88D", "#EBE09A", "#EFE5A1"]];
const CSS = `.pm-ss{${shades(...ACERO)}}.pm-cast{${shades(...FUND)}}.pm-paint{${shades(...PINT)}}.pm-perfil{${shades(...PINT)}}.pm-tablero{${shades(...ACERO)}}
.pm-caucho{${shades(...CAUCHO)}}.pm-cil{${shades(...AMAR)}}.pm-sello{${shades(...AGUA)}}.pm-manom{${shades(...AGUA)}}
.pm-vidrio{${shades(...VIDRIO)}}.pm-vidrio .iso-shade,.pm-vidrio .iso-top{fill-opacity:.32}.pm-vidrio .iso-line{stroke-opacity:.8}
.pm-pelicula{${shades(...AGUA)}}.pm-pelicula .iso-shade,.pm-pelicula .iso-top{fill-opacity:.5}.pm-pelicula .iso-line{stroke-opacity:.35}
.pm-agua{${shades(...AGUA)}}.pm-agua .iso-shade,.pm-agua .iso-top{fill-opacity:.55}.pm-agua .iso-line{stroke-opacity:.45}
.pm-vidrio-corte{${flat("#DFE9F1")}}.pm-pelicula-corte{${flat("#BCD0E6")}}
.pm-liq-sup{fill:#BCD0E6;fill-opacity:.4}.pm-boca{fill:#8A96A3}.pm-onda{fill:none;stroke:#8FB0CF;stroke-width:.7px}
.pm-brillo{fill:none;stroke:#FFFFFF;stroke-width:2.2px;stroke-linecap:round}.pm-escala{fill:none;stroke:#525C64;stroke-width:.6px}
.pm-esfera{fill:#FFFFFF;stroke:#525C64;stroke-width:.5px}.pm-aguja{fill:none;stroke:#B3261E;stroke-width:1px;stroke-linecap:round}
.pm-flujo{fill:none;stroke:#2E5E9E;stroke-width:1.5px;stroke-linecap:round;stroke-linejoin:round}.pm-flecha{fill:#2E5E9E;stroke:none}
.pm-gas{fill:none;stroke:#C2410C;stroke-width:1.5px;stroke-linecap:round;stroke-linejoin:round}.pm-gas-p{fill:#C2410C;stroke:none}
.pm-interfaz{fill:none;stroke:#2E5E9E;stroke-width:1.2px;stroke-dasharray:5 3}.pm-capa{fill:none;stroke:#C2410C;stroke-width:1px;stroke-dasharray:3 3}
.pm-det-fondo{fill:#FFFFFF;stroke:none}.pm-det-marco{fill:none;stroke:#525C64;stroke-width:1px}
${CSS_PERSONA}`;
const groups = R_.items.map((item) => `<g class="it" data-name="${item.name}">${item.svg}</g>`);
const svg = DET
  ? k.figureSvg({ width: W_, height: H_, label: "La pared del tubo, ampliada", body: [`<style>${CSS}</style><defs><clipPath id="pmDet"><circle cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/></clipPath></defs><g class="pm-items" clip-path="url(#pmDet)"><circle class="pm-det-fondo" cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/>${groups.join("")}</g><circle class="pm-det-marco" cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/>`] })
  : k.figureSvg({ width: W_, height: H_, label: "Una columna de pared mojada", body: [`<style>${CSS}</style><g class="pm-items">${groups.join("")}</g>`] });
const OUTD = join(HERE, "out");
mkdirSync(OUTD, { recursive: true });
const base = DET ? "detalle" : "fig";
writeFileSync(join(OUTD, `${base}.svg`), svg);
writeFileSync(join(OUTD, "fig.css"), k.ISO_CSS);
writeFileSync(DET ? join(OUTD, "preview-detalle.html") : join(OUTD, "preview.html"), k.pageHtml({ title: "Columna de pared mojada", theme: "light", width: DET ? 400 : W_, body: `<div class="iso-stage">${svg}</div>`, script: "" }));
console.log("items", R_.items.length, "scale", KS.toFixed(4), "svg", Math.round(svg.length / 1024), "KB");
writeFileSync(join(OUTD, `${base}_data.json`), JSON.stringify({ P, W: W_, H: H_, ANCLAS: ANCH, CDET, MDET, RDET }));
if (!FAST && !process.argv.includes("--orden")) A.auditOrExit(R_, PA, { crowd: [["agua.valvula", "bastidor.paral*"], ["agua.cabeza", "bastidor.paral*"], ["agua.cabeza", "tubo*"], ["gas.soplador", "bastidor.paral*"], ["gas.rotametro", "bastidor.*"], ["manometro.*", "bastidor.paral*"]], allow: [["soplador.voluta", "soplador.salida"], ...(DET ? [["tubo.*", "pelicula.*"]] : [])] });
