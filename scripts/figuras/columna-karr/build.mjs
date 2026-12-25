/* ====================================================================
   La columna Karr (de platos que suben y bajan) en isométrico (skill anatomy), para el capítulo 40 del libro.
   Concepto: una columna de extracción líquido-líquido de 100 mm, cortada por el plano vertical que pasa por el eje (sin
   la mitad que mira al lector) y con la pila de platos interrumpida por una rotura. La fase pesada, continua (azul),
   entra encima de los platos, baja y sale por el fondo a la pierna, que fija la altura de la interfase; la fase liviana
   (dorada) entra por el anillo distribuidor debajo de los platos, sube en gotas por los huecos y se junta en una capa en
   la zona de decantación de arriba, de donde rebosa. Todos los platos, enteros, van en un solo vástago, con un separador
   entre uno y otro; el vástago sale por el prensaestopas de la tapa y lo mueven la cruceta, la biela y la excéntrica del
   motorreductor. Afuera, el bastidor, la pierna con su te y su venteo, y la persona de referencia (../persona.mjs,
   personaDePie).
   --detalle: dos platos de la pila, con el separador y las gotas a su tamaño: juntas debajo de cada plato, en los huecos
   y sueltas entre los dos.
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
const STEP = Number(process.env.KR_STEP || (DET ? 1.5 : 0.6));
const PI = Math.PI, TAU = 2 * Math.PI, D2R = PI / 180;
const XD = [1, 0, 0], YD = [0, 1, 0], ZD = [0, 0, 1];
const ANCH = {};
const CU = TS.cuerpo, AB = TS.abajo, AR = TS.arriba, BR = TS.brida, TP = TS.tapa, PL = TS.plato, VA = TS.vastago, AN = TS.anillo,
  SV = TS.solvente, RB = TS.rebose, PI_ = TS.pierna, AC = TS.accion, BS = TS.bastidor;
const R = CU.R, tw = DET ? CU.tReal : CU.t, Ro = R + tw, [ZR0, ZR1] = CU.rotura;
const radial = (phi) => [Math.cos(phi * D2R), Math.sin(phi * D2R), 0];

/* ---------- la cámara ---------- */
const DT = TS.detalle;
const W_ = DET ? 2 * DT.RDET + 20 : 1000, H_ = DET ? 2 * DT.RDET + 20 : 1700;
const PS = TS.persona;
const EXT = [
  [-BS.x - 25, BS.pie[0], 0], [BS.x + 25, BS.pie[0], 0], [-BS.x - 25, BS.pie[1], 0], [BS.x + 25, BS.pie[1], 0],
  [AC.motor.x[1] + 40, -115, AC.z + 90], [-AC.caja.x, AC.caja.y[0], AC.z + AC.caja.h + 4], [-RB.codo - 40, 0, 2400], [0, 0, AC.z + 70], [-BS.x - 25, BS.y, 2660], [BS.x + 25, BS.y, 2660],
  [PS.x + 260, PS.y + 60, 0], [PS.x, PS.y + 200, 0], [PS.x, PS.y, 1760],
];
const PMAIN = k.fitProjection(EXT, 1000, 1700, { pad: 14, azimuth: TS.AZ, elevation: TS.EL });
const ZPD = PL.arriba.z + DT.plato * PL.sep;      // el plato de abajo del círculo
const CDET = [0, 0, ZPD + PL.sep / 2 + PL.t], RDET = DT.RDET, MDET = RDET / (DT.r * G.scaleOf(PMAIN));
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
function box(name, [x0, y0, z0], [x1, y1, z1], { cls = "kr-perfil", owner = name, ref, rec = true, ground = false, extra = "", r = 0 } = {}) {
  const plan = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r };
  const sh = A.box([x0, y0, z0], [x1, y1, z1], { name, owner, ...(ground ? { ground } : {}) });
  if (rec) record(sh);
  put(name, ref || [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], wrap(S(k.slabOf(plan, z0, z1 - z0, P, 1, 0), { tone: "mid" }), cls) + extra, [sh]);
  return sh;
}
const ngon = (r, m, ph = 0) => Array.from({ length: m }, (_, i) => { const t = (TAU * i) / m + ph; return [r * Math.cos(t), r * Math.sin(t)]; });
function disc(name, F, s0, s1, r, { cls = "kr-ss", owner = name, n = 0, ph = 0, ref, cut, extra = "", rec = true, seated, ground = false } = {}) {
  const m = n || Math.max(16, Math.min(72, Math.round((r * KS) / 1.1)));
  const sh = A.disc(F, Math.min(s0, s1), Math.max(s0, s1), r, { name, owner, ...(cut ? { cut } : {}), ...(seated ? { seated } : {}), ...(ground ? { ground } : {}) });
  if (rec) record(sh);
  put(name, ref || G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), X.prismSvg(C, ngon(r, m, ph), Math.min(s0, s1), Math.max(s0, s1), { F, tone: "mid", cls }) + extra, [sh]);
  return sh;
}
function ball(name, c, Rb, { cls = "kr-ss", owner = name } = {}) {
  const sh = record(A.ball(c, Rb, { name, owner }));
  put(name, c, wrap(S(G.sphereOf(c, Rb, P), { tone: "mid" }), cls), [sh]);
  return { c, Rb };
}
const entry = (Rb, r) => Math.sqrt(Math.max(0, Rb * Rb - r * r)) - 0.3;
const onBall = (b, d, r) => G.add3(b.c, G.mul3(G.unit3(d), entry(b.Rb, r)));
function turned(name, F, meridian, { cls = "kr-ss", extra = "", owner = name, steps = 48, rec = true, ground = false } = {}) {
  const paths = G.lathe(meridian, F, P, { steps });
  const sh = A.lathe(F, meridian, { name, owner, ...(ground ? { ground } : {}) });
  if (rec) record(sh);
  const s0 = Math.min(...meridian.map((q) => q[0])), s1 = Math.max(...meridian.map((q) => q[0]));
  put(name, G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), wrap(S(paths, { tone: "mid" }), cls) + extra, [sh]);
  return sh;
}
const FZp = (x, y) => ({ o: [x, y, 0], a: ZD, u: XD, v: YD });

/* ---------- el barrido: una sección (s, r) que gira alrededor de un eje, cara por cara, de atrás hacia adelante ---------- */
function sweepSvg({ F, profile, a0, a1, steps = 0, skip = [], cls = "kr-ss", tone = "mid", noEdge = [], costura = [false, false] }) {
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
    if (i === 0 || i === n) {
      // en una costura (el tramo sigue en otro ítem) la arista solo va si del otro lado la cara no se ve
      const f = faces[fid(i === 0 ? 0 : n - 1, j)]; if (!vis(f)) continue;
      if (costura[i ? 1 : 0]) { const paso = (a1 - a0) / n, pm = phis[i] + (i ? paso : -paso) / 2, ns = wind * (profile[j2][1] - profile[j][1]), nr = -wind * (profile[j2][0] - profile[j][0]); if (G.dot3(G.add3(G.mul3(F.a, ns), G.mul3(G.add3(G.mul3(F.u, Math.cos(pm)), G.mul3(F.v, Math.sin(pm))), nr)), V3) > 1e-6) continue; }
      edges.get(f).push(e); continue;
    }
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
function revV(name, prof, { xa = 0, ya = 0, cls = "kr-ss", owner = name, sectors = SECT, skip = [], extras = null, steps0 = 5, noEdge = [], ground = false, rec = true, clsDe = null, costuras = false } = {}) {
  const F = FZp(xa, ya);
  const profile = prof.map(([r, z]) => [z, r]);
  const rmax = Math.max(...prof.map((q) => q[0])), zc = prof.reduce((q, p) => q + p[1], 0) / prof.length;
  for (const [a0, a1] of sectors) {
    const steps = Math.max(3, Math.round((a1 - a0) / steps0));
    const c = clsDe ? clsDe(a0, a1) : cls;
    const svg = sweepSvg({ F, profile, a0: a0 * D2R, a1: a1 * D2R, cls: c, skip, steps, noEdge, costura: costuras ? [a0 > 180, a1 < 360] : [false, false] }) + (extras ? extras(a0, a1) : "");
    const sh = A.lathe(F, profile, { name: `${name}.${Math.round(a0)}`, owner, cut: wedgeCutsF(F, a0, a1), ...(ground ? { ground } : {}) });
    if (rec) record(sh);
    const am = ((a0 + a1) / 2) * D2R;
    put(sectors.length > 1 ? `${name}.${Math.round(a0)}` : name, [xa + rmax * 0.8 * Math.cos(am), ya + rmax * 0.8 * Math.sin(am), zc], svg, [sh]);
  }
}
/* una cara del corte del detalle: polígono en (x, z) en el plano y = 0 */
function cap(name, polyXZ, { cls = "kr-cut", owner = name, extra = "", rec = true, ground = false } = {}) {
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
function arrow(name, P3, { head = 9, w = 4, cls = "kr-flujo", hcls = "kr-flecha", shift = 0 } = {}) {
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
  put(name, P3[Math.floor(n / 2)], `<path class="kr-halo" d="${d}"/><path class="${cls}" d="${d}"/><path class="${hcls}" d="${tr}"/>`, shapes);
}

/* ---------- los tubos de las líneas ---------- */
function tubeShape(part) {
  const pts = [], rs = [];
  part.points.forEach((q, i) => { if (!pts.length || G.len3(G.sub3(q, pts[pts.length - 1])) > 1 || i === part.points.length - 1) { if (pts.length > 1 && i === part.points.length - 1 && G.len3(G.sub3(q, pts[pts.length - 1])) <= 1) { pts.pop(); rs.pop(); } pts.push(q); rs.push(part.radii[i]); } });
  return A.tube(pts, rs);
}
function route(name, ctl, r, bend, { cls = "kr-ss", owner = name, ends = [true, true], free = [false, false], maxLength = 260, cortes = [] } = {}) {
  const line = G.fillet(ctl, bend, 12, { P, tube: r });
  // las alturas en que se parte el tubo (al pasar por una grapa), como distancias por la línea, en su tramo vertical
  const breaks = [];
  for (let i = 1, s = 0; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (Math.abs(b[2] - a[2]) > 0.99 * L) for (const z of cortes) if ((z - a[2]) * (z - b[2]) < 0) breaks.push(s + Math.abs(z - a[2]));
    s += L;
  }
  R_.route(name, line.map((p) => p.map((v) => v * U)), r * U, { owner, gaps: [], ends, free, piece: "frame", move: [0, 0, 0], ride: "frame" });
  tubePieces(line, r, P, { maxLength, spacing: Math.max(2, Math.min(40, r * 0.5)), gaps: [], caps: true, breaks }).forEach((part, index) => {
    R_.put({ piece: "frame", ride: "frame", at: part.mid.map((v) => v * U), svg: wrap(tubeSvg(part, { tone: "mid" }), cls), move: [0, 0, 0], name: `${name}:${index}`, route: name, chunk: index, shapes: [cm(tubeShape(part))] });
  });
  return line;
}

/* un tubo por una línea de puntos ya lisa (sin codos que redondear) */
function linea(name, line, r, { cls = "kr-ss", owner = name, ends = [true, true], free = [false, false], maxLength = 260 } = {}) {
  R_.route(name, line.map((p) => p.map((v) => v * U)), r * U, { owner, gaps: [], ends, free, piece: "frame", move: [0, 0, 0], ride: "frame" });
  tubePieces(line, r, P, { maxLength, spacing: Math.max(2, Math.min(40, r * 0.5)), gaps: [], caps: true, breaks: [] }).forEach((part, index) => {
    R_.put({ piece: "frame", ride: "frame", at: part.mid.map((v) => v * U), svg: wrap(tubeSvg(part, { tone: "mid" }), cls), move: [0, 0, 0], name: `${name}:${index}`, route: name, chunk: index, shapes: [cm(tubeShape(part))] });
  });
  return line;
}
/* la flecha de dos puntas de la carrera, sobre un trazo blanco */
function doble(name, p0, p1, { w = 4, head = 9 } = {}) {
  const a = at(p0), b = at(p1), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  const punta = (q, s) => { const bx = q[0] - s * ux * head, by = q[1] - s * uy * head; return `M${rr(q[0])} ${rr(q[1])}L${rr(bx - uy * w)} ${rr(by + ux * w)}L${rr(bx + uy * w)} ${rr(by - ux * w)}Z`; };
  const linea2 = `M${rr(a[0] + ux * head)} ${rr(a[1] + uy * head)}L${rr(b[0] - ux * head)} ${rr(b[1] - uy * head)}`;
  const puntas = punta(b, 1) + punta(a, -1);
  put(name, G.lerp3(p0, p1, 0.5), `<path class="kr-carrera-o" d="${linea2}"/><path class="kr-carrera-po" d="${puntas}"/><path class="kr-carrera" d="${linea2}"/><path class="kr-carrera-p" d="${puntas}"/>`, [A.tube([p0, p1], (w * 0.8) / KS)]);
}

/* ---------- lo propio de esta figura ---------- */
// la mitad de atrás de una pieza de revolución: hasta la silueta, por dentro, y el tramo que se ve por fuera a la derecha
const SIL = 270 + PHV, MEDIA = [[180, SIL], [SIL, 360]];
const media = (name, prof, o = {}) => revV(name, prof, { sectors: MEDIA, steps0: 5, costuras: true, ...o });
// las dos caras del corte, a la izquierda y a la derecha del eje
function capsLR(name, prof, o = {}) {
  cap(`${name}.izq`, prof.map(([r, z]) => [-r, z]), o);
  cap(`${name}.der`, prof.map(([r, z]) => [r, z]), o);
}
// una pieza cortada: la media vuelta, con lo que se pinta encima (el líquido, en el tramo de adentro, y los pernos,
// [radio, altura, número], cada uno en su tramo) y las caras del corte
function cortado(name, prof, { owner = name, ground = false, extra = "", pernos = null, skip = [], cls = "kr-ss", noEdge = [], agua = [] } = {}) {
  // en el tramo de la derecha, el líquido solo se ve sobre las caras que miran hacia arriba (los conos)
  const hoja = agua.map(([[r0, z0], [r1, z1]]) => { const arc = (r_, z, inv) => Array.from({ length: 9 }, (_, i) => { const a = (SIL + ((360 - SIL) * (inv ? 8 - i : i)) / 8) * D2R; return pr([r_ * Math.cos(a), r_ * Math.sin(a), z]); }); return `<path class="kr-agua" d="${pth1([...arc(r0, z0), ...arc(r1, z1, true)])}"/>`; }).join("");
  const enTramo = (a0, a1) => (pernos ? Dots(Array.from({ length: pernos[2] }, (_, i) => 180 + (180 * (i + 0.5)) / pernos[2]).filter((f) => f >= a0 && f < a1).map((f) => at([pernos[0] * Math.cos(f * D2R), pernos[0] * Math.sin(f * D2R), pernos[1] + 0.4])), { size: 0.8, tone: "mid" }) : "");
  media(name, prof, { owner, ground, skip, cls, noEdge, extras: (a0, a1) => (a0 === 180 ? extra : hoja) + enTramo(a0, a1) });
  capsLR(`${name}.corte`, prof, { owner, ground, cls: "kr-cut" });
}
const poliXZ = (pts, y = 0) => pth1(pts.map(([x, z]) => pr([x, y, z])));
// la mitad de atrás de un disco, hasta donde la tapa la pared del lado derecho, y su borde contra la pared
const APV = PI - 2 * (PI / 2 - PHV * D2R);
const medioPts = (r, z, n = 36) => Array.from({ length: n + 1 }, (_, i) => { const a = PI + (APV * i) / n; return pr([r * Math.cos(a), r * Math.sin(a), z]); });
const medioDisco = (r, z) => pth1([...medioPts(r, z), pr([r, 0, z])]);
const medioArco = (r, z) => pthO(medioPts(r, z));
// el azar de las gotas, siempre el mismo
const azar = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LAT = [Math.sin(PHV * D2R), -Math.cos(PHV * D2R), 0];                    // hacia la derecha de la pantalla
const elipse = (p, a, b, n = 10) => { const [cx, cy] = at(p); return pth1(Array.from({ length: n }, (_, i) => [cx + a * KS * Math.cos((TAU * i) / n), cy + b * KS * Math.sin((TAU * i) / n)])); };

/* un plato: el canto, la cara de arriba con sus huecos (de verdad abiertos: se ve lo que hay debajo) y, en el círculo, la
   pared de cada hueco que mira al lector */
const HUECOS = (() => {
  const p = PL.paso, out = [];
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = p * (i + j / 2), y = p * j * Math.sqrt(3) / 2, d = Math.hypot(x, y); if (d > 1 && d + PL.hueco < PL.r - 0.5) out.push([x, y]); }
  return out;
})();
if (HUECOS.length !== 30) throw new Error(`huecos: ${HUECOS.length}`);
const circ = (x, y, r, z, n, inv = false) => { const pts = Array.from({ length: n }, (_, i) => { const a = (TAU * (inv ? n - i : i)) / n; return pr([x + r * Math.cos(a), y + r * Math.sin(a), z]); }); return pth1(pts); };
function plato(name, z0, { extra = "" } = {}) {
  const z1 = z0 + PL.t, F = FZp(0, 0), nh = DET ? 28 : 12;
  const sh = record(A.disc(F, z0, z1, PL.r, { name, owner: "vastago" }));
  let huecos = "", paredes = "";
  for (const [x, y] of HUECOS) {
    huecos += circ(x, y, PL.hueco, z1, nh, true);
    if (DET) {
      const arc = (z, rev) => Array.from({ length: 17 }, (_, i) => { const a = (PHV + 90 + (180 * (rev ? 16 - i : i)) / 16) * D2R; return pr([x + PL.hueco * Math.cos(a), y + PL.hueco * Math.sin(a), z]); });
      paredes += pth1([...arc(z1, false), ...arc(z0, true)]);
    }
  }
  const borde = circ(0, 0, PL.r, z1, 72);
  const svg = X.prismSvg(C, ngon(PL.r, 72), z0, z1, { F, tone: "mid", cls: "kr-plato", cap: "none" }) +
    `<g class="iso-solid kr-plato"><path class="iso-top" fill-rule="evenodd" d="${borde}${huecos}"/>${paredes ? `<path class="kr-pared" d="${paredes}"/>` : ""}<path class="iso-line iso-edge" data-tone="mid" d="${borde}"/><path class="iso-line kr-hueco${DET ? "" : " kr-fino"}" d="${huecos}"/></g>`;
  put(name, [0, 0, (z0 + z1) / 2], svg + extra, [sh]);
}
// el tramo del vástago entre plato y plato: el separador (la varilla va por dentro)
const separador = (name, z0, z1, o = {}) => disc(name, FZp(0, 0), z0, z1, VA.separador, { cls: "kr-sep", owner: "vastago", ...o });

/* las gotas de un espacio, en dos ítems: detrás y delante del separador */
function gotas(name, lista, { cls = "kr-gota" } = {}) {
  const grupos = [["atras", lista.filter((g) => G.dot3(g.p, VH) < 0)], ["adelante", lista.filter((g) => G.dot3(g.p, VH) >= 0)]];
  for (const [tag, gs] of grupos) {
    if (!gs.length) continue;
    const c = gs.reduce((q, g) => G.add3(q, g.p), [0, 0, 0]).map((v) => v / gs.length);
    put(`${name}.${tag}`, c, `<path class="${cls}" d="${gs.map((g) => elipse(g.p, g.a, g.b, DET ? 14 : 9)).join("")}"/>`, gs.map((g) => A.ball(g.p, Math.min(g.a, g.b), {})));
  }
}
// un punto al azar en el disco de radio r, fuera de lo que tapa el separador en pantalla
function enDisco(rnd, r, libre = 9) {
  for (;;) { const a = TAU * rnd(), q = r * Math.sqrt(rnd()), p = [q * Math.cos(a), q * Math.sin(a), 0]; if (Math.abs(G.dot3(p, LAT)) > libre || Math.abs(G.dot3(p, VH)) > 14) return p; }
}

if (!DET) {
/* ====================================================================
   1 · el bastidor: los parales con sus pies (partidos por la rotura), las vigas de atrás, los brazos y la placa del
   accionamiento
   ==================================================================== */
const ha = BS.a / 2, yv = BS.y + ha, zTop = BS.vigas[3][0];
{
  const own = "bastidor";
  for (const s of [-1, 1]) {
    const x = s * BS.x;
    box(`bastidor.pie${s}`, [x - ha, BS.pie[0], 0], [x + ha, BS.pie[1], BS.a], { owner: own, ground: true, extra: Dots([[x, BS.pie[0] + 25], [x, BS.pie[1] - 25]].map(([a, b]) => at([a, b, BS.a + 0.4])), { size: 0.9, tone: "mid" }) });
    box(`bastidor.paral${s}a`, [x - ha, BS.y - ha, BS.a], [x + ha, yv, ZR0], { owner: own });
    box(`bastidor.paral${s}b`, [x - ha, BS.y - ha, ZR1], [x + ha, yv, BS.vigas[3][1]], { owner: own, ground: true });
  }
  for (const [z0, z1] of BS.vigas) box(`bastidor.viga${z0}`, [-BS.x + ha, BS.y - ha, z0], [BS.x - ha, yv, z1], { owner: own });
  const Q = BS.placa;
  for (const x of [Q.x[0] + 20, Q.x[1] - 60]) box(`placa.brazo${x}`, [x, yv, zTop + 10], [x + 40, Q.y[1] - 6, Q.z], { owner: own });
  box("placa", [Q.x[0], Q.y[0], Q.z], [Q.x[1], Q.y[1], Q.z + Q.t], { cls: "kr-paint", owner: own });
  ANCH.BASTIDOR = [-BS.x, yv, 1700];
}

/* ====================================================================
   2 · la zona de decantación de abajo, el cuerpo en dos tramos y la zona de arriba: la mitad de atrás, con el líquido que
   se ve en la abertura; las bridas de las uniones, las abrazaderas y la tapa
   ==================================================================== */
const own = "columna";
const abre = (name, z, dos = true) => {                 // un par de bridas en z: media vuelta cada una
  if (dos) cortado(`${name}.a`, ringRZ(Ro, BR.r, z - BR.t, z), { owner: own, skip: [3] });
  cortado(`${name}.b`, ringRZ(Ro, BR.r, z, z + BR.t), { owner: own, skip: [3], pernos: [BR.pernos, z + BR.t, BR.n] });
};
{
  // abajo: la boca, el fondo cónico, el cilindro, el cono y el cuello
  const rb = TS.tubo - 2.5;
  const prof = [[TS.tubo, AB.boca], [TS.tubo, AB.fondo - 2], [AB.R + tw, AB.z0], [AB.R + tw, AB.z1], [Ro, AB.cono], [R, AB.cono], [AB.R, AB.z1 + 1], [AB.R, AB.z0 + 3], [TS.tubo, AB.fondo + 3], [rb, AB.fondo + 3], [rb, AB.boca]];
  const agua = [[-R, AB.cono], [-AB.R, AB.z1 + 1], [-AB.R, AB.z0 + 3], [-TS.tubo, AB.fondo + 3], [TS.tubo, AB.fondo + 3], [AB.R, AB.z0 + 3], [AB.R, AB.z1 + 1], [R, AB.cono]];
  cortado("abajo", prof, { owner: own, agua: [[[AB.R, AB.z0 + 3], [TS.tubo, AB.fondo + 3]]], extra: `<path class="kr-agua" d="${poliXZ(agua)}"/>` });
  const tramo = (nm, z0, z1, g = false) => cortado(nm, ringRZ(R, Ro, z0, z1), { owner: own, ground: g, extra: `<path class="kr-agua" d="${poliXZ([[-R, z0], [R, z0], [R, z1], [-R, z1]])}"/>` });
  tramo("cuello.abajo", AB.cono, CU.z0);
  abre("brida.abajo", CU.z0);
  // el cuerpo, en dos tramos
  tramo("cuerpo.abajo", CU.z0, ZR0);
  tramo("cuerpo.arriba", ZR1, CU.z1);
  abre("brida.arriba", CU.z1);
  // arriba: el cuello, el cono y el cilindro; la fase pesada hasta la interfase, la capa de la liviana hasta el rebose
  const pA = [[Ro, CU.z1], [Ro, AR.cono], [AR.R + tw, AR.z0], [AR.R + tw, AR.z1], [AR.R, AR.z1], [AR.R, AR.z0 + 1], [R, AR.cono + 2], [R, CU.z1]];
  const aguaA = [[-R, CU.z1], [-R, AR.cono + 2], [-AR.R, AR.z0 + 1], [-AR.R, AR.interfase], [AR.R, AR.interfase], [AR.R, AR.z0 + 1], [R, AR.cono + 2], [R, CU.z1]];
  const zi = AR.interfase, zn = AR.nivel, Ra = AR.R;
  const liq = `<path class="kr-agua" d="${poliXZ(aguaA)}"/><path class="kr-agua" d="${medioDisco(Ra, zi)}"/>` +
    `<path class="kr-aceite" d="${poliXZ([[-Ra, zi], [Ra, zi], [Ra, zn], [-Ra, zn]])}"/><path class="kr-aceite-sup" d="${medioDisco(Ra, zn)}"/>` +
    `<path class="kr-borde-ac" d="${medioArco(Ra, zn)}${seg([-Ra, 0, zn], [Ra, 0, zn])}"/><path class="kr-interfase" d="${medioArco(Ra, zi)}"/><path class="kr-interfase" d="${seg([-Ra, 0, zi], [Ra, 0, zi])}"/>`;
  cortado("arriba", pA, { owner: own, extra: liq, agua: [[[AR.R, AR.z0 + 1], [R, AR.cono + 2]]] });
  // las bridas de la tapa y la tapa, con sus pernos
  cortado("tapa.brida", ringRZ(AR.R + tw, TP.r, AR.z1 - TP.t, AR.z1), { owner: own, skip: [3] });
  cortado("tapa", ringRZ(TP.ri, TP.r, AR.z1, AR.z1 + TP.t), { owner: own, pernos: [TP.pernos, AR.z1 + TP.t, TP.n / 2] });
  // las abrazaderas a las vigas
  for (const [nm, i] of [["abajo", 1], ["arriba", 2]]) {
    const [z0, z1] = BS.vigas[i];
    cortado(`abrazadera.${nm}`, ringRZ(AB.R + tw, AB.R + tw + 6, z0 + 10, z1 - 10), { owner: "abrazaderas", skip: [3] });
    box(`abrazadera.${nm}.brazo`, [-28, yv, z0 + 6], [28, -(AB.R + tw + 5.6), z1 - 6], { cls: "kr-ss", owner: "abrazaderas" });
  }
  ANCH.CUERPO = [-(R + tw / 2), 0, 1235];
  ANCH.DECANTA_ABAJO = [-(AB.R + tw / 2), 0, 640];
  ANCH.DECANTA_ARRIBA = [-(AR.R + tw / 2), 0, 2130];
  ANCH.INTERFASE = [-70, 0, zi];
  ANCH.CAPA = [60, 0, (zi + zn) / 2];
  // el venteo de la tapa
  const vx = 62, vy = -72, zt = AR.z1 + TP.t;
  route("tapa.venteo", [[vx, vy, zt], [vx, vy, zt + 62], [vx + 42, vy, zt + 62], [vx + 42, vy, zt + 34]], 6, 16, { ends: [true, false], free: [false, true] });
}

/* ====================================================================
   3 · la pila de platos en su vástago: el separador entre plato y plato, las tuercas y la varilla hasta la cruceta; el
   prensaestopas de la tapa y la guía
   ==================================================================== */
const PLATOS = [PL.abajo, PL.arriba].map((s) => Array.from({ length: s.n }, (_, i) => s.z + i * PL.sep));
{
  const F = FZp(0, 0);
  PLATOS.forEach((zs, j) => {
    zs.forEach((z, i) => {
      plato(`plato${j}.${i}`, z);
      if (i) separador(`separador${j}.${i}`, zs[i - 1] + PL.t, z);
    });
  });
  const [z0s, z1s] = PLATOS, zU = z1s[z1s.length - 1] + PL.t;
  // la punta de abajo, los dos medios separadores de la rotura y la tuerca de arriba
  disc("vastago.tuerca-abajo", F, z0s[0] - 8, z0s[0], VA.tuerca, { cls: "kr-sep", owner: "vastago", n: 6 });
  disc("vastago.punta", F, z0s[0] - 18, z0s[0] - 8, VA.r, { cls: "kr-sep", owner: "vastago" });
  separador("separador.rotura-a", z0s[z0s.length - 1] + PL.t, ZR0, { ground: true });
  separador("separador.rotura-b", ZR1, z1s[0]);
  disc("vastago.tuerca-arriba", F, zU, zU + 8, VA.tuerca, { cls: "kr-sep", owner: "vastago", n: 6 });
  disc("vastago.varilla", F, zU + 8, TS.guia.z[0], VA.r, { cls: "kr-sep", owner: "vastago" });
  disc("vastago.varilla2", F, TS.guia.z[1], TS.cruceta.z[0], VA.r, { cls: "kr-sep", owner: "vastago" });
  // el prensaestopas: el cuerpo, la empaquetadura en el corte y el collar con sus espárragos
  const S_ = TS.prensa, ro0 = TP.ri;
  media("prensa.cuerpo", ringRZ(ro0, S_.r, S_.z[0], S_.z[1]), { owner: "prensa", cls: "kr-cast" });
  capsLR("prensa.corte", [[13, S_.z[0]], [S_.r, S_.z[0]], [S_.r, S_.z[1]], [13, S_.z[1]]], { owner: "prensa", cls: "kr-cast-cut" });
  capsLR("prensa.estopa", ringRZ(ro0, 13, S_.z[0], S_.z[1]), { owner: "prensa", cls: "kr-caucho" });
  media("prensa.collar", ringRZ(ro0, S_.r - 1, S_.z[1] + 5, S_.collar), { owner: "prensa", cls: "kr-cast" });
  capsLR("prensa.collar.corte", ringRZ(ro0, S_.r - 1, S_.z[1] + 5, S_.collar), { owner: "prensa", cls: "kr-cast-cut" });
  media("prensa.casquillo", ringRZ(ro0, 12.5, S_.z[1], S_.z[1] + 5), { owner: "prensa", cls: "kr-cast" });
  ANCH.PRENSA = [-16, 0, S_.z[1] - 8];
  ANCH.VASTAGO = [0, VA.r, 2428];
  ANCH.PLATO = [-40, -5, PLATOS[1][3] + PL.t];
  // la guía: el bloque alrededor de la varilla, colgado de la placa del accionamiento
  const Q = BS.placa, [g0, g1] = TS.guia.z;
  box("guia.bloque", [-20, -44, g0], [20, 15, g1], { cls: "kr-cast", owner: "guia", extra: `<path class="kr-boca" d="${circ(0, 0, VA.r + 1.2, g1 + 0.3, 16)}"/>` });
  box("guia.placa", [-20, Q.y[1] - 8 - 0, g1], [20, Q.y[1], Q.z], { cls: "kr-cast", owner: "guia" });
}

/* ====================================================================
   4 · el accionamiento: la cruceta con su pasador, la biela, la excéntrica en el eje de salida, el reductor y el motor
   ==================================================================== */
{
  const own4 = "accionamiento", K = TS.cruceta, zp = K.pasador, zE = AC.z, FYp = { o: [0, 0, 0], a: YD, u: XD, v: ZD };
  box("cruceta.base", [-11, -14, K.z[0]], [11, 14, K.z[1]], { cls: "kr-cast", owner: "vastago" });
  for (const [y0, y1, t] of [[-14, -7, "a"], [7, 14, "b"]]) box(`cruceta.${t}`, [-11, y0, K.z[1]], [11, y1, K.alto], { cls: "kr-cast", owner: "vastago" });
  disc("cruceta.pasador", { o: [0, 0, zp], a: YD, u: XD, v: ZD }, 14, 18, 5, { cls: "kr-ss", owner: "vastago" });
  // la biela, a media carrera: el eje de la excéntrica está corrido AC.e a un lado
  const cE = [AC.e, zE], L = Math.hypot(cE[0], cE[1] - zp), ux = cE[0] / L, uz = (cE[1] - zp) / L;
  const en = (s, t) => [ux * s + uz * t, zp + uz * s - ux * t];
  const poly = [[9.5, -6], [L - AC.aro + 0.6, -7.5], [L - AC.aro + 0.6, 7.5], [9.5, 6]].map(([s, t]) => en(s, t));
  const prisma = (name, pl, y0, y1, o = {}) => { const sh = A.prism(FYp, pl, y0, y1, { name, owner: own4 }); record(sh); const c = pl.reduce((q, p) => [q[0] + p[0] / pl.length, q[1] + p[1] / pl.length], [0, 0]); put(name, [c[0], (y0 + y1) / 2, c[1]], X.prismSvg(C, pl, y0, y1, { F: FYp, tone: "mid", cls: o.cls || "kr-cast" }) + (o.extra || ""), [sh]); };
  disc("biela.ojo", { o: [0, 0, zp], a: YD, u: XD, v: ZD }, -6.5, 6.5, 10, { cls: "kr-cast", owner: own4 });
  prisma("biela", poly, -5, 5);
  // el aro de la biela con la excéntrica adentro y el eje, dibujados sobre su cara
  const circY = (x, z, r, y, n = 40) => pth1(Array.from({ length: n }, (_, i) => pr([x + r * Math.cos((TAU * i) / n), y, z + r * Math.sin((TAU * i) / n)])));
  const Fe = { o: [cE[0], 0, cE[1]], a: YD, u: XD, v: ZD };
  disc("biela.aro", Fe, -8, 8, AC.aro, { cls: "kr-cast", owner: own4 });
  disc("excentrica", Fe, 8, 11, AC.ecc, { cls: "kr-ss", owner: own4 });
  disc("excentrica.eje", { o: [0, 0, zE], a: YD, u: XD, v: ZD }, 11, 17, 9, { cls: "kr-cast", owner: own4 });
  const Bx = AC.caja, Q = BS.placa, zb = Q.z + Q.t;
  disc("reductor.eje", { o: [0, 0, zE], a: YD, u: XD, v: ZD }, Bx.y[1] + 6, -8, 9, { cls: "kr-ss", owner: own4 });
  disc("reductor.tapa", { o: [0, 0, zE], a: YD, u: XD, v: ZD }, Bx.y[1], Bx.y[1] + 6, 30, { cls: "kr-paint", owner: own4 });
  const tornillos = Dots([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => at([a * 38, Bx.y[1] + 0.4, zE + b * 46])), { size: 0.9, tone: "mid" });
  box("reductor", [-Bx.x, Bx.y[0], zb], [Bx.x, Bx.y[1], zE + Bx.h], { cls: "kr-paint", owner: own4, r: 0, extra: tornillos });
  // el motor, atornillado de brida al reductor, con sus aletas, su caja de bornes y su tapa del ventilador
  const M = AC.motor, ym = (Bx.y[0] + Bx.y[1]) / 2, zm = zE + 2, Fm = { o: [0, ym, zm], a: XD, u: YD, v: ZD };
  disc("motor.brida", Fm, Bx.x, M.x[0], M.r + 4, { cls: "kr-paint", owner: own4 });
  let aletas = "";
  for (let i = 0; i < 11; i++) { const a = (-20 + i * 13) * D2R; const y = ym + (M.r + 0.3) * Math.cos(a), z = zm + (M.r + 0.3) * Math.sin(a); aletas += seg([M.x[0] + 14, y, z], [M.x[1] - 14, y, z]); }
  disc("motor", Fm, M.x[0], M.x[1], M.r, { cls: "kr-paint", owner: own4, extra: Ln(aletas, { tone: "lo" }) });
  disc("motor.ventilador", Fm, M.x[1], M.x[1] + 34, M.r + 1.5, { cls: "kr-paint", owner: own4 });
  const zc = zm + Math.sqrt(M.r ** 2 - 24 ** 2) + 0;
  box("motor.bornes", [105, ym - 24, zc], [165, ym + 24, zm + M.r + 26], { cls: "kr-paint", owner: own4 });
  ANCH.ACCIONAMIENTO = [-Bx.x, Bx.y[1], zE + 30];
  ANCH.EXCENTRICA = [cE[0] - AC.ecc * 0.5, 11, cE[1] + AC.ecc * 0.5];
  ANCH.BIELA = en(L * 0.45, 0).flatMap((v, i) => (i ? [0, v] : [v]));
}

/* ====================================================================
   5 · las líneas: el anillo distribuidor con su entrada, la del solvente y el rebose de la fase liviana
   ==================================================================== */
const cara = (Rh, r) => Math.sqrt(Rh * Rh - r * r);
const ejeR = (phi, z) => ({ o: [0, 0, z], a: radial(phi), u: [-Math.sin(phi * D2R), Math.cos(phi * D2R), 0], v: ZD });
function boquilla(name, phi, z, Rh, { fin = TS.linea.fin } = {}) {
  // el tubo soldado a la pared, la unión universal y el tramo que sigue
  const F = ejeR(phi, z), r = TS.tubo, u = TS.linea.union;
  disc(`${name}.tubo`, F, cara(Rh, r) - 0.4, u, r, { owner: own });
  disc(`${name}.union`, F, u, u + 22, 17, { cls: "kr-cast", owner: own, n: 8 });
  disc(`${name}.sigue`, F, u + 22, fin, r, { owner: own });
}
{
  // el anillo: un aro de tubo que sale de una te y vuelve a ella, con sus orificios por encima
  const c = radial(AN.phi).map((v) => v * AN.R); c[2] = AN.z;
  ball("anillo.te", c, 12.5, { cls: "kr-ss", owner: own });
  const tubo8 = Array.from({ length: 10 }, (_, i) => { const a = (TAU * (i + 0.5)) / 10; return [AN.R + AN.r * Math.cos(a), AN.z + AN.r * Math.sin(a)]; });
  const orificio = Array.from({ length: AN.orificios }, (_, i) => AN.phi + (360 * (i + 1)) / (AN.orificios + 1));
  const da = Math.asin(12.3 / 2 / AN.R) * 2 / D2R, [f0, f1] = [AN.phi - 360 + da, AN.phi - da];
  revV("anillo", tubo8, { owner: own, sectors: [[f0, PHV - 90], [PHV - 90, PHV], [PHV, PHV + 90], [PHV + 90, f1]], steps0: 9, extras: (a0, a1) => Dots(orificio.filter((f) => [f, f - 360].some((g) => g >= a0 && g < a1)).map((f) => at([AN.R * Math.cos(f * D2R), AN.R * Math.sin(f * D2R), AN.z + AN.r + 0.3])), { size: 0.75, tone: "hi" }) });
  disc("anillo.entrada", ejeR(AN.phi, AN.z), AN.R + entry(12.5, TS.tubo), cara(R, TS.tubo) + 0.3, TS.tubo, { owner: own });
  boquilla("alimentacion", AN.phi, AN.z, Ro);
  ANCH.DISTRIBUIDOR = [AN.R * Math.cos(150 * D2R), AN.R * Math.sin(150 * D2R), AN.z];
  ANCH.ENTRADA_ACEITE = G.pointOf(ejeR(AN.phi, AN.z), TS.linea.union + 11, 0, 0);
  // el solvente: el tubo radial, el codo y la bajada hacia los platos
  const s = radial(SV.phi).map((v) => v * SV.r); s[2] = SV.z;
  ball("solvente.codo", s, 12.8, { cls: "kr-ss", owner: own });
  disc("solvente.adentro", ejeR(SV.phi, SV.z), SV.r + entry(12.8, TS.tubo), cara(R, TS.tubo) + 0.3, TS.tubo, { owner: own });
  disc("solvente.bajada", FZp(s[0], s[1]), SV.boca, SV.z - entry(12.8, TS.tubo), TS.tubo, { owner: own });
  boquilla("solvente", SV.phi, SV.z, Ro);
  ANCH.ENTRADA_SOLVENTE = G.pointOf(ejeR(SV.phi, SV.z), 118, 0, 8);
  // el rebose: el agujero en la pared por dentro, el tubo, el codo y la bajada
  const F = ejeR(RB.phi, AR.nivel), q = radial(RB.phi).map((v) => v * RB.codo);
  const Kc = ball("rebose.codo", [q[0], q[1], AR.nivel], 13.5, { cls: "kr-ss", owner: own });
  disc("rebose.tubo", F, cara(AR.R + tw, TS.tubo) - 0.4, RB.codo - entry(13.5, TS.tubo), TS.tubo, { owner: own });
  const Fb = FZp(q[0], q[1]);
  disc("rebose.bajada", Fb, RB.fin + 57, AR.nivel - entry(13.5, TS.tubo), TS.tubo, { owner: own });
  disc("rebose.union", Fb, RB.fin + 35, RB.fin + 57, 17, { cls: "kr-cast", owner: own, n: 8 });
  disc("rebose.sigue", Fb, RB.fin, RB.fin + 35, TS.tubo, { owner: own });
  const br = AR.R - 0.6, aB = RB.phi * D2R, bo = Array.from({ length: 20 }, (_, i) => { const t = (TAU * i) / 20, da2 = ((TS.tubo - 2) * Math.cos(t)) / br; return pr([br * Math.cos(aB + da2), br * Math.sin(aB + da2), AR.nivel + (TS.tubo - 2) * Math.sin(t)]); });
  put("rebose.boca", [br * Math.cos(aB) + 8, br * Math.sin(aB), AR.nivel], `<path class="kr-boca" d="${pth1(bo)}"/>`, [A.disc(F, br - 1.2, br - 0.4, TS.tubo - 2, {})]);
  ANCH.REFINADO = [Kc.c[0], Kc.c[1], RB.fin + 46];
}

/* ====================================================================
   6 · la pierna del extracto: de la brida del fondo baja, cruza y sube por fuera (partida por la rotura) hasta la te; por
   un lado rebosa y baja, y por arriba tiene su venteo; los brazos que la sujetan a las vigas
   ==================================================================== */
{
  const ownP = "pierna", r = TS.tubo, F = FZp(0, 0), x = PI_.x;
  const grapas = [1, 2].flatMap((i) => { const zc = (BS.vigas[i][0] + BS.vigas[i][1]) / 2; return [zc + 12.05]; });
  disc("fondo.brida-a", F, AB.boca - 8, AB.boca, 26, { owner: own, extra: "" });
  disc("fondo.brida-b", F, AB.boca - 16, AB.boca - 8, 26, { owner: own });
  route("pierna.abajo", [[0, 0, AB.boca - 16], [0, 0, PI_.zb], [x, 0, PI_.zb], [x, 0, ZR0]], r, PI_.codo, { owner: ownP, ends: [true, false], free: [false, true], cortes: grapas });
  const Rt = 14.5, Tt = ball("pierna.te", [x, 0, PI_.te], Rt, { cls: "kr-ss" });
  route("pierna.arriba", [[x, 0, ZR1], onBall(Tt, [0, 0, -1], r)], r, PI_.codo, { owner: ownP, ends: [false, true], free: [true, false], cortes: grapas });
  route("pierna.venteo", [onBall(Tt, ZD, r), [x, 0, PI_.venteo], [x + 58, 0, PI_.venteo], [x + 58, 0, PI_.venteo - 34]], r, 27, { owner: ownP, ends: [true, false], free: [false, true] });
  const Kt = ball("pierna.codo", [PI_.lado, 0, PI_.te], 13.5, { cls: "kr-ss", owner: ownP });
  disc("pierna.rebose", { o: [0, 0, PI_.te], a: XD, u: YD, v: ZD }, x + entry(Rt, r), PI_.lado - entry(13.5, r), r, { owner: ownP });
  const Fs = FZp(PI_.lado, 0);
  disc("pierna.bajada", Fs, PI_.baja + 57, PI_.te - entry(13.5, r), r, { owner: ownP });
  disc("pierna.union", Fs, PI_.baja + 35, PI_.baja + 57, 17, { cls: "kr-cast", owner: ownP, n: 8 });
  disc("pierna.sigue", Fs, PI_.baja, PI_.baja + 35, r, { owner: ownP });
  void Kt;
  for (const i of [1, 2]) {
    const zc = (BS.vigas[i][0] + BS.vigas[i][1]) / 2;
    disc(`pierna.grapa${i}`, FZp(x, 0), zc - 12, zc + 12, r + 3, { cls: "kr-cast", owner: ownP });
    box(`pierna.brazo${i}`, [x - 8, yv, zc - 8], [x + 8, -(r + 2.6), zc + 8], { cls: "kr-ss", owner: ownP });
  }
  ANCH.PIERNA = [x, 0, 1250];
  ANCH.PIERNA_FONDO = [x * 0.6, 0, PI_.zb];
  ANCH.PIERNA_TE = [x, 0, PI_.te];
  ANCH.VENTEO = [x + 58, 0, PI_.venteo - 14];
  ANCH.EXTRACTO = [PI_.lado, 0, PI_.baja + 90];
}

/* ====================================================================
   7 · las gotas de la fase liviana: del anillo al primer plato, entre los platos, en la zona de arriba hasta la interfase
   (más grandes y juntas cerca de ella) y unas pocas que el extracto arrastra a la zona de abajo. Van más grandes de lo real
   ==================================================================== */
{
  const rnd = azar(40), ga = 2.9;
  const espacio = (name, z0, z1, n) => {
    const l = [];
    for (let i = 0; i < n; i++) {
      const p = enDisco(rnd, 43), junto = i % 2 === 0;
      l.push(junto ? { p: [p[0], p[1], z1 - 2.4 - 4 * rnd()], a: ga * 1.15, b: ga * 0.75 } : { p: [p[0], p[1], z0 + 6 + (z1 - z0 - 16) * rnd()], a: ga * (0.75 + 0.35 * rnd()), b: ga * (0.75 + 0.35 * rnd()) });
    }
    gotas(name, l);
  };
  const [za, zb] = PLATOS;
  espacio("gotas.anillo", AN.z + 12, za[0], 14);
  for (const zs of PLATOS) for (let i = 1; i < zs.length; i++) espacio(`gotas.${zs[0]}.${i}`, zs[i - 1] + PL.t, zs[i], 19);
  espacio("gotas.rotura-a", za[za.length - 1] + PL.t, ZR0, 6);
  espacio("gotas.rotura-b", ZR1, zb[0], 7);
  // sobre el último plato y en el cono, sin tapar la entrada del solvente
  const l1 = [];
  while (l1.length < 16) { const p = enDisco(rnd, 44), z = zb[zb.length - 1] + 12 + 180 * rnd(); if (z > SV.boca - 14 && z < SV.z + 24 && G.dot3(p, LAT) < -4) continue; l1.push({ p: [p[0], p[1], z], a: ga, b: ga }); }
  gotas("gotas.arriba", l1);
  const l2 = [];
  while (l2.length < 46) {
    const f = Math.sqrt(rnd()), z = AR.z0 + 6 + (AR.interfase - AR.z0 - 14) * f, p = enDisco(rnd, Math.min(112, 60 + 160 * f));
    const g = ga * (0.9 + 1.0 * f * f);
    if (l2.every((q) => { const a = at(q.p), b = at([p[0], p[1], z]); return Math.hypot(a[0] - b[0], a[1] - b[1]) > (q.a + g) * KS; })) l2.push({ p: [p[0], p[1], z], a: g, b: g });
  }
  gotas("gotas.zona-arriba", l2);
  // las que llegan a la interfase, aplastadas contra ella, a lo ancho del corte
  const l3 = [];
  for (let x = -112; x <= 112; x += 14.5) { const xx = x + 4 * (rnd() - 0.5); if (Math.abs(xx) < 11) continue; l3.push({ p: [xx, 4, AR.interfase - 3.4], a: 5.6 + 1.6 * rnd(), b: 3 }); }
  gotas("gotas.interfase", l3);
  const l4 = [];
  for (let i = 0; i < 9; i++) { const p = enDisco(rnd, 80); l4.push({ p: [p[0], p[1], 760 + 170 * Math.sqrt(rnd())], a: ga * 0.8, b: ga * 0.8 }); }
  gotas("gotas.zona-abajo", l4.map((g) => ({ ...g, p: g.p[2] > 890 ? [g.p[0] * 0.5, g.p[1] * 0.5, g.p[2]] : g.p })));
}

/* ====================================================================
   8 · las flechas: la fase liviana (dorada) entra, sube y rebosa; la pesada (azul) entra, baja y sube por la pierna; la
   carrera del vástago, en la tinta
   ==================================================================== */
{
  const Oz = { cls: "kr-sube", hcls: "kr-sube-p", w: 5, head: 12 }, Wz = { cls: "kr-baja", hcls: "kr-baja-p", w: 5, head: 12 };
  const Fa = ejeR(AN.phi, AN.z), Fv = ejeR(SV.phi, SV.z), f0 = TS.linea.fin;
  arrow("flecha.aceite-entra", [G.pointOf(Fa, f0 + 95, 0, 0), G.pointOf(Fa, f0 + 12, 0, 0)], Oz);
  arrow("flecha.solvente-entra", [G.pointOf(Fv, f0 + 95, 0, 0), G.pointOf(Fv, f0 + 12, 0, 0)], Wz);
  const q = radial(RB.phi).map((v) => v * RB.codo);
  arrow("flecha.refinado-sale", [[q[0], q[1], RB.fin - 10], [q[0], q[1], RB.fin - 88]], Oz);
  arrow("flecha.extracto-sale", [[PI_.lado, 0, PI_.baja - 10], [PI_.lado, 0, PI_.baja - 95]], Wz);
  // adentro
  arrow("flecha.sube-abajo", [[47, 66, 1090], [47, 66, 1262]], Oz);
  arrow("flecha.baja-abajo", [[6, 66, 1262], [6, 66, 1090]], Wz);
  arrow("flecha.sube-arriba", [[47, 66, 1697], [47, 66, 1869]], Oz);
  arrow("flecha.baja-arriba", [[6, 66, 1869], [6, 66, 1697]], Wz);
  arrow("flecha.extracto-baja", [[0, 20, 830], [0, 20, 610]], Wz);
  arrow("flecha.refinado", [[-25, 20, 2262], [-25, 20, 2345], [-100, 20, 2345]], Oz);
  arrow("flecha.pierna-abajo", [[PI_.x + 32, 0, 900], [PI_.x + 32, 0, 1070]], Wz);
  arrow("flecha.pierna-arriba", [[PI_.x + 32, 0, 1825], [PI_.x + 32, 0, 1995]], Wz);
  doble("flecha.carrera", [44, 20, 2536], [44, 20, 2610]);
}

/* ====================================================================
   9 · las marcas de la rotura, en las paredes del cuerpo, en los parales y en la pierna
   ==================================================================== */
{
  const zm = (ZR0 + ZR1) / 2, ptsR = [[-Ro, 0], [Ro, 0], [-BS.x, yv], [BS.x, yv], [PI_.x, 0]];
  for (const [i, [x, y]] of ptsR.entries()) {
    const a = at([x, y, ZR0]), b = at([x, y, ZR1]), m = at([x, y, zm]);
    const d = `M${rr(a[0])} ${rr(a[1])}L${rr(b[0])} ${rr(b[1])}`;
    const d2 = `M${rr(m[0] - 9)} ${rr(m[1] + 1)}L${rr(m[0] + 9)} ${rr(m[1] - 7)}M${rr(m[0] - 9)} ${rr(m[1] + 8)}L${rr(m[0] + 9)} ${rr(m[1])}`;
    put(`rotura.marca${i}`, [x, y + 2, zm], `<path class="kr-ruptura" d="${d}"/><path class="kr-ruptura-marca" d="${d2}"/>`, [A.tube([[x, y + 2, ZR0], [x, y + 2, ZR1]], 4), A.tube([-1, 1].map((q) => G.add3([x, y + 2, zm], G.mul3(LAT, (q * 9) / KS))), 9 / KS)]);
  }
}

/* ====================================================================
   10 · la persona, de pie en el piso, junto a la pierna
   ==================================================================== */
{
  const per = personaDePie({ P, pie: [PS.x, PS.y, 0], rumbo: PS.rumbo, mm: 1, adelante: "der" });
  per.shapes.forEach(record);
  put("persona", per.ref, per.svg, per.shapes);
  ANCH.PERSONA = per.anclas.PECHO;
}
} else {
/* ====================================================================
   11 · el círculo: dos platos con el separador, la pared cortada del cuerpo, la fase continua y las gotas a su tamaño
   ==================================================================== */
  const za = ZPD, zb = ZPD + PL.sep, s0 = za - 60, s1 = zb + 75, rnd = azar(7);
  cortado("cuerpo", ringRZ(R, Ro, s0, s1), { owner: "columna", ground: true, extra: `<path class="kr-agua" d="${poliXZ([[-R, s0], [R, s0], [R, s1], [-R, s1]])}"/>` });
  // la carrera: a la derecha del separador, delante de las gotas
  const F1 = [27, 30, za + PL.t + 15], F2 = [27, 30, za + PL.t + 15 + VA.carrera];
  const [ax, ay] = at(F1), [bx, by] = at(F2);
  const lejos = (p, m) => { const [x, y] = at(p); return Math.abs(x - (ax + bx) / 2) > 13 + m * KS || y > Math.max(ay, by) + 8 + m * KS || y < Math.min(ay, by) - 8 - m * KS; };
  const [g0, g1] = DT.gota, radio = () => g0 + (g1 - g0) * Math.sqrt(rnd());
  // las gotas de un espacio: la capa debajo del plato de arriba, las sueltas y las que acaban de pasar el de abajo
  function espacio(name, z0, z1, { junto = 0, sueltas = 0, pasan = 0 }) {
    const l = [];
    const mete = (p, a, b) => { if (!lejos(p, a)) return false; const q = at(p); if (l.some((g) => { const c = g.s; return Math.hypot(c[0] - q[0], c[1] - q[1]) < 0.72 * (g.a + a) * KS; })) return false; l.push({ p, a, b, s: q }); return true; };
    for (let i = 0, n = 0; n < junto && i < 6000; i++) {
      const f = (PHV - 105 + 210 * rnd()) * D2R, q = 30 + 18.3 * Math.sqrt(rnd()), h = 5.2 * rnd() ** 1.6, r = radio();
      const p = [q * Math.cos(f), q * Math.sin(f), z1 - 0.55 * r - h];
      if (mete(p, h < 1.1 ? r * 1.3 : r, h < 1.1 ? r * 0.72 : r)) n++;
    }
    for (let i = 0, n = 0; n < sueltas && i < 6000; i++) { const p = enDisco(rnd, 48, 10), r = radio(); if (mete([p[0], p[1], z0 + 3 + (z1 - z0 - 8) * rnd()], r, r)) n++; }
    for (let i = 0, n = 0; n < pasan && i < 6000; i++) {
      const [hx, hy] = HUECOS[Math.floor(rnd() * HUECOS.length)], t = TAU * rnd(), q = 5.6 * Math.sqrt(rnd()), h = 9 * rnd(), r = radio();
      if (mete([hx + q * Math.cos(t), hy + q * Math.sin(t), z0 + 1.2 + h], h < 3 ? r * 0.85 : r, h < 3 ? r * 1.25 : r)) n++;
    }
    gotas(name, l);
  }
  espacio("gotas.debajo", s0, za, { junto: 90, sueltas: 40 });
  plato("plato.abajo", za);
  espacio("gotas.entre", za + PL.t, zb, { junto: 120, sueltas: 70, pasan: 70 });
  plato("plato.arriba", zb);
  espacio("gotas.encima", zb + PL.t, s1, { sueltas: 60, pasan: 70 });
  separador("separador.a", s0, za, { ground: true });
  separador("separador.b", za + PL.t, zb, { ground: true });
  separador("separador.c", zb + PL.t, s1, { ground: true });
  doble("carrera", F1, F2, { w: 5, head: 11 });
  ANCH.D_CARRERA = [27, 30, za + PL.t + 15 + VA.carrera / 2];
  ANCH.D_SEPARADOR = [0, VA.separador, za + PL.t + 24];
  ANCH.D_GOTAS = [-34, 34, zb - 4];
  ANCH.D_PLATO = [40, 12, zb + PL.t];
}

/* ---------- orden y salida ---------- */
if (process.env.KR_ITEM) {
  for (const nm of process.env.KR_ITEM.split(",")) {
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
if (!FAST) A.settle(R_, PA, { step: STEP, tolerance: 0.03 });
if (!FAST) console.log("orden:", ((Date.now() - t0) / 1000).toFixed(1), "s");
R_.items.sort((a, b) => a.key - b.key);

const shades = (f, t, s) => `--anatomy-paper:${f};--anatomy-face:${f};--anatomy-top:${t};--anatomy-shade-0:${s[0]};--anatomy-shade-1:${s[1]};--anatomy-shade-2:${s[2]};--anatomy-shade-3:${s[3]}`;
const flat = (c) => shades(c, c, [c, c, c, c]);
const ACERO = ["#EEF0F2", "#F7F8F9", ["#C9CED3", "#D6DADE", "#E1E4E7", "#ECEEF0"]];
const FUND = ["#DFE2E5", "#E9EBED", ["#C1C6CB", "#CACFD3", "#D3D7DA", "#DADDE0"]];
const PINT = ["#E4E8EA", "#EDF0F1", ["#C7CDD1", "#D0D5D8", "#D8DCDF", "#DFE2E4"]];
const CAUCHO = "#475057";
const CSS = `.kr-ss{${shades(...ACERO)}}.kr-plato{${shades(...ACERO)}}.kr-sep{${shades(...FUND)}}.kr-cast{${shades(...FUND)}}.kr-paint{${shades(...PINT)}}.kr-perfil{${shades(...PINT)}}
.kr-cut{${flat("#C9CED3")}}.kr-cast-cut{${flat("#C1C6CB")}}.kr-caucho{${flat(CAUCHO)}}
.kr-pared{fill:#C9CED3;stroke:none}.kr-hueco{stroke:#525C64;stroke-width:.5px}.kr-hueco.kr-fino{stroke-width:.26px}.kr-boca{fill:#525C64;stroke:none}
.kr-agua{fill:#BCD0E6;fill-opacity:.6;stroke:none}.kr-aceite{fill:#E3CF7A;fill-opacity:.7;stroke:none}.kr-aceite-sup{fill:#E3CF7A;fill-opacity:.55;stroke:none}
.kr-borde-ac{fill:none;stroke:#B08A1E;stroke-width:.7px}.kr-interfase{fill:none;stroke:#B08A1E;stroke-width:1.1px}
.kr-gota{fill:#E3CF7A;stroke:#B08A1E;stroke-width:.7px}
.kr-sube{fill:none;stroke:#B08A1E;stroke-width:2.3px;stroke-linecap:round;stroke-linejoin:round}.kr-sube-p{fill:#B08A1E;stroke:none}
.kr-baja{fill:none;stroke:#2E5E9E;stroke-width:2.3px;stroke-linecap:round;stroke-linejoin:round}.kr-baja-p{fill:#2E5E9E;stroke:none}
.kr-halo{fill:none;stroke:#FFFFFF;stroke-width:4.6px;stroke-opacity:.75;stroke-linejoin:round;stroke-linecap:round}
.kr-carrera{fill:none;stroke:#19222F;stroke-width:1.6px}.kr-carrera-p{fill:#19222F;stroke:none}.kr-carrera-o{fill:none;stroke:#FFFFFF;stroke-width:4.6px}.kr-carrera-po{fill:#FFFFFF;stroke:#FFFFFF;stroke-width:3px;stroke-linejoin:round}
.kr-ruptura{fill:none;stroke:#525C64;stroke-width:.9px;stroke-dasharray:6 4}.kr-ruptura-marca{fill:none;stroke:#19222F;stroke-width:1.2px;stroke-linecap:round}
.kr-det-fondo{fill:#FFFFFF;stroke:none}.kr-det-marco{fill:none;stroke:#525C64;stroke-width:1px}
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
  ? k.figureSvg({ width: W_, height: H_, label: "Dos platos, ampliados", body: [`<style>${CSS}</style><defs><clipPath id="krDet"><circle cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/></clipPath></defs><g class="kr-items" clip-path="url(#krDet)"><circle class="kr-det-fondo" cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/>${groups.join("")}</g><circle class="kr-det-marco" cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/>`] })
  : k.figureSvg({ width: W_, height: H_, label: "Una columna Karr", body: [`<style>${CSS}</style><g class="kr-items">${groups.join("")}</g>`] });
const OUTD = join(HERE, "out");
mkdirSync(OUTD, { recursive: true });
const svgOut = compact(svg);
const base = DET ? "detalle" : "fig";
writeFileSync(join(OUTD, `${base}.svg`), svgOut);
writeFileSync(join(OUTD, "fig.css"), k.ISO_CSS);
writeFileSync(DET ? join(OUTD, "preview-detalle.html") : join(OUTD, "preview.html"), k.pageHtml({ title: "Columna Karr", theme: "light", width: DET ? 420 : W_, body: `<div class="iso-stage">${svgOut}</div>`, script: "" }));
console.log("items", R_.items.length, "escala", KS.toFixed(4), "svg", Math.round(svgOut.length / 1024), "KB");
writeFileSync(join(OUTD, `${base}_data.json`), JSON.stringify({ P, W: W_, H: H_, ANCLAS: ANCH, CDET, MDET, RDET }));
if (!FAST && !process.argv.includes("--orden")) A.auditOrExit(R_, PA, { crowd: [["pierna.arriba", "bastidor.*"], ["pierna.venteo", "pierna.rebose"], ["pierna.abajo", "abajo*"]], allow: [["pierna.grapa*", "pierna.a*"], ["motor", "motor.bornes"], ["solvente.adentro", "solvente.bajada"]] });
