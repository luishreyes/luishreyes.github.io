/* ====================================================================
   Casa de calderas en isométrico (skill anatomy), para el capítulo 28 del libro de operaciones unitarias (Servicios de
   planta): el área 300 de la planta de aceite esencial, que da el vapor vivo de la batería de arrastre.
   Concepto: el agua de alimentación sale de TK-301, el tanque de alimentación, que recibe el hidrolato del florentino y
   la reposición ablandada por la cabeza desaireadora V-301, y se calienta con vapor; las bombas P-301 A/B, bajo el
   tanque alto, la llevan a la caldera H-301 por la retención y la válvula de la alimentación. En la caldera el
   quemador de gas sopla la llama por el hogar (el primer paso); los humos dan la vuelta en la cámara de inversión de
   atrás, sumergida en el agua (espalda húmeda), vuelven por los tubos del segundo paso a la cámara de humos de adelante
   y van por los del tercero a la caja de humos de atrás y a la chimenea. El agua hierve alrededor de todo eso; el vapor
   sale por la válvula principal de arriba al cabezal, de ahí a la línea de 4 in hacia la batería, que bota su
   condensado por la primera bota y su trampa termodinámica. Las purgas (la de fondo, con su válvula de purga rápida, y
   la continua, de los sólidos disueltos, que toma el agua bajo el nivel) van al tanque de purga, que las enfría con agua
   antes del drenaje.
   Corte: a la caldera se le quitó la mitad que mira al lector (y > 0) entre la placa de atrás y el anillo de adelante:
   se ven el hogar y la cámara de inversión cortados por el plano del eje, los tubos del segundo y del tercer paso de la
   mitad de atrás, el agua cortada en el plano (translúcida) con su nivel, el espacio del vapor con sus tirantes y la
   carcasa por dentro. El anillo de adelante queda entero, con la columna de nivel, la alimentación y el manómetro.
   La figura es solo del libro: lleva la persona de referencia de 1,75 m (../persona.mjs), de pie junto al quemador.
   Uso: node build.mjs [--audit] [--fast]   (CC_PER="x,y,rumbo" prueba otro lugar para la persona; CC_ITEM="pieza"
   lista lo que se cruza con una pieza en pantalla; CC_PAIRS="pieza" los pares del orden de una pieza)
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
const X = await import(join(HERE, "../extractor-arrastre/xprism.mjs"));
const GEO = await import(join(HERE, "geo.mjs"));
const { personaDePie, CSS_PERSONA } = await import(join(HERE, "../persona.mjs"));
const FAST = process.argv.includes("--fast");
const STEP = Number(process.env.CC_STEP || 0.25);
const CC = GEO.CC, DN = GEO.DN, RS = GEO.RS, RC = GEO.RC;
const AZ = CC.AZ, EL = CC.EL;
const { ZA, R, xR, xF } = CC;
const NWL = ZA + CC.NWL;

const W = 860, H = 660;
const XD = [1, 0, 0], YD = [0, 1, 0], ZD3 = [0, 0, 1];
const D2R = Math.PI / 180, PI = Math.PI, TAU = 2 * Math.PI;
const ANCH = {};                                                  // los puntos de los rótulos del libro (libro.mjs)

/* ---------- la cámara ---------- */
const EXT = [];
const ext = (...pts) => EXT.push(...pts);
for (const x of [CC.losa.x0, CC.losa.x1]) for (const y of [CC.losa.y0, CC.losa.y1]) ext([x, y, 0]);
ext([CC.rear.x0 - 300, 0, CC.chim.z1 + 50], [CC.rear.x0, 0, CC.chim.z1 + 50], [-4350, -1000, 5050], [-6450, 700, 0], [-6450, 700, 1200]);
ext([-6000, -1000, 4600], [-6000, 150, 4300], [CC.linea.x1 + 20, CC.cab.y, CC.linea.z + 120], [CC.linea.x1, CC.cab.y, 300], [3200, 1700, 0], [-3700, 1950, 0]);
ext([CC.persona.x, CC.persona.y, 0], [CC.persona.x, CC.persona.y, 1800], [CC.rear.x0 + 170, 0, CC.chim.z1 + 360]);
const P = k.fitProjection(EXT, W, H, { pad: 14, azimuth: AZ, elevation: EL });
const C = X.xCam(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const path3 = (points, closed = false) => k.pathOf(points.map(at), closed);
const V3 = G.viewOf(P), L3 = G.lightOf(P);
const HV = G.unit3([V3[0], V3[1], 0]);                          // hacia el lector, en el piso
// la silueta de un cilindro a lo largo de x, en el ángulo del plano (y, z) medido desde +y hacia +z
const PHI = Math.atan2(V3[2], V3[1]);
const TS = PHI + PI / 2;                                         // arriba, detrás del eje: de aquí hacia atrás se ve por dentro
const TS0 = PHI - PI / 2;                                        // abajo, adelante

/* El dibujo va en milímetros; el audit, en centímetros (como el extractor): cm() pasa cada forma registrada a
   centímetros (con sus cortes) y PA es la misma cámara con la escala por 10. */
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
// prisma en un marco cualquiera (sección en u, v; a lo largo de a); la sección puede ser cóncava
function fp(name, F, poly, s0, s1, style = {}, { extra = "", skip = null, cls = "", cut = null, ref = null, cap = "auto", owner, ground, shapes = null, rec = true, pre = "" } = {}) {
  const sh = A.prism(F, poly, s0, s1, { name, owner, ...(cut ? { cut } : {}), ...(ground ? { ground } : {}) });
  const shape = rec ? record(sh) : sh;
  const cu = poly.reduce((q, p) => q + p[0], 0) / poly.length, cv = poly.reduce((q, p) => q + p[1], 0) / poly.length;
  const centre = ref || G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cu)), G.mul3(F.v, cv));
  put(name, centre, pre + X.prismSvg(C, poly, s0, s1, { F, tone: "mid", ...style, skip, cls, cap }) + extra, shapes || [shape]);
  return shape;
}
function turned(name, F, profile, style = {}, { extra = "", rims, owner, smooth, steps, bevel = 0, cls = "", cut = null, inner = "", hole = null, ground } = {}) {
  const opts = { bevel, ...(rims ? { rims } : {}), ...(smooth !== undefined ? { smooth } : {}), ...(steps ? { steps } : {}), ...(hole ? { hole } : {}) };
  const paths = G.solidOf(profile, F, P, opts);
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  const meta = { name, owner, ...(cut ? { cut } : {}), ...(ground ? { ground } : {}) };
  const shape = record(hole ? A.body(F, profile.map(([s, r]) => [s, r]), meta) : A.solid(F, profile, meta));
  let body = S(paths, { tone: "mid", inner, ...style });
  if (hole) body = body.replace('<g class="iso-solid"', '<g class="iso-solid" fill-rule="evenodd"');
  put(name, G.add3(F.o, G.mul3(F.a, mid)), wrap(body + extra, cls), [shape]);
  return shape;
}
// un cilindro corto (perno, pasador, tapón, brida) o un tramo recto de tubo: prisma de sección circular
function disc(name, F, s0, s1, r, style = {}, { extra = "", owner, cls = "", n = 0, cut = null, cap = "auto", ground } = {}) {
  const m = n || Math.max(16, Math.min(64, Math.round((r * G.scaleOf(P)) / 1.2)));
  const poly = Array.from({ length: m }, (_, i) => { const t = (2 * Math.PI * i) / m; return [r * Math.cos(t), r * Math.sin(t)]; });
  const shape = record(A.disc(F, Math.min(s0, s1), Math.max(s0, s1), r, { name, owner, ...(cut ? { cut } : {}), ...(ground ? { ground } : {}) }));
  put(name, G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), wrap(X.prismSvg(C, poly, Math.min(s0, s1), Math.max(s0, s1), { F, tone: "mid", cap, ...style }), cls) + extra, [shape]);
  return shape;
}
// un racor, un codo o una te: una esfera con el paso de cada tubo que la cruza o termina en ella
function ball(name, c, Rb, style = {}, { owner, cls = "", bores = [] } = {}) {
  const cut = bores.map((b) => A.tube([G.add3(c, G.mul3(b.dir, -(Rb + 0.6))), G.add3(c, G.mul3(b.dir, Rb + 0.6))], b.r + 0.03, { owner: b.owner }));
  const shape = record(A.ball(c, Rb, { name, owner, ...(cut.length ? { cut } : {}) }));
  put(name, c, wrap(S(G.sphereOf(c, Rb, P), { tone: "mid", ...style }), cls), [shape]);
  return shape;
}
const entry = (Rb, r) => Math.sqrt(Math.max(0, Rb * Rb - r * r)) - 0.02;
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
// una cara plana: polígono 3D con su normal; tono por la luz
function flatFace(pts, n, cls = "", holes = []) {
  const b = BAND(G.dot3(G.unit3(n), L3)), d = pth1(pts.map(pr)) + holes.map((h) => pth1(h.map(pr))).join("");
  const rule = holes.length ? ` fill-rule="evenodd"` : "";
  return `<g class="iso-solid${cls ? " " + cls : ""}">` + (b >= 4 ? `<path class="iso-top"${rule} d="${d}"/>` : `<path class="iso-shade" data-shade="${b}"${rule} d="${d}"/>`) + "</g>";
}
// una cara del corte: plana, en el tono más hondo de su material, con su borde
const cutFace = (pts, cls) => `<g class="iso-solid ${cls}"><path class="iso-shade" data-shade="0" d="${pth1(pts.map(pr))}"/></g>` + Ln(path3(pts, true), { tone: "mid" });
const FZ = (x = 0, y = 0, z = 0) => ({ o: [x, y, z], a: ZD3, u: XD, v: YD });
const FXL = (y, z) => ({ o: [0, y, z], a: XD, u: YD, v: ZD3 });     // a lo largo de x, por (y, z)
const FYL = (x, z) => ({ o: [x, 0, z], a: YD, u: XD, v: ZD3 });     // a lo largo de y, por (x, z)
const FB = FXL(0, ZA);                                             // el eje de la caldera
const cylP = (r, z0, z1, cx = 0, cy = 0) => (f, u) => [cx + r * Math.cos(f), cy + r * Math.sin(f), z0 + (z1 - z0) * u];
const cylN = (sg) => (f) => [sg * Math.cos(f), sg * Math.sin(f), 0];
// un cilindro a lo largo de x: f es el ángulo en el plano (y, z) desde +y hacia +z
const cxP = (r, x0, x1, yc = 0, zc = ZA) => (f, u) => [x0 + (x1 - x0) * u, yc + r * Math.cos(f), zc + r * Math.sin(f)];
const cxN = (sg) => (f) => [0, sg * Math.cos(f), sg * Math.sin(f)];
const arcPts = (r, z, f0, f1, n = 72, cx = 0, cy = 0) => Array.from({ length: n + 1 }, (_, i) => { const t = f0 + ((f1 - f0) * i) / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t), z]; });
const arcX = (r, x, f0, f1, n = 72, yc = 0, zc = ZA) => Array.from({ length: n + 1 }, (_, i) => { const t = f0 + ((f1 - f0) * i) / n; return [x, yc + r * Math.cos(t), zc + r * Math.sin(t)]; });
const fS = (AZ - 90) * D2R + TAU;                      // la silueta de la derecha de un cilindro vertical
const fSL = fS - PI;                                   // la de la izquierda
// un sector de anillo en el plano (u, v) de un marco: de a0 a a1, entre r0 y r1 (cóncavo si hace falta)
function sector(r0, r1, a0, a1, n = 24, cu = 0, cv = 0) {
  const out = [];
  for (let i = 0; i <= n; i++) { const t = a0 + ((a1 - a0) * i) / n; out.push([cu + r1 * Math.cos(t), cv + r1 * Math.sin(t)]); }
  for (let i = n; i >= 0; i--) { const t = a0 + ((a1 - a0) * i) / n; out.push([cu + r0 * Math.cos(t), cv + r0 * Math.sin(t)]); }
  return out.map(([u, v]) => [Math.abs(u) < 1e-9 ? 0 : u, Math.abs(v) < 1e-9 ? 0 : v]);
}
const circ = (r, n = 32, cu = 0, cv = 0) => Array.from({ length: n }, (_, i) => { const t = (TAU * i) / n; return [cu + r * Math.cos(t), cv + r * Math.sin(t)]; });
const DEFS = [];
let seed = 7;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };


/* ---------- lugares que se usan en varias partes ---------- */
const X1 = CC.win.x1;                             // el borde de la ventana: de aquí al frente, el anillo entero
const xRo = xR - 20, xFo = xF + 20;              // las caras de afuera de las placas de los extremos (20 mm)
const HZ = ZA + CC.hogar.dz, HR = CC.hogar.r, HT = CC.hogar.t;
const CZ = ZA + CC.camara.dz, CR = CC.camara.r, CT = CC.camara.t, CX0 = CC.camara.x0, CX1 = CC.camara.x1;
const FH = FXL(0, HZ), FCm = FXL(0, CZ);
const TB = GEO.tubos();
const RO = CC.tubo.ro;
const YTOP = -150;                                // la fila de los accesorios de arriba, un poco detrás del eje
const zTop = (y) => ZA + Math.sqrt(RC * RC - y * y);  // la chaqueta arriba, en esa y
// el asiento de una boquilla vertical sobre la chaqueta de la caldera, en (x, y): F con u = y, v = x
const FTop = (x, y, a = ZD3) => ({ o: [x, y, ZA], a, u: YD, v: XD });
const startTop = (y, a) => (t) => Math.sqrt(Math.max(0, RC * RC - (y + a * Math.cos(t)) ** 2));
const SHELL_TOP = A.prism(FB, sector(R, RC, PI / 2, TS, 16), xRo, X1);
const SHELL_FRONT = A.body(FB, [[X1, R], [xFo, R], [xFo, RC], [X1, RC]]);
const SHELL_IN = A.prism(FB, sector(R, RC, TS, 1.5 * PI, 40), xRo, X1);

/* ====================================================================
   1 · la losa, la base de la caldera (dos perfiles en C) y las dos sillas
   ==================================================================== */
const ZL = CC.losa.h, ZK = ZL + CC.skid.h;
box("stand.losa", [CC.losa.x0, CC.losa.y0, 0], [CC.losa.x1, CC.losa.y1, ZL], { tone: "mid" }, { r: 8, steps: 2, bevel: 0.6, cls: "cc-conc", ground: true });
[-1, 1].forEach((sg, i) => {
  const y0 = sg * CC.skid.y, b = CC.skid.b, tf = 11, tw = 8;
  const Cs = [[y0, ZL], [y0 + sg * b, ZL], [y0 + sg * b, ZL + tf], [y0 + sg * tw, ZL + tf], [y0 + sg * tw, ZK - tf], [y0 + sg * b, ZK - tf], [y0 + sg * b, ZK], [y0, ZK]];
  fp(`skid.c${i}`, { o: [0, 0, 0], a: XD, u: YD, v: ZD3 }, sg > 0 ? Cs : Cs.slice().reverse(), CC.skid.x0, CC.skid.x1, { tone: "mid" }, { owner: "skid", cls: "cc-paint" });
});
ANCH.BASE = [CC.skid.x1 - 300, CC.skid.y + CC.skid.b, ZK - 40];
CC.sillas.forEach((xs, i) => {
  const yh = 640, th = Math.acos(yh / RC), arc = [];
  for (let q = 0; q <= 24; q++) { const t = -th - ((PI - 2 * th) * q) / 24; arc.push([RC * Math.cos(t), RC * Math.sin(t)]); }
  const sec = [[-yh - 40, ZK - ZA], [yh + 40, ZK - ZA], [yh + 40, ZK + 16 - ZA], [yh, ZK + 16 - ZA], ...arc, [-yh, ZK + 16 - ZA], [-yh - 40, ZK + 16 - ZA]];
  const bolts = Dots([-1, 1].flatMap((sg) => [-50, 50].map((dx) => at([xs + dx, sg * (yh + 10), ZK + 16.3]))), { size: 0.45 });
  fp(`silla${i}`, FB, sec, xs - 80, xs + 80, { tone: "mid" }, { owner: "skid", cls: "cc-paint", extra: bolts });
  if (i === 1) ANCH.SILLA = [xs + 80, 500, ZK + 120];
});

/* ====================================================================
   2 · la carcasa de H-301: la mitad de atrás por dentro (con su borde de abajo cortado), la franja de arriba por fuera
   (con su borde cortado), el anillo de adelante entero y la placa de atrás por dentro
   ==================================================================== */
const BANDX = [-1000, -200, 600];                 // las juntas de la chaqueta
{
  // la carcasa por dentro: de la silueta de arriba (detrás del eje) al fondo; las costuras de las virolas
  const svg = toned((o) => surface(cxP(R, xR, X1), cxN(-1), TS, 1.5 * PI, 110, o), "cc-ss");
  const seams = Ln([-400, 800].map((x) => path3(arcX(R - 0.5, x, TS + 0.02, 1.5 * PI - 0.01, 40))).join("") +
    path3([[xR, R * Math.cos(1.25 * PI), ZA + R * Math.sin(1.25 * PI)], [X1, R * Math.cos(1.25 * PI), ZA + R * Math.sin(1.25 * PI)]]), { tone: "faint" });
  // el borde de abajo, cortado en el plano y = 0: la lámina, la lana y la chaqueta
  const cut = cutFace([[xRo, 0, ZA - RS], [X1, 0, ZA - RS], [X1, 0, ZA - R], [xRo, 0, ZA - R]], "cc-cut") +
    cutFace([[xRo, 0, ZA - RC], [X1, 0, ZA - RC], [X1, 0, ZA - RS], [xRo, 0, ZA - RS]], "cc-lana-cut");
  put("shell.in", [(xR + X1) / 2, -R * 0.75, ZA - 200], svg + seams + cut, [record({ ...SHELL_IN, name: "shell.in", owner: "shell" })]);
  ANCH.CARCASA_IN = [-700, R * Math.cos(1.15 * PI), ZA + R * Math.sin(1.15 * PI)];
}
{
  // la franja de arriba, de la línea del eje (cortada) a la silueta: la chaqueta por fuera, sus juntas y el borde cortado
  const svg = toned((o) => surface(cxP(RC, xRo, X1), cxN(1), PI / 2, TS, 30, o), "cc-clad");
  const joints = Ln(BANDX.map((x) => path3(arcX(RC + 0.5, x, PI / 2 + 0.01, TS - 0.01, 12))).join(""), { tone: "lo" });
  const sil = Ln(path3([[xRo, RC * Math.cos(TS), ZA + RC * Math.sin(TS)], [X1, RC * Math.cos(TS), ZA + RC * Math.sin(TS)]]) + path3(arcX(RC, xRo, PI / 2, TS, 12)), { tone: "mid" });
  const cut = cutFace([[xRo, 0, ZA + R], [X1, 0, ZA + R], [X1, 0, ZA + RS], [xRo, 0, ZA + RS]], "cc-cut") +
    cutFace([[xRo, 0, ZA + RS], [X1, 0, ZA + RS], [X1, 0, ZA + RC], [xRo, 0, ZA + RC]], "cc-lana-cut");
  put("shell.top", [(xR + X1) / 2, -RC * 0.25, ZA + RC], svg + joints + sil + cut, [record({ ...SHELL_TOP, name: "shell.top", owner: "shell" })]);
  ANCH.CHAQUETA = [-250, RC * Math.cos(1.62), ZA + RC * Math.sin(1.62)];
}
{
  // el anillo de adelante, entero: la chaqueta que se ve, sus siluetas y sus juntas
  const svg = toned((o) => surface(cxP(RC, X1, xFo), cxN(1), TS0, TS, 90, o), "cc-clad");
  const edges = Ln(path3([[X1, RC * Math.cos(TS), ZA + RC * Math.sin(TS)], [xFo, RC * Math.cos(TS), ZA + RC * Math.sin(TS)]]) +
    path3([[X1, RC * Math.cos(TS0), ZA + RC * Math.sin(TS0)], [xFo, RC * Math.cos(TS0), ZA + RC * Math.sin(TS0)]]) +
    path3(arcX(RC, X1, -PI / 2, TS, 60)), { tone: "mid" });
  const band = Ln(path3(arcX(RC + 0.6, X1 + 12, TS0 + 0.02, TS - 0.02, 50)), { tone: "lo" });
  // el remate de la chaqueta en el frente: el anillo entre la cámara de humos y la chaqueta
  const rim = flatFace([...arcX(RC, xFo, 0, TAU, 96).slice(0, -1)], XD, "cc-clad", [arcX(RC - 30, xFo, 0, TAU, 96).slice(0, -1).reverse()]) + Ln(path3(arcX(RC, xFo, 0, TAU, 96)), { tone: "mid" });
  put("shell.front", [(X1 + xFo) / 2, RC * 0.6, ZA + 200], svg + edges + band + rim, [record({ ...SHELL_FRONT, name: "shell.front", owner: "shell" })]);
  ANCH.ANILLO = [X1 + 120, RC * Math.cos(0.15), ZA + RC * Math.sin(0.15) - 380];
}
// la placa de adelante (la de los tubos), escondida en el anillo: solo para el audit
record(A.disc(FB, xF, xFo, R, { name: "plate.front", owner: "shell" }));
{
  // la placa de atrás, por dentro: los agujeros de los tubos del tercer paso de la mitad que se quitó y el del
  // tubo de acceso a la cámara (la mitad de atrás)
  let holes = "";
  for (const [y, z] of TB.ter) if (y > 0) holes += `<path class="cc-boca" d="${pth1(arcX(RO - 3.2, xR + 0.4, 0, TAU, 20, y, ZA + z).slice(0, -1).map(pr))}"/>`;
  const rings = Ln(TB.ter.filter(([y]) => y > 0).map(([y, z]) => path3(arcX(RO, xR + 0.4, 0, TAU, 20, y, ZA + z))).join(""), { tone: "lo" });
  disc("plate.rear", FB, xRo, xR, R, { tone: "mid" }, { owner: "shell", cls: "cc-ss", n: 96, extra: holes + rings });
  ANCH.PLACA = [xR, 520, ZA + 120];
}

/* ====================================================================
   3 · adentro: el hogar y la cámara de inversión, cortados por el plano y = 0; los tubos del segundo y del tercer
   paso de la mitad de atrás; los tirantes del espacio del vapor
   ==================================================================== */
{
  // el hogar: la mitad de atrás de un tubo de 600 mm, de la cámara a la placa de adelante; sus bordes cortados
  const cuts = cutFace([[CX1, 0, HZ + HR - HT], [X1, 0, HZ + HR - HT], [X1, 0, HZ + HR], [CX1, 0, HZ + HR]], "cc-cut") +
    cutFace([[CX1, 0, HZ - HR], [X1, 0, HZ - HR], [X1, 0, HZ - HR + HT], [CX1, 0, HZ - HR + HT]], "cc-cut");
  fp("hogar", FH, sector(HR - HT, HR, PI / 2, 1.5 * PI, 40), CX1, X1, { tone: "mid" }, { owner: "hogar", cls: "cc-ss", cap: "none", extra: cuts });
  record(A.body(FH, [[X1, HR - HT], [xF, HR - HT], [xF, HR], [X1, HR]], { name: "hogar.f", owner: "hogar" }));
  ANCH.HOGAR = [200, -(HR - HT) * 0.7, HZ - (HR - HT) * 0.7];
}
{
  // la cámara de inversión: la pared (media), la placa de atrás y la de adelante, con el agujero del hogar
  const rI = CR - CT, hv = HZ - CZ;
  // la pared en dos piezas: lo de arriba (de la línea del corte a la silueta), que va delante de las placas, y el resto
  fp("cam.pared.top", FCm, sector(rI, CR, PI / 2, TS, 12), CX0, CX1, { tone: "mid" }, {
    owner: "cam", cls: "cc-ss", cap: "auto",
    extra: cutFace([[CX0, 0, CZ + rI], [CX1, 0, CZ + rI], [CX1, 0, CZ + CR], [CX0, 0, CZ + CR]], "cc-cut"),
  });
  fp("cam.pared", FCm, sector(rI, CR, TS, 1.5 * PI, 40), CX0, CX1, { tone: "mid" }, {
    owner: "cam", cls: "cc-ss", cap: "auto",
    extra: cutFace([[CX0, 0, CZ - CR], [CX1, 0, CZ - CR], [CX1, 0, CZ - rI], [CX0, 0, CZ - rI]], "cc-cut"),
  });
  const half = (r, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = PI / 2 + (PI * i) / n; return [r * Math.cos(t), r * Math.sin(t)]; });
  // el tubo de acceso (la mitad que queda), en el centro de la placa de atrás
  const acc = 150, bore = `<path class="cc-boca" d="${pth1([...arcX(acc, CX0 + CT + 0.5, PI / 2, 1.5 * PI, 24, 0, CZ)].map(pr))}"/>` + Ln(path3(arcX(acc, CX0 + CT + 0.5, PI / 2, 1.5 * PI, 24, 0, CZ)), { tone: "mid" });
  fp("cam.atras", FCm, half(rI).map(([u, v]) => [Math.abs(u) < 1e-9 ? 0 : u, v]), CX0, CX0 + CT, { tone: "mid" }, {
    owner: "cam", cls: "cc-ss", extra: bore + cutFace([[CX0, 0, CZ - rI], [CX0 + CT, 0, CZ - rI], [CX0 + CT, 0, CZ + rI], [CX0, 0, CZ + rI]], "cc-cut"),
  });
  const hole = Array.from({ length: 33 }, (_, i) => { const t = 1.5 * PI - (PI * i) / 32; return [HR * Math.cos(t), hv + HR * Math.sin(t)]; });
  const front = [...half(rI), ...hole].map(([u, v]) => [Math.abs(u) < 1e-9 ? 0 : u, v]);
  fp("cam.frente", FCm, front, CX1 - CT, CX1, { tone: "mid" }, {
    owner: "cam", cls: "cc-ss",
    extra: cutFace([[CX1 - CT, 0, CZ - rI], [CX1, 0, CZ - rI], [CX1, 0, HZ - HR], [CX1 - CT, 0, HZ - HR]], "cc-cut") + cutFace([[CX1 - CT, 0, HZ + HR], [CX1, 0, HZ + HR], [CX1, 0, CZ + rI], [CX1 - CT, 0, CZ + rI]], "cc-cut"),
  });
  ANCH.CAMARA = [(CX0 + CX1) / 2, -rI * 0.55, CZ - rI * 0.8];
}
// los tubos: los del segundo paso, de la cámara a la placa de adelante; los del tercero, de placa a placa. Se dibuja
// lo que queda en la ventana; el resto, dentro del anillo de adelante, solo se registra
function tubeIn(name, F, s0, r, cls, n) {
  disc(name, F, s0, X1, r, { tone: "mid" }, { owner: name, cls, n, cap: "auto" });
  record(A.disc(F, X1, xF, r, { name: name + ".f", owner: name }));
}
TB.seg.filter(([y]) => y < -RO - 5).forEach(([y, z], i) => tubeIn(`t2.${i}`, FXL(y, ZA + z), CX1, RO, "cc-tubo", 16));
TB.ter.filter(([y]) => y < -RO - 5).forEach(([y, z], i) => tubeIn(`t3.${i}`, FXL(y, ZA + z), xR, RO, "cc-tubo", 16));
{
  const a2 = TB.seg.filter(([y]) => y < -RO - 5).sort((p, q) => q[1] - p[1] || q[0] - p[0])[0];
  ANCH.PASO2 = [400, a2[0] + RO * 0.3, ZA + a2[1] + RO];
  const a3 = TB.ter.filter(([y]) => y < -RO - 5).sort((p, q) => q[1] - p[1] || q[0] - p[0])[0];
  ANCH.PASO3 = [-300, a3[0], ZA + a3[1] + RO];
}
// los tirantes del espacio del vapor, de placa a placa
const STAYS = [[-300, 650], [-560, 570]];
STAYS.forEach(([y, z], i) => tubeIn(`stay${i}`, FXL(y, ZA + z), xR, 16, "cc-ss", 12));
ANCH.TIRANTE = [-900, STAYS[0][0], ZA + STAYS[0][1] + 16];


{
  // el hogar por dentro: el tubo de la llama del quemador (cortado) y la llama, en el plano y = −60
  const bt = 112;
  const x0 = 1410, x1f = -480, yl = -70, outline = (sc, um) => {
    const top = [], bot = [];
    for (let i = 0; i <= 40; i++) {
      const u = (i / 40) * um, h = sc * (bt - 8 + 95 * Math.sin(Math.min(1, u / 0.42) * PI / 2)) * (1 - u ** 2.6), x = x0 - (x0 - x1f) * u;
      top.push([x, yl, HZ + h]); bot.push([x, yl, HZ - h * 0.92]);
    }
    return [...top, ...bot.reverse()];
  };
  const svg = `<path class="cc-llama" d="${pth1(outline(1, 1).map(pr))}"/><path class="cc-llama-n" d="${pth1(outline(0.55, 0.78).map(pr))}"/>`;
  put("llama", [800, yl, HZ], svg, [A.box([x1f, yl - 4, HZ - 210], [x0, yl, HZ + 210])]);
  ANCH.LLAMA = [700, yl, HZ + 120];
}

/* ====================================================================
   4 · el agua, cortada en el plano y = 0 (translúcida), con su nivel; el espacio del vapor queda encima
   ==================================================================== */
{
  const hole = [[CX0, CZ - CR], [CX1, CZ - CR], [CX1, HZ - HR], [X1, HZ - HR], [X1, HZ + HR], [CX1, HZ + HR], [CX1, CZ + CR], [CX0, CZ + CR]];
  const face = [[xR, ZA - R], [X1, ZA - R], [X1, NWL], [xR, NWL]];
  const yw = -Math.sqrt(R * R - CC.NWL ** 2);
  const sup = [[xR, yw, NWL], [X1, yw, NWL], [X1, 0, NWL], [xR, 0, NWL]];
  const P2 = (q) => pr([q[0], 0, q[1]]);
  const svg = `<g class="cc-agua"><path class="cc-agua-cara" fill-rule="evenodd" d="${pth1(face.map(P2)) + pth1(hole.map(P2))}"/><path class="cc-agua-sup" d="${pth1(sup.map(pr))}"/>` +
    Ln(path3([[xR, 0, NWL], [X1, 0, NWL], [X1, yw, NWL], [xR, yw, NWL]], true), { tone: "lo" }) + "</g>";
  // para el orden: la cara, una lámina de 1 mm en el plano del corte (con el hueco), y la superficie
  const facePoly = [[xR, ZA - R], [X1, ZA - R], [X1, HZ - HR], [CX1, HZ - HR], [CX1, CZ - CR], [CX0, CZ - CR], [CX0, CZ + CR], [CX1, CZ + CR], [CX1, HZ + HR], [X1, HZ + HR], [X1, NWL], [xR, NWL]];
  const Fw = { o: [0, 0, 0], a: [0, -1, 0], u: XD, v: ZD3 };
  put("agua", [0, -300, ZA], svg, [A.prism(Fw, facePoly, 0, 1), A.box([xR, yw + 30, NWL - 1], [X1, -1, NWL])]);
  ANCH.AGUA = [-1350, 0, ZA - 520];
  ANCH.NIVEL = [-500, 0, NWL];
  ANCH.VAPOR_ESP = [-1000, -200, ZA + 760];
}

/* ====================================================================
   5 · el frente: la cámara de humos de adelante, la puerta con sus bisagras y sus cierres, y el quemador de gas con su
   tren de válvulas
   ==================================================================== */
const XD0 = CC.front.x1, XD1 = XD0 + CC.front.door, RDo = RC - 40;
disc("front.box", FB, xFo, XD0, RC - 30, { tone: "mid" }, { owner: "front", cls: "cc-paint", n: 96 });
{
  // la puerta: el disco con su borde, los cierres alrededor, las bisagras del lado de +y y el ojo de izar arriba
  const Fd = FB;
  const lugs = Array.from({ length: 10 }, (_, q) => (q * 36 + 18) * D2R).filter((t) => Math.cos(t) * V3[1] + Math.sin(t) * V3[2] > -0.2);
  const ring = Ln(path3(arcX(RDo - 70, XD1 + 0.4, 0, TAU, 96)), { tone: "faint" });
  const dots = Dots(Array.from({ length: 20 }, (_, q) => (q * 18) * D2R).map((t) => at([XD1 + 0.4, (RDo - 35) * Math.cos(t), ZA + (RDo - 35) * Math.sin(t)])), { size: 0.5 });
  disc("door", Fd, XD0, XD1, RDo, { tone: "mid" }, { owner: "front", cls: "cc-paint", n: 96, extra: ring + dots });
  lugs.forEach((t, q) => {
    const c = [XD0 - 40, (RC - 30) * Math.cos(t), ZA + (RC - 30) * Math.sin(t)];
    const Fl = { o: [0, c[1], c[2]], a: XD, u: [0, Math.cos(t), Math.sin(t)], v: [0, -Math.sin(t), Math.cos(t)] };
    fp(`door.lug${q}`, Fl, rect(-2, 34, -18, 18), XD0 - 60, XD1 - 30, { tone: "mid" }, { owner: "front", cls: "cc-cast" });
  });
  [ZA - 420, ZA + 420].forEach((z, q) => {
    const ys = Math.sqrt(RDo * RDo - (Math.abs(z - ZA) - 40) ** 2), y = ys + 40;
    disc(`door.hinge${q}`, FZ(XD0 + 30, y, 0), z - 50, z + 50, 22, { tone: "mid" }, { owner: "front", cls: "cc-cast", n: 16 });
    fp(`door.leaf${q}`, { o: [0, 0, 0], a: ZD3, u: XD, v: YD }, rect(XD0 + 14, XD1 - 10, ys + 0.5, ys + 24), z - 40, z + 40, { tone: "mid" }, { owner: "front", cls: "cc-cast" });
  });
  ANCH.PUERTA = [XD1, RDo * Math.cos(1.1), ZA + RDo * Math.sin(1.1)];
  ANCH.CAMARA_ADELANTE = [(xFo + XD0) / 2, (RC - 30) * Math.cos(2.2), ZA + (RC - 30) * Math.sin(2.2)];
}
const BQ = CC.quem, BX0 = XD1, BX1 = BX0 + BQ.L, BW = BQ.w / 2;
{
  // el quemador: la brida, la caja con el ventilador adentro, la caja del aire con su compuerta, el motor encima, la
  // caja de control al costado y la mariposa del gas con su servomotor
  const own = "burner";
  disc("burner.flange", FH, BX0, BX0 + 20, 190, { tone: "mid" }, { owner: own, cls: "cc-cast", extra: Dots(G.dotsOf(FH, BX0 + 20, 165, 8, P, { all: true, phase: PI / 8 }), { size: 0.45 }) });
  const zb0 = HZ - 270, zb1 = HZ + 230;
  box("burner.body", [BX0 + 20, -BW, zb0], [BX1, BW, zb1], { tone: "mid" }, { owner: own, cls: "cc-burn", r: 40, steps: 3, bevel: 0.6 });
  // la caja del aire, atrás, con las ranuras de la entrada en su cara de +x
  const xa1 = BX1 + 120;
  let slots = "";
  for (let q = 0; q < 6; q++) { const z = zb0 + 80 + q * 46; slots += pth1([[xa1 + 0.5, -150, z], [xa1 + 0.5, 150, z], [xa1 + 0.5, 150, z + 22], [xa1 + 0.5, -150, z + 22]].map(pr)); }
  box("burner.air", [BX1, -200, zb0 + 40], [xa1, 200, zb1 - 60], { tone: "mid" }, { owner: own, cls: "cc-burn", r: 20, extra: `<path class="cc-boca" d="${slots}"/>` + Ln(slots, { tone: "mid" }) });
  box("burner.servo", [BX1 + 20, 200, zb1 - 200], [BX1 + 100, 250, zb1 - 100], { tone: "mid" }, { owner: own, cls: "cc-cast", r: 6 });
  // el motor del ventilador, de eje a lo largo de x, sobre la caja
  const zm = zb1 + BQ.motorR + 16, Fm = FXL(0, zm);
  let fins = "";
  for (let q = 0; q < 26; q++) { const a = (q / 26) * TAU, n3 = [0, Math.cos(a), Math.sin(a)]; if (G.dot3(n3, V3) > 0.15) fins += path3([[BX0 + 130, (BQ.motorR + 0.4) * Math.cos(a), zm + (BQ.motorR + 0.4) * Math.sin(a)], [BX0 + 420, (BQ.motorR + 0.4) * Math.cos(a), zm + (BQ.motorR + 0.4) * Math.sin(a)]]); }
  disc("burner.motor.flange", Fm, BX0 + 110, BX0 + 130, BQ.motorR + 14, { tone: "mid" }, { owner: own, cls: "cc-motor" });
  disc("burner.motor", Fm, BX0 + 130, BX0 + 420, BQ.motorR, { tone: "mid" }, { owner: own, cls: "cc-motor", extra: Ln(fins, { tone: "faint" }) });
  disc("burner.motor.cowl", Fm, BX0 + 420, BX0 + 470, BQ.motorR - 8, { tone: "mid" }, { owner: own, cls: "cc-motor", extra: Dots(G.dotsOf(Fm, BX0 + 470, 50, 8, P, { all: true }), { size: 0.45 }) });
  box("burner.motor.foot", [BX0 + 170, -60, zb1], [BX0 + 380, 60, zm - BQ.motorR + 4], { tone: "mid" }, { owner: own, cls: "cc-motor", r: 3 });
  fp("burner.motor.tbox", FXL(0, 0), rect(BQ.motorR - 1, BQ.motorR + 46, zm - 40, zm + 40), BX0 + 220, BX0 + 320, { tone: "mid" }, { owner: own, cls: "cc-motor" });
  // la caja de control, con su visor y el botón de rearme, en el costado de +y
  const xc0 = BX0 + 60, xc1 = BX0 + 260, zc0 = HZ - 210, zc1 = HZ + 20;
  const win = [[xc0 + 30, BW + 50.5, zc1 - 30], [xc0 + 120, BW + 50.5, zc1 - 30], [xc0 + 120, BW + 50.5, zc1 - 80], [xc0 + 30, BW + 50.5, zc1 - 80]];
  box("burner.ctrl", [xc0, BW, zc0], [xc1, BW + 50, zc1], { tone: "mid" }, { owner: own, cls: "cc-cast", r: 6, extra: `<path class="cc-boca" d="${pth1(win.map(pr))}"/>` + Ln(path3(win, true), { tone: "mid" }) });
  disc("burner.reset", FYL(xc0 + 160, zc1 - 55), BW + 50, BW + 62, 12, { tone: "mid" }, { owner: own, cls: "cc-rub", n: 12 });
  ANCH.QUEMADOR = [BX1 - 80, BW, HZ + 120];
  ANCH.MOTOR_Q = [BX0 + 300, BQ.motorR * HV[1], zm + BQ.motorR * 0.6];
}

/* ====================================================================
   6 · atrás: la caja de humos, con su puerta de limpieza, y la chimenea aislada (cortada arriba)
   ==================================================================== */
const RB = CC.rear, XB0 = RB.x0, ZB0 = ZA + RB.z0, ZB1 = ZA + RB.z1, XCH = (XB0 + xRo) / 2, RCH = CC.chim.r + CC.chim.ins;
{
  const door = [[XB0 + 70, RB.y + 0.5, ZB0 + 120], [xRo - 70, RB.y + 0.5, ZB0 + 120], [xRo - 70, RB.y + 0.5, ZB1 - 160], [XB0 + 70, RB.y + 0.5, ZB1 - 160]];
  const bolts = Dots([0.12, 0.5, 0.88].flatMap((f) => [[XB0 + 70 + (xRo - XB0 - 140) * f, ZB0 + 140], [XB0 + 70 + (xRo - XB0 - 140) * f, ZB1 - 180]]).map(([x, z]) => at([x, RB.y + 0.8, z])), { size: 0.45 });
  box("rear.box", [XB0, -RB.y, ZB0], [xRo, RB.y, ZB1], { tone: "mid" }, { owner: "rear", cls: "cc-paint", r: 50, steps: 3, bevel: 0.6, extra: Ln(path3(door, true), { tone: "lo" }) + bolts });
  const Fh = FYL(0, 0);
  fp("rear.handle", { o: [0, RB.y, 0], a: XD, u: YD, v: ZD3 }, rect(0, 40, (ZB0 + ZB1) / 2 - 12, (ZB0 + ZB1) / 2 + 12), XCH - 90, XCH + 90, { tone: "mid" }, { owner: "rear", cls: "cc-cast" });
  ANCH.CAJA_HUMOS = [XB0 + 60, RB.y, ZB1 - 100];
}
{
  // la chimenea: la brida sobre la caja, el cuerpo aislado con sus bandas y el corte de arriba (el ducto por dentro)
  const Fc = FZ(XCH, 0, 0), z0 = ZB1, z1 = CC.chim.z1, rI = CC.chim.r;
  disc("chim.fl", Fc, z0, z0 + 20, RCH + 30, { tone: "mid" }, { owner: "chim", cls: "cc-cast", extra: Dots(G.dotsOf(Fc, z0 + 20, RCH + 16, 12, P, { all: true }), { size: 0.45 }) });
  const bands = Ln([z0 + 600, z0 + 1300, z0 + 2000].filter((z) => z < z1 - 100).map((z) => path3(arcPts(RCH + 0.6, z, fS - TAU, fSL, 40, XCH, 0))).join(""), { tone: "lo" });
  const top = cutFace([...arcPts(RCH, z1, 0, TAU, 72, XCH, 0).slice(0, -1), ...arcPts(rI, z1, TAU, 0, 72, XCH, 0).slice(0, -1)], "cc-lana-cut").replace('d="', 'fill-rule="evenodd" d="');
  const hole = `<path class="cc-boca" d="${pth1(arcPts(rI, z1, 0, TAU, 72, XCH, 0).slice(0, -1).map(pr))}"/>`;
  const rings = Ln(path3(arcPts(rI + 4, z1 + 0.3, 0, TAU, 72, XCH, 0)) + path3(arcPts(RCH - 2, z1 + 0.3, 0, TAU, 72, XCH, 0)), { tone: "lo" });
  disc("chim", Fc, z0 + 20, z1, RCH, { tone: "mid" }, { owner: "chim", cls: "cc-clad", cap: "none", extra: bands + top + hole + rings });
  ANCH.CHIMENEA = [XCH + RCH * HV[0], RCH * HV[1], 3700];
}


/* ====================================================================
   7 · las piezas que se repiten: un tramo de tubería con codos de bola, las válvulas, el colador, la trampa, la
   mirilla, el manómetro, la válvula de seguridad
   ==================================================================== */
const unit = G.unit3, add = G.add3, sub = G.sub3, mul = G.mul3, len = G.len3, cross = G.cross3, dot = G.dot3;
// un marco a lo largo de a con u ⊥ a (hacia «up» si se puede) y v = a × u
function frameUp(o, a, up = ZD3) {
  a = unit(a);
  let u = sub(up, mul(a, dot(up, a)));
  if (len(u) < 1e-6) u = sub(XD, mul(a, dot(XD, a)));
  u = unit(u);
  return { o, a, u, v: unit(cross(a, u)) };
}
/* los componentes en línea, uno tras otro a lo largo de F desde s: cada uno toca al anterior. up es hacia dónde van
   el vástago, la palanca o la tapa. Devuelve la s del final y los lugares de cada componente (para los rótulos). */
function inline(base, F, s, specs, owner, up = ZD3) {
  const out = { at: {} };
  const Fu = frameUp(F.o, F.a, up), st = Fu.u;
  const pt = (ss, r = 0) => add(add(F.o, mul(F.a, ss)), mul(st, r));
  specs.forEach((c, i) => {
    const nm = `${base}.${c.n || c.k + i}`, d = c.d, cls = c.cls || "cc-cast";
    if (c.k === "pipe") { disc(nm, F, s, s + c.L, d.ro, { tone: "mid" }, { owner, cls: c.cls || "cc-pipe", cap: c.cap || "auto" }); s += c.L; }
    else if (c.k === "flange") {
      const dots = c.bolts === false ? "" : Dots(G.dotsOf(F, c.face === "lo" ? s : s + d.ft, d.bc, d.nb, P, { all: true, phase: PI / d.nb }), { size: 0.42 });
      disc(nm, F, s, s + d.ft, d.fl, { tone: "mid" }, { owner, cls, extra: dots }); s += d.ft;
    } else if (c.k === "cap") { disc(nm, F, s, s + c.L, c.r, { tone: "mid" }, { owner, cls }); s += c.L; }
    else if (c.k === "ball" || c.k === "quick") {
      const L = c.L, r0 = d.ro * 1.35, r1 = d.ro * 1.85, vm = s + L / 2, half = L / 2;
      const prof = Array.from({ length: 11 }, (_, q) => { const ss = s + (L * q) / 10, r = r0 + (r1 - r0) * Math.cos(((ss - vm) / half) * (PI / 2)); return [ss, r, q > 0 && q < 10 ? 1 : 0]; });
      turned(nm + ".body", F, prof, { tone: "mid" }, { owner, cls });
      const nr = Math.max(5, d.ro * 0.55), c0 = pt(vm), Fs = { o: c0, a: st, u: F.a, v: unit(cross(st, F.a)) };
      const top = Math.max(r1 + d.ro * 0.6, d.fl + 6);
      disc(nm + ".neck", Fs, Math.sqrt(Math.max(0, r1 * r1 - nr * nr)) - 1, top, nr, { tone: "mid" }, { owner, cls, n: 12 });
      const lv = c.lever || d.ro * 7, la = c.open === false ? Fs.v : c.back ? mul(F.a, -1) : F.a, FL = { o: add(c0, mul(st, top)), a: la, u: st, v: unit(cross(la, st)) };
      const w = Math.max(4, d.ro * 0.4);
      fp(nm + ".lever", FL, [[0, -w], [Math.max(3, w * 0.5), -w], [Math.max(3, w * 0.5), w], [0, w]], -w * 1.5, lv, { tone: "mid" }, { owner, cls: c.k === "quick" ? "cc-mando" : "cc-lever" });
      out.at[c.n || c.k + i] = add(c0, mul(st, top + 4)); s += L;
    } else if (c.k === "globe") {
      const L = c.L, r0 = d.ro * 1.2, r1 = d.ro * 1.75, vm = s + L / 2, half = L / 2;
      const prof = Array.from({ length: 11 }, (_, q) => { const ss = s + (L * q) / 10, r = r0 + (r1 - r0) * Math.cos(((ss - vm) / half) * (PI / 2)); return [ss, r, q > 0 && q < 10 ? 1 : 0]; });
      turned(nm + ".body", F, prof, { tone: "mid" }, { owner, cls });
      const c0 = pt(vm), Fs = frameUp(c0, st, F.a), rb = d.ro * 0.95, hb = c.hb || d.ro * 2.2;
      disc(nm + ".bonnet", Fs, r1, r1 + hb * 0.45, rb, { tone: "mid" }, { owner, cls });
      disc(nm + ".bfl", Fs, r1 + hb * 0.45, r1 + hb * 0.55, rb * 1.3, { tone: "mid" }, { owner, cls });
      const yk = Math.max(3, d.ro * 0.18), yo = rb * 0.85;
      for (const sg of [-1, 1]) disc(`${nm}.yoke${sg > 0 ? 1 : 0}`, { ...Fs, o: add(c0, mul(Fs.v, sg * yo)) }, r1 + hb * 0.55, r1 + hb * 1.25, yk, { tone: "mid" }, { owner, cls, n: 10 });
      disc(nm + ".yt", Fs, r1 + hb * 1.25, r1 + hb * 1.35, yo + yk * 1.5, { tone: "mid" }, { owner, cls, n: 16 });
      const rw = c.wheel || d.ro * 2.6, sw = r1 + hb * 1.55;
      disc(nm + ".stem", Fs, r1 + hb * 1.35, sw + d.ro * 0.6, Math.max(2.5, d.ro * 0.16), { tone: "mid" }, { owner, cls: "cc-ss", n: 10 });
      ringAt(nm + ".wheel", Fs, sw, rw - Math.max(5, d.ro * 0.25), rw, Math.max(4, d.ro * 0.2), "cc-mando", owner);
      for (let q = 0; q < 3; q++) {
        const ang = (q * TAU) / 3 + 0.3, dir = add(mul(Fs.u, Math.cos(ang)), mul(Fs.v, Math.sin(ang)));
        fp(`${nm}.spoke${q}`, { o: add(c0, mul(st, sw + 1)), a: dir, u: st, v: unit(cross(dir, st)) }, rect(-1.5, 1.5, -2.5, 2.5), Math.max(2.5, d.ro * 0.16), rw - 4, { tone: "mid" }, { owner, cls: "cc-mando" });
      }
      out.at[c.n || c.k + i] = add(c0, mul(st, sw + 6)); s += L;
    } else if (c.k === "check") {
      const L = c.L, r0 = d.ro * 1.25, r1 = d.ro * 1.6;
      turned(nm + ".body", F, [[s, r0], [s + L * 0.2, r1, 1], [s + L * 0.8, r1, 1], [s + L, r0]], { tone: "mid" }, { owner, cls });
      const Fs = frameUp(pt(s + L / 2), st, F.a);
      disc(nm + ".cover", Fs, r1, r1 + d.ro * 0.45, d.ro * 1.15, { tone: "mid" }, { owner, cls, extra: Dots(G.dotsOf(Fs, r1 + d.ro * 0.45, d.ro * 0.85, 4, P, { all: true, phase: PI / 4 }), { size: 0.4 }) });
      out.at[c.n || c.k + i] = pt(s + L / 2, r1 + d.ro * 0.45); s += L;
    } else if (c.k === "strainer") {
      const L = c.L, r1 = d.ro * 1.5;
      turned(nm + ".body", F, [[s, d.ro * 1.2], [s + L * 0.25, r1, 1], [s + L * 0.75, r1, 1], [s + L, d.ro * 1.2]], { tone: "mid" }, { owner, cls });
      const ax = unit(add(mul(F.a, 0.7), mul(st, -0.71))), Fy = frameUp(pt(s + L * 0.45), ax, F.a);
      disc(nm + ".leg", Fy, r1, r1 + d.ro * 1.9, d.ro * 0.95, { tone: "mid" }, { owner, cls });
      disc(nm + ".cap", Fy, r1 + d.ro * 1.9, r1 + d.ro * 2.3, d.ro * 1.15, { tone: "mid" }, { owner, cls });
      out.at[c.n || c.k + i] = pt(s + L * 0.6, -r1 - d.ro); s += L;
    } else if (c.k === "trap") {
      // trampa termodinámica: el cuerpo con sus dos bocas y, arriba, la tapa hexagonal sobre el disco
      const L = c.L;
      turned(nm + ".body", F, [[s, d.ro * 1.3], [s + L * 0.2, d.ro * 1.9, 1], [s + L * 0.8, d.ro * 1.9, 1], [s + L, d.ro * 1.3]], { tone: "mid" }, { owner, cls: "cc-ss" });
      const Fs = frameUp(pt(s + L / 2), st, F.a);
      fp(nm + ".cap", Fs, HEX(d.ro * 2.3), d.ro * 1.9, d.ro * 3.4, { tone: "mid" }, { owner, cls: "cc-ss" });
      out.at[c.n || c.k + i] = pt(s + L / 2, d.ro * 3.4); s += L;
    } else if (c.k === "solenoid") {
      // válvula doble de corte del gas: un cuerpo de caja con dos bobinas encima
      const L = c.L, hw = d.fl * 0.75, Fb = frameUp(pt(s), F.a, st);
      fp(nm + ".body", { o: pt(s), a: F.a, u: st, v: unit(cross(F.a, st)) }, rect(-d.fl * 0.7, d.fl * 0.75, -hw, hw), 0, L, { tone: "mid" }, { owner, cls });
      [0.27, 0.73].forEach((f, q) => fp(`${nm}.coil${q}`, { o: pt(s + L * f), a: st, u: F.a, v: unit(cross(st, F.a)) }, rect(-L * 0.17, L * 0.17, -hw * 0.8, hw * 0.8), d.fl * 0.75, d.fl * 0.75 + d.fl * 1.4, { tone: "mid" }, { owner, cls: "cc-coil" }));
      out.at[c.n || c.k + i] = pt(s + L * 0.27, d.fl * 2.15); s += L;
    } else if (c.k === "regulator") {
      const L = c.L, r1 = d.ro * 1.6;
      turned(nm + ".body", F, [[s, d.ro * 1.25], [s + L * 0.2, r1, 1], [s + L * 0.8, r1, 1], [s + L, d.ro * 1.25]], { tone: "mid" }, { owner, cls });
      const Fs = frameUp(pt(s + L / 2), st, F.a), rd = c.dome || d.ro * 3.6;
      disc(nm + ".neck", Fs, r1, r1 + 30, d.ro * 0.8, { tone: "mid" }, { owner, cls });
      turned(nm + ".dome", Fs, [[r1 + 30, rd], [r1 + 44, rd, 1], [r1 + 62, rd * 0.92, 1], [r1 + 80, rd * 0.55, 1], [r1 + 86, d.ro * 0.6]], { tone: "mid" }, { owner, cls: "cc-coil" });
      out.at[c.n || c.k + i] = pt(s + L / 2, r1 + 86); s += L;
    } else if (c.k === "filter") {
      const L = c.L, r1 = d.ro * 1.5;
      turned(nm + ".body", F, [[s, d.ro * 1.25], [s + L * 0.2, r1, 1], [s + L * 0.8, r1, 1], [s + L, d.ro * 1.25]], { tone: "mid" }, { owner, cls });
      const Fs = frameUp(pt(s + L / 2), mul(st, -1), F.a);
      disc(nm + ".bowl", Fs, r1, r1 + d.ro * 3, d.ro * 1.7, { tone: "mid" }, { owner, cls });
      disc(nm + ".plug", Fs, r1 + d.ro * 3, r1 + d.ro * 3.4, d.ro * 0.6, { tone: "mid" }, { owner, cls, n: 12 });
      out.at[c.n || c.k + i] = pt(s + L / 2, -(r1 + d.ro * 2)); s += L;
    } else if (c.k === "butterfly") {
      const L = c.L;
      disc(nm + ".body", F, s, s + L, d.fl * 0.82, { tone: "mid" }, { owner, cls });
      const Fs = frameUp(pt(s + L / 2), st, F.a);
      disc(nm + ".neck", Fs, d.fl * 0.82, d.fl + 25, 12, { tone: "mid" }, { owner, cls, n: 12 });
      fp(nm + ".servo", { o: pt(s + L / 2), a: st, u: F.a, v: unit(cross(st, F.a)) }, rect(-45, 45, -40, 40), d.fl + 25, d.fl + 110, { tone: "mid" }, { owner, cls: "cc-coil" });
      out.at[c.n || c.k + i] = pt(s + L / 2, d.fl + 110); s += L;
    } else if (c.k === "sight") {
      const L = c.L, rr = d.ro * 1.7;
      const Fv = frameUp(pt(s + L / 2), HV, F.a);
      const win = Ln(path3(G.arcPoints(Fv, rr + 0.5, d.ro * 0.95, 0, TAU, 20)), { tone: "mid" }) + `<path class="cc-visor" d="${pth1(G.arcPoints(Fv, rr + 0.5, d.ro * 0.95, 0, TAU, 20).slice(0, -1).map(pr))}"/>`;
      turned(nm + ".body", F, [[s, d.ro * 1.25], [s + L * 0.18, rr, 1], [s + L * 0.82, rr, 1], [s + L, d.ro * 1.25]], { tone: "mid" }, { owner, cls, extra: win });
      out.at[c.n || c.k + i] = pt(s + L / 2, rr); s += L;
    }
  });
  out.s = s;
  return out;
}
// un aro (volante) de eje F.a en s, de r0 a r1 y espesor t
function ringAt(name, F, s, r0, r1, t, cls, owner) {
  const paths = G.solidOf([[s, r1], [s + t, r1]], F, P, { hole: [s + t, r0] });
  const shape = record(A.body(F, [[s, r0], [s, r1], [s + t, r1], [s + t, r0]], { name, owner }));
  let body = S(paths, { tone: "mid" });
  body = body.replace('<g class="iso-solid"', '<g class="iso-solid" fill-rule="evenodd"');
  put(name, add(F.o, mul(F.a, s + t / 2)), wrap(body, cls), [shape]);
}
/* un tramo de tubería: los puntos de una polilínea; codos de bola en las esquinas; los extremos llegan a una cara (sin
   bola). Todo con un dueño. */
function run(name, pts, d, { owner = name, cls = "cc-pipe", Rb = null, capEnds = ["auto", "auto"], open = false } = {}) {
  const rb = Rb || d.ro * 1.55;
  const balls = pts.slice(1, -1);
  balls.forEach((c, i) => {
    const a = unit(sub(pts[i], c)), b = unit(sub(pts[i + 2], c));
    ball(`${name}.el${i}`, c, rb, { tone: "mid" }, { owner, cls: "cc-cast", bores: [{ dir: a, r: d.ro }, { dir: b, r: d.ro }] });
  });
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i], p1 = pts[i + 1], dir = unit(sub(p1, p0)), L = len(sub(p1, p0));
    const s0 = i > 0 ? entry(rb, d.ro) : 0, s1 = i < pts.length - 2 ? L - entry(rb, d.ro) : L;
    const cap = i === 0 ? capEnds[0] : i === pts.length - 2 ? capEnds[1] : "none";
    const F = frameUp(p0, dir), bore = open && i === pts.length - 2 ? `<path class="cc-boca" d="${pth1(G.arcPoints(F, s1 + 0.4, d.ri, 0, TAU, 24).slice(0, -1).map(pr))}"/>` : "";
    disc(`${name}.p${i}`, F, s0, s1, d.ro, { tone: "mid" }, { owner, cls, cap, extra: bore });
  }
}
// un manómetro: el sifón (un tubo con su lazo) y la caja con la carátula hacia el lector
function gauge(name, base, axis, h, owner, rD = 50) {
  const Fs = frameUp(base, axis);
  disc(name + ".stem", Fs, 0, h, 7, { tone: "mid" }, { owner, cls: "cc-ss", n: 10 });
  const c = add(base, mul(unit(axis), h + 8 + rD));
  const Fd = G.frameAlong(c, HV);
  const ticks = Ln(Array.from({ length: 9 }, (_, q) => { const t = PI * 1.25 - (q * PI * 1.5) / 8; return path3([G.pointOf(Fd, 13.2, rD * 0.72, t), G.pointOf(Fd, 13.2, rD * 0.86, t)]); }).join(""), { tone: "lo", free: true });
  const needle = Ln(path3([G.pointOf(Fd, 13.4, 3, PI * 1.25 + PI), G.pointOf(Fd, 13.4, rD * 0.7, PI * 0.45)]), { tone: "hi", free: true });
  const face = `<path class="cc-dial" d="${pth1(G.arcPoints(Fd, 13, rD * 0.9, 0, TAU, 36).slice(0, -1).map(pr))}"/>`;
  disc(name + ".neck", Fs, h, h + 8 + rD * 0.15, 9, { tone: "mid" }, { owner, cls: "cc-cast", n: 12 });
  disc(name + ".case", Fd, -13, 13, rD, { tone: "mid" }, { owner, cls: "cc-cast", extra: face + ticks + needle + Dots([G.pointOf(Fd, 13.5, 0, 0)].map(at), { size: 0.6 }) });
  return add(c, mul(HV, 13));
}
// un termómetro de carátula en una boquilla horizontal: el vástago y la caja, de espaldas sobre él
function gaugeH(name, base, axis, h, owner, rD = 48) {
  const Fs = frameUp(base, axis), p = add(base, mul(unit(axis), h));
  disc(name + ".stem", Fs, 0, h, 7, { tone: "mid" }, { owner, cls: "cc-ss", n: 10 });
  const c = add(p, mul(HV, 13 / Math.max(0.3, dot(HV, unit(axis))))), Fd = G.frameAlong(c, HV);
  const ticks = Ln(Array.from({ length: 9 }, (_, q) => { const t = PI * 1.25 - (q * PI * 1.5) / 8; return path3([G.pointOf(Fd, 13.2, rD * 0.72, t), G.pointOf(Fd, 13.2, rD * 0.86, t)]); }).join(""), { tone: "lo", free: true });
  const needle = Ln(path3([G.pointOf(Fd, 13.4, 3, PI * 1.25 + PI), G.pointOf(Fd, 13.4, rD * 0.7, PI * 0.55)]), { tone: "hi", free: true });
  const face = `<path class="cc-dial" d="${pth1(G.arcPoints(Fd, 13, rD * 0.9, 0, TAU, 36).slice(0, -1).map(pr))}"/>`;
  disc(name + ".case", Fd, -13, 13, rD, { tone: "mid" }, { owner, cls: "cc-cast", extra: face + ticks + needle + Dots([G.pointOf(Fd, 13.5, 0, 0)].map(at), { size: 0.6 }) });
  return add(c, mul(HV, 13));
}
// la válvula de seguridad: brida, cuerpo, bonete con el resorte, la palanca de prueba y la salida hacia «salida»
function psv(name, base, d, owner, salida = [0, -1, 0]) {
  const F = FZ(base[0], base[1], 0), z0 = base[2];
  disc(name + ".fl", F, z0, z0 + d.ft, d.fl, { tone: "mid" }, { owner, cls: "cc-cast", extra: Dots(G.dotsOf(F, z0 + d.ft, d.bc, d.nb, P, { all: true, phase: PI / 4 }), { size: 0.42 }) });
  const zb = z0 + d.ft;
  turned(name + ".body", F, [[zb, d.ro * 1.5], [zb + 25, d.ro * 2.1, 1], [zb + 85, d.ro * 1.9, 1], [zb + 105, d.ro * 1.3]], { tone: "mid" }, { owner, cls: "cc-cast" });
  turned(name + ".bonnet", F, [[zb + 105, d.ro * 1.15], [zb + 270, d.ro * 0.8], [zb + 285, d.ro * 0.55]], { tone: "mid" }, { owner, cls: "cc-mando" });
  disc(name + ".cap", F, zb + 285, zb + 315, d.ro * 0.45, { tone: "mid" }, { owner, cls: "cc-cast" });
  const sal = unit(salida), Fo = frameUp([base[0], base[1], zb + 55], sal);
  disc(name + ".out", Fo, d.ro * 1.6, 105, d.ro * 1.05, { tone: "mid" }, { owner, cls: "cc-cast" });
  disc(name + ".outfl", Fo, 105, 105 + d.ft, d.fl * 1.05, { tone: "mid" }, { owner, cls: "cc-cast" });
  const lv = unit(cross(sal, ZD3)), FL = { o: [base[0], base[1], zb + 300], a: lv, u: ZD3, v: unit(cross(lv, ZD3)) };
  fp(name + ".lever", FL, rect(-4, 4, -5, 5), -20, 130, { tone: "mid" }, { owner, cls: "cc-lever" });
  return { out: add([base[0], base[1], zb + 55], mul(sal, 105 + d.ft)), top: [base[0], base[1], zb + 315] };
}

/* ====================================================================
   8 · encima de la carcasa: la válvula principal del vapor (angular), las dos de seguridad, la toma de la purga
   continua con su tubo de inmersión y el manómetro
   ==================================================================== */
const NV = DN[100], NS = DN[150], NSV = DN[50], NTD = DN[20];
const XTDS = -750;
const ZN = ZA + RC + 120;                         // la cara de las bridas de las boquillas de arriba
function topNozzle(name, x, y, d, owner = "shell") {
  const a = d.ro + 4;
  saddle(name, FTop(x, y), a, startTop(y, a), ZN - d.ft - ZA, { tone: "mid" }, { owner, cls: "cc-pipe", hosts: [SHELL_TOP] });
  disc(name + ".fl", FZ(x, y, 0), ZN - d.ft, ZN, d.fl, { tone: "mid" }, { owner, cls: "cc-cast" });
}
const CRW = { x: 100, y: YTOP }, CTF = 146;      // la válvula principal: angular, 146 mm del centro a cada cara
const ZCV = ZN + NV.ft + CTF;                     // el centro de su cuerpo (y de la salida horizontal hacia −y)
{
  topNozzle("crown.nz", CRW.x, CRW.y, NV);
  const own = "crown", Fz = FZ(CRW.x, CRW.y, 0), c0 = [CRW.x, CRW.y, ZCV];
  disc("crown.fin", Fz, ZN, ZN + NV.ft, NV.fl, { tone: "mid" }, { owner: own, cls: "cc-cast", extra: Dots(G.dotsOf(Fz, ZN + NV.ft, NV.bc, NV.nb, P, { all: true, phase: PI / 8 }), { size: 0.42 }) });
  disc("crown.neckin", Fz, ZN + NV.ft, ZCV - 60, NV.ro * 1.25, { tone: "mid" }, { owner: own, cls: "cc-cast" });
  ball("crown.body", c0, NV.ro * 1.85, { tone: "mid" }, { owner: own, cls: "cc-cast" });
  const Fo = FYL(CRW.x, ZCV); Fo.a = [0, -1, 0]; Fo.o = [CRW.x, CRW.y, ZCV]; Fo.u = XD; Fo.v = ZD3;
  disc("crown.neckout", Fo, 60, CTF - NV.ft, NV.ro * 1.25, { tone: "mid" }, { owner: own, cls: "cc-cast" });
  disc("crown.fout", Fo, CTF - NV.ft, CTF, NV.fl, { tone: "mid" }, { owner: own, cls: "cc-cast" });
  // el bonete, el yugo, el vástago que sube y el volante con su indicador
  disc("crown.bonnet", Fz, ZCV + NV.ro * 1.5, ZCV + 170, 62, { tone: "mid" }, { owner: own, cls: "cc-cast" });
  disc("crown.bfl", Fz, ZCV + 170, ZCV + 190, 80, { tone: "mid" }, { owner: own, cls: "cc-cast", extra: Dots(G.dotsOf(Fz, ZCV + 190, 68, 6, P, { all: true }), { size: 0.4 }) });
  for (const sg of [-1, 1]) disc(`crown.yoke${sg > 0 ? 1 : 0}`, FZ(CRW.x + sg * 58, CRW.y, 0), ZCV + 190, ZCV + 330, 9, { tone: "mid" }, { owner: own, cls: "cc-cast", n: 10 });
  box("crown.yt", [CRW.x - 72, CRW.y - 18, ZCV + 330], [CRW.x + 72, CRW.y + 18, ZCV + 352], { tone: "mid" }, { owner: own, cls: "cc-cast", r: 4 });
  disc("crown.stem", Fz, ZCV + 352, ZCV + 470, 11, { tone: "mid" }, { owner: own, cls: "cc-ss", n: 12 });
  ringAt("crown.wheel", Fz, ZCV + 400, 138, 152, 12, "cc-mando", own);
  for (let q = 0; q < 4; q++) { const ang = (q * PI) / 2 + 0.4, dir = [Math.cos(ang), Math.sin(ang), 0]; fp(`crown.spoke${q}`, { o: [CRW.x, CRW.y, ZCV + 406], a: dir, u: ZD3, v: unit(cross(dir, ZD3)) }, rect(-4, 4, -6, 6), 11, 140, { tone: "mid" }, { owner: own, cls: "cc-mando" }); }
  ANCH.VALV_PRINCIPAL = [CRW.x, CRW.y, ZCV + 412];
}
const SV = [650, 900];
const svOut = [];
SV.forEach((x, i) => {
  topNozzle(`sv${i}.nz`, x, YTOP, NSV);
  const r = psv(`sv${i}`, [x, YTOP, ZN], NSV, `sv${i}`, [0, -1, 0]);
  // la descarga: un codo y un tubo que sube (cortado)
  const c = [x, r.out[1] - NSV.ro * 1.6, r.out[2]];
  run(`sv${i}.dis`, [r.out, [x, r.out[1] - 120, r.out[2]], [x, r.out[1] - 120, r.out[2] + 520]], NSV, { owner: `sv${i}.dis`, open: true });
  svOut.push(r);
  if (i === 1) ANCH.SEGURIDAD = [x, YTOP, r.top[2] - 40];
});
{
  // la purga continua: la boquilla de arriba y el tubo de inmersión, que toma el agua 150 mm bajo el nivel
  const x = XTDS, y = YTOP;
  topNozzle("tds.nz", x, y, NTD);
  disc("tds.dip", FZ(x, y, 0), NWL, ZA + Math.sqrt(R * R - (y + NTD.ro) ** 2) - 0.5, NTD.ro, { tone: "mid" }, { owner: "tds.dip", cls: "cc-pipe" });
  disc("tds.dip.sub", FZ(x, y, 0), NWL - 150, NWL, NTD.ro, { tone: "mid" }, { owner: "tds.dip", cls: "cc-pipe" });
  ANCH.TOMA_TDS = [x, y + NTD.ro, NWL - 110];
}
{
  // el manómetro, sobre el anillo de adelante
  const x = 1450, y = YTOP;
  topNozzle("pg.nz", x, y, DN[15]);
  ANCH.MANOMETRO = gauge("pg", [x, y, ZN], ZD3, 120, "pg", 75);
}


/* ====================================================================
   9 · el anillo de adelante, del lado de +y: la columna de nivel con sus electrodos y su válvula de purga, el visor de
   nivel con sus llaves y la alimentación con su válvula de corte y su retención; la placa de datos
   ==================================================================== */
const NFW = DN[32], NLC = DN[80], N25 = DN[25], N15 = DN[15];
// una boquilla horizontal hacia +y desde la chaqueta, en (x, z): F con u = x, v = z
function sideNozzle(name, x, z, d, yFace, owner = "shell") {
  const a = d.ro + 3, zo = z - ZA;
  saddle(name, { o: [x, 0, z], a: YD, u: XD, v: ZD3 }, a, (t) => Math.sqrt(Math.max(0, RC * RC - (zo + a * Math.sin(t)) ** 2)), yFace, { tone: "mid" }, { owner, cls: "cc-pipe", hosts: [SHELL_FRONT] });
}
const LC = { x: 1420, y: RC + 200, z0: ZA + 40, z1: ZA + 820 };
{
  const own = "lc", Fc = FZ(LC.x, LC.y, 0), zs = ZA + 720, zw = ZA + 170;
  for (const [z, nm] of [[zs, "s"], [zw, "w"]]) {
    sideNozzle(`lc.nz${nm}`, LC.x, z, N25, RC + 50);
    const F = { o: [LC.x, 0, z], a: YD, u: XD, v: ZD3 };
    disc(`lc.p${nm}`, F, RC + 50, LC.y - Math.sqrt(NLC.ro ** 2 - N25.ro ** 2), N25.ro, { tone: "mid" }, { owner: `lc.p${nm}`, cls: "cc-pipe" });
  }
  disc("lc.col", Fc, LC.z0, LC.z1, NLC.ro, { tone: "mid" }, { owner: own, cls: "cc-pipe" });
  disc("lc.top", Fc, LC.z1, LC.z1 + NLC.ft, NLC.fl, { tone: "mid" }, { owner: own, cls: "cc-cast", extra: Dots(G.dotsOf(Fc, LC.z1 + NLC.ft, NLC.bc, 4, P, { all: true, phase: PI / 4 }), { size: 0.42 }) });
  disc("lc.bot", Fc, LC.z0 - NLC.ft, LC.z0, NLC.fl, { tone: "mid" }, { owner: own, cls: "cc-cast" });
  // los electrodos de nivel, con sus cabezas, sobre la tapa
  [-28, 28].forEach((dx, q) => {
    const F = FZ(LC.x + dx, LC.y + (q ? 10 : -10), 0), z0 = LC.z1 + NLC.ft;
    disc(`lc.probe${q}`, F, z0, z0 + 30, 9, { tone: "mid" }, { owner: own, cls: "cc-ss", n: 12 });
    disc(`lc.head${q}`, F, z0 + 30, z0 + 85, 21, { tone: "mid" }, { owner: own, cls: "cc-coil", n: 16 });
  });
  // la purga de la columna: abajo, una válvula con volante y el desagüe que baja a la losa
  const Fd = FZ(LC.x, LC.y, 0), zb = LC.z0 - NLC.ft;
  const pv = inline("lc.purge", { o: [LC.x, LC.y, zb], a: [0, 0, -1], u: XD, v: YD }, 0, [{ k: "pipe", d: N25, L: 40 }, { k: "globe", d: N25, L: 120, n: "valve", wheel: 46 }, { k: "pipe", d: N25, L: zb - 120 - 40 - ZL - 40 }], "lc.purge", YD);
  box("lc.drain", [LC.x - 80, LC.y - 80, ZL], [LC.x + 80, LC.y + 80, ZL + 40], { tone: "mid" }, { owner: "lc.purge", cls: "cc-cast", r: 4, extra: `<path class="cc-boca" d="${pth1(arcPts(30, ZL + 40.3, 0, TAU, 24, LC.x, LC.y).slice(0, -1).map(pr))}"/>` });
  ANCH.COLUMNA = [LC.x + NLC.ro * HV[0], LC.y + NLC.ro * HV[1], ZA + 500];
  ANCH.ELECTRODOS = [LC.x, LC.y, LC.z1 + NLC.ft + 85];
  ANCH.PURGA_COLUMNA = pv.at.valve;
}
{
  // el visor de nivel: dos llaves con sus manijas hacia abajo y el vidrio en su marco; muestra el agua hasta el nivel
  const x = 1300, yc = RC + 120, zs = ZA + 700, zw = ZA + 240, own = "gg";
  for (const [z, nm] of [[zs, "s"], [zw, "w"]]) {
    sideNozzle(`gg.nz${nm}`, x, z, N15, RC + 40);
    disc(`gg.p${nm}`, { o: [x, 0, z], a: YD, u: XD, v: ZD3 }, RC + 40, yc - 20, N15.ro, { tone: "mid" }, { owner: own, cls: "cc-pipe" });
    ball(`gg.cock${nm}`, [x, yc, z], 24, { tone: "mid" }, { owner: own, cls: "cc-cast" });
    fp(`gg.handle${nm}`, { o: [x, yc + 24, z], a: [0, 0, -1], u: XD, v: YD }, rect(-4, 4, 0, 10), 0, 70, { tone: "mid" }, { owner: own, cls: "cc-lever" });
  }
  const g0 = zw + 22, g1 = zs - 22, Fg = FZ(x, yc, 0), rg = 11;
  const strip = (z0, z1) => { const hv = Math.atan2(HV[1], HV[0]), a0 = hv - 1.1, a1 = hv + 1.1, pts = []; for (let q = 0; q <= 10; q++) { const t = a0 + ((a1 - a0) * q) / 10; pts.push([x + (rg + 0.4) * Math.cos(t), yc + (rg + 0.4) * Math.sin(t), z0]); } for (let q = 10; q >= 0; q--) { const t = a0 + ((a1 - a0) * q) / 10; pts.push([x + (rg + 0.4) * Math.cos(t), yc + (rg + 0.4) * Math.sin(t), z1]); } return pts; };
  const glass = `<path class="cc-visor" d="${pth1(strip(g0, NWL).map(pr))}"/>`;
  disc("gg.glass", Fg, g0, g1, rg, { tone: "mid" }, { owner: own, cls: "cc-glass", extra: glass + Ln(path3([[x - rg, yc, NWL], [x + rg, yc, NWL]].map((q) => q)), { tone: "mid" }) });
  // el protector: dos barras delante del vidrio
  [-1, 1].forEach((sg, q) => disc(`gg.guard${q}`, FZ(x + sg * 18, yc + 16, 0), zw, zs, 3.5, { tone: "mid" }, { owner: own, cls: "cc-ss", n: 8 }));
  disc("gg.drain", FZ(x, yc, 0), zw - 90, zw - 22, 7, { tone: "mid" }, { owner: own, cls: "cc-cast", n: 10 });
  ANCH.VISOR = [x + rg * HV[0], yc + rg * HV[1], (NWL + g0) / 2];
}
const FWY = 1450, FWZ = 330;                      // la línea de alimentación, por el piso
const FW_END = [];
{
  // la alimentación: boquilla, válvula de corte, retención, codo y bajada hasta la línea del piso
  const x = 1560, z = ZA + 100;
  sideNozzle("fw.nz", x, z, NFW, RC + 60);
  const F = { o: [x, 0, z], a: YD, u: XD, v: ZD3 };
  const r = inline("fw", F, RC + 60, [{ k: "flange", d: NFW }, { k: "flange", d: NFW, bolts: false }, { k: "globe", d: NFW, L: 160, n: "stop", wheel: 60 }, { k: "flange", d: NFW }, { k: "flange", d: NFW, bolts: false }, { k: "check", d: NFW, L: 130, n: "check" }, { k: "flange", d: NFW }, { k: "flange", d: NFW, bolts: false }], "fw.v", ZD3);
  FW_END.push([x, r.s, z]);
  ANCH.VALV_ALIM = r.at.stop;
  ANCH.RETENCION = r.at.check;
}
{
  // la placa de datos, sobre la chaqueta del anillo de adelante
  const t0 = -0.62, t1 = -0.42, x0 = X1 + 60, x1p = X1 + 250, rp = RC + 3;
  const pts = [[x0, rp * Math.cos(t0), ZA + rp * Math.sin(t0)], [x1p, rp * Math.cos(t0), ZA + rp * Math.sin(t0)], [x1p, rp * Math.cos(t1), ZA + rp * Math.sin(t1)], [x0, rp * Math.cos(t1), ZA + rp * Math.sin(t1)]];
  const rules = Ln([0.3, 0.5, 0.7].map((f) => { const t = t0 + (t1 - t0) * f, rr = rp + 0.5; return path3([[x0 + 25, rr * Math.cos(t), ZA + rr * Math.sin(t)], [x1p - 25, rr * Math.cos(t), ZA + rr * Math.sin(t)]]); }).join(""), { tone: "lo", free: true });
  fp("plate", FB, sector(RC, RC + 3, t0, t1, 6), x0, x1p, { tone: "mid" }, { owner: "shell", cls: "cc-ss", extra: rules });
  ANCH.PLACA_DATOS = [(x0 + x1p) / 2, rp * Math.cos(t0), ZA + rp * Math.sin(t0)];
}

/* ====================================================================
   10 · el vapor: el tubo de la válvula principal al cabezal, el cabezal de 6 in sobre sus dos postes, la salida con la
   válvula de la línea, la línea de 4 in con su caída de 1 en 100 hacia la primera bota, la bota con su trampa y la
   línea que sigue a la batería (cortada)
   ==================================================================== */
const CB = CC.cab, LN = CC.linea;
const FCB = FXL(CB.y, CB.z), HCB = A.disc(FCB, CB.x0, CB.x1, NS.ro);
{
  disc("crown.pfl", { o: [CRW.x, 0, ZCV], a: [0, -1, 0], u: XD, v: ZD3 }, -CRW.y + CTF, -CRW.y + CTF + NV.ft, NV.fl, { tone: "mid" }, { owner: "steam.r", cls: "cc-cast", extra: "" });
  const y0 = CRW.y - CTF - NV.ft;
  run("steam.r", [[CRW.x, y0, ZCV], [CRW.x, CB.y, ZCV], [CRW.x, CB.y, CB.z - 150]], NV, { owner: "steam.r", cls: "cc-pipe" });
  saddle("cab.in", { o: [CRW.x, CB.y, CB.z], a: [0, 0, -1], u: YD, v: XD }, NV.ro, (t) => G.saddleStart(NS.ro, NV.ro, t), 150, { tone: "mid" }, { owner: "cab", cls: "cc-pipe", hosts: [HCB] });
  ANCH.TUBO_VAPOR = [CRW.x, (y0 + CB.y) / 2, ZCV + NV.ro];
}
{
  // el cabezal y sus casquetes
  disc("cab", FCB, CB.x0, CB.x1, NS.ro, { tone: "mid" }, { owner: "cab", cls: "cc-pipe", cap: "none" });
  const capP = (x, sg) => [[x, NS.ro], [x + sg * 18, NS.ro * 0.94, 1], [x + sg * 32, NS.ro * 0.72, 1], [x + sg * 40, NS.ro * 0.38, 1], [x + sg * 42, 0]];
  turned("cab.capL", FCB, capP(CB.x0, -1).reverse(), { tone: "mid" }, { owner: "cab", cls: "cc-pipe" });
  turned("cab.capR", FCB, capP(CB.x1, 1), { tone: "mid" }, { owner: "cab", cls: "cc-pipe" });
  // los postes, de piso, con su placa de apoyo y la cuna
  [-250, 1500].forEach((x, i) => {
    box(`stand.post${i}.base`, [x - 110, CB.y - 110, 0], [x + 110, CB.y + 110, 14], { tone: "mid" }, { cls: "cc-paint", r: 3 });
    box(`stand.post${i}`, [x - 50, CB.y - 50, 14], [x + 50, CB.y + 50, CB.z - NS.ro - 14], { tone: "mid" }, { cls: "cc-paint", r: 3 });
    box(`stand.post${i}.cuna`, [x - 90, CB.y - 80, CB.z - NS.ro - 14], [x + 90, CB.y + 80, CB.z - NS.ro], { tone: "mid" }, { cls: "cc-paint", r: 3 });
  });
  // una salida de reserva con su brida ciega
  saddle("cab.sp", { o: [500, CB.y, CB.z], a: ZD3, u: YD, v: XD }, DN[80].ro, (t) => G.saddleStart(NS.ro, DN[80].ro, t), 170, { tone: "mid" }, { owner: "cab", cls: "cc-pipe", hosts: [HCB] });
  inline("cab.spf", FZ(500, CB.y, 0), CB.z + 170, [{ k: "flange", d: DN[80] }, { k: "flange", d: DN[80] }], "cab.spf");
  ANCH.CABEZAL = [800, CB.y + NS.ro * HV[1], CB.z + NS.ro * 0.5];
}
const BOTA = [];
const MAIN_O = [1300, CB.y, LN.z], MAIN_A = unit([1, 0, -LN.caida]);
const FMN = frameUp(MAIN_O, MAIN_A);
const sAt = (x) => (x - MAIN_O[0]) / MAIN_A[0];
const MAIN_PT = (ss) => add(MAIN_O, mul(MAIN_A, ss));
{
  // la salida del cabezal, el codo y la válvula de la línea; la línea a la bota y a la batería
  saddle("main.nz", { o: [MAIN_O[0], CB.y, CB.z], a: ZD3, u: YD, v: XD }, NV.ro, (t) => G.saddleStart(NS.ro, NV.ro, t), 150, { tone: "mid" }, { owner: "cab", cls: "cc-pipe", hosts: [HCB] });
  const rb = NV.ro * 1.55, cE = MAIN_O;
  ball("main.el", cE, rb, { tone: "mid" }, { owner: "main.el", cls: "cc-cast", bores: [{ dir: [0, 0, -1], r: NV.ro }, { dir: MAIN_A, r: NV.ro }] });
  disc("main.up", FZ(MAIN_O[0], CB.y, 0), CB.z + 150, LN.z - entry(rb, NV.ro), NV.ro, { tone: "mid" }, { owner: "main.up", cls: "cc-pipe" });
  const r = inline("main", FMN, entry(rb, NV.ro), [{ k: "pipe", d: NV, L: 90 }, { k: "flange", d: NV }, { k: "flange", d: NV, bolts: false }, { k: "globe", d: NV, L: 292, n: "valve", wheel: 150 }, { k: "flange", d: NV }, { k: "flange", d: NV, bolts: false }], "main");
  const sEnd = sAt(LN.x1);
  // la línea y la te de la bota, en una sola pieza: la te va debajo del tubo y se dibuja antes que él
  const sb = sAt(LN.xBota), cB = MAIN_PT(sb), dn = unit(cross(YD, MAIN_A)), Fb = { o: cB, a: dn, u: YD, v: MAIN_A };
  const pipeSh = record(A.disc(FMN, r.s, sEnd, NV.ro, { name: "main.pipe", owner: "main.pipe" }));
  const st = (t) => G.saddleStart(NV.ro, NV.ro - 3, t), hN = NV.ro + 40;
  const teeSh = record(A.disc(Fb, Math.min(...Array.from({ length: 72 }, (_, i) => st((i / 72) * TAU))) - 0.05, hN, NV.ro - 3, { name: "bota.tee", owner: "bota", cut: [pipeSh] }));
  const m = Math.max(16, Math.min(64, Math.round((NV.ro * G.scaleOf(P)) / 1.2))), poly = Array.from({ length: m }, (_, i) => { const t = (2 * Math.PI * i) / m; return [NV.ro * Math.cos(t), NV.ro * Math.sin(t)]; });
  const tee = wrap(S(G.saddleOf(Fb, NV.ro - 3, st, hN, P), { tone: "mid" }), "cc-pipe");
  const pipe = wrap(X.prismSvg(C, poly, r.s, sEnd, { F: FMN, tone: "mid" }), "cc-pipe") + `<path class="cc-boca" d="${pth1(G.arcPoints(FMN, sEnd + 0.5, NV.ri, 0, TAU, 32).slice(0, -1).map(pr))}"/>`;
  put("main.pipe", MAIN_PT((r.s + sEnd) / 2), tee + pipe, [pipeSh, teeSh]);
  BOTA.push({ cB, dn, Fb, hN, hostMain: pipeSh });
  ANCH.VALV_LINEA = r.at.valve;
  ANCH.LINEA = add(MAIN_PT(sAt(3900)), [0, 0, NV.ro]);
}
{
  // la primera bota, del diámetro del tubo, con su brida ciega abajo; la toma de la trampa queda 30 mm sobre el fondo (Spirax, tabla 10.3.1: de 25 a 30 mm)
  const own = "bota", { cB, dn, Fb, hN } = BOTA[0], Lp = 625;
  disc("bota.pocket", Fb, hN, hN + Lp, NV.ro, { tone: "mid" }, { owner: own, cls: "cc-pipe" });
  disc("bota.wn", Fb, hN + Lp, hN + Lp + NV.ft, NV.fl, { tone: "mid" }, { owner: own, cls: "cc-cast" });
  disc("bota.blind", Fb, hN + Lp + NV.ft, hN + Lp + 2 * NV.ft, NV.fl, { tone: "mid" }, { owner: own, cls: "cc-cast" });
  const sT = hN + Lp - 30 - N15.ro, cT = add(cB, mul(dn, sT));
  const Ft = { o: cT, a: MAIN_A, u: YD, v: dn }, hostP = A.disc(Fb, hN, hN + Lp, NV.ro);
  saddle("trap.nz", Ft, N15.ro, (t) => G.saddleStart(NV.ro, N15.ro, t), NV.ro + 25, { tone: "mid" }, { owner: own, cls: "cc-pipe", hosts: [hostP] });
  const r = inline("trap", Ft, NV.ro + 25, [{ k: "ball", d: N15, L: 64, n: "v1", lever: 70 }, { k: "pipe", d: N15, L: 18 }, { k: "strainer", d: N15, L: 72, n: "colador" }, { k: "pipe", d: N15, L: 18 }, { k: "trap", d: N15, L: 66, n: "trampa" }, { k: "pipe", d: N15, L: 18 }, { k: "sight", d: N15, L: 58, n: "mirilla" }, { k: "pipe", d: N15, L: 18 }, { k: "ball", d: N15, L: 64, n: "v2", lever: 70 }, { k: "pipe", d: N15, L: 30 }], "trap", ZD3);
  const pE = add(cT, mul(MAIN_A, r.s)), zT = 300;
  run("trap.dis", [pE, add(pE, mul(MAIN_A, 40)), [pE[0] + 40 * MAIN_A[0], pE[1], zT + 90]], N15, { owner: "trap.dis" });
  // el embudo sobre el desagüe del piso
  const xt = pE[0] + 40 * MAIN_A[0], Ft2 = FZ(xt, pE[1], 0);
  const opening = `<path class="cc-boca" d="${pth1(arcPts(52, zT + 90.3, 0, TAU, 36, xt, pE[1]).slice(0, -1).map(pr))}"/>` + Ln(path3(arcPts(52, zT + 90.4, 0, TAU, 36, xt, pE[1])), { tone: "lo" });
  turned("trap.tundish", Ft2, [[zT - 50, 20], [zT - 5, 20], [zT + 70, 58], [zT + 90, 60]], { tone: "mid" }, { owner: "trap.tun", cls: "cc-ss", extra: opening });
  disc("trap.tdrain", Ft2, 14, zT - 50, 20, { tone: "mid" }, { owner: "trap.tun", cls: "cc-ss" });
  box("stand.drain1", [xt - 120, pE[1] - 120, 0], [xt + 120, pE[1] + 120, 14], { tone: "mid" }, { cls: "cc-cast", r: 4 });
  ANCH.BOTA = add(cB, add(mul(dn, hN + Lp * 0.5), mul(HV, NV.ro)));
  ANCH.TRAMPA = r.at.trampa; ANCH.COLADOR = r.at.colador; ANCH.MIRILLA = r.at.mirilla;
  ANCH.EMBUDO = [xt, pE[1], zT + 60];
}
{
  // el poste de la línea, antes de la bota
  const x = 2950, zb = MAIN_PT(sAt(x))[2] - NV.ro;
  box("stand.post2.base", [x - 110, CB.y - 110, 0], [x + 110, CB.y + 110, 14], { tone: "mid" }, { cls: "cc-paint", r: 3 });
  box("stand.post2", [x - 50, CB.y - 50, 14], [x + 50, CB.y + 50, zb - 14], { tone: "mid" }, { cls: "cc-paint", r: 3 });
  box("stand.post2.cuna", [x - 80, CB.y - 70, zb - 14], [x + 80, CB.y + 70, zb - 1], { tone: "mid" }, { cls: "cc-paint", r: 3 });
}

/* ====================================================================
   11 · el tren de gas del quemador: la mariposa con su servomotor, la válvula doble de corte, el regulador, el filtro y
   la válvula de bola, y la bajada al piso
   ==================================================================== */
const NG = DN[50];
{
  const xg = BX1 - 110, zg = HZ + 40, own = "gas";
  const F1 = { o: [xg, 0, zg], a: YD, u: XD, v: ZD3 };
  const r1 = inline("gas.b", F1, BW, [{ k: "pipe", d: NG, L: 50 }, { k: "flange", d: NG }, { k: "butterfly", d: NG, L: 46, n: "mariposa" }, { k: "flange", d: NG }, { k: "pipe", d: NG, L: 40 }], own, ZD3);
  const rb = NG.ro * 1.55, yg = r1.s + entry(rb, NG.ro), cE = [xg, yg, zg];
  ball("gas.el0", cE, rb, { tone: "mid" }, { owner: "gas.el0", cls: "cc-cast", bores: [{ dir: [0, -1, 0], r: NG.ro }, { dir: XD, r: NG.ro }] });
  const F2 = FXL(yg, zg);
  const r2 = inline("gas", F2, xg + entry(rb, NG.ro), [{ k: "pipe", d: NG, L: 40 }, { k: "flange", d: NG }, { k: "solenoid", d: NG, L: 240, n: "doble" }, { k: "flange", d: NG }, { k: "pipe", d: NG, L: 40 }, { k: "flange", d: NG }, { k: "regulator", d: NG, L: 190, n: "regulador" }, { k: "flange", d: NG }, { k: "pipe", d: NG, L: 40 }, { k: "flange", d: NG }, { k: "filter", d: NG, L: 170, n: "filtro" }, { k: "flange", d: NG }, { k: "pipe", d: NG, L: 40 }, { k: "ball", d: NG, L: 150, n: "bola", lever: 200 }, { k: "pipe", d: NG, L: 60 }], "gas.t", ZD3);
  const xe = r2.s + entry(rb, NG.ro);
  ball("gas.el1", [xe, yg, zg], rb, { tone: "mid" }, { owner: "gas.el1", cls: "cc-cast", bores: [{ dir: [-1, 0, 0], r: NG.ro }, { dir: [0, 0, -1], r: NG.ro }] });
  disc("gas.down", FZ(xe, yg, 0), 14 + NG.ft * 2, zg - entry(rb, NG.ro), NG.ro, { tone: "mid" }, { owner: "gas.down", cls: "cc-pipe" });
  disc("gas.fl", FZ(xe, yg, 0), 14 + NG.ft, 14 + 2 * NG.ft, NG.fl, { tone: "mid" }, { owner: "gas.down", cls: "cc-cast" });
  disc("stand.gas", FZ(xe, yg, 0), 0, 14 + NG.ft, NG.fl, { tone: "mid" }, { cls: "cc-cast" });
  ANCH.MARIPOSA = r1.at.mariposa; ANCH.VALV_DOBLE = r2.at.doble; ANCH.REGULADOR = r2.at.regulador; ANCH.FILTRO_GAS = r2.at.filtro; ANCH.VALV_GAS = r2.at.bola;
  ANCH.GAS = [xe + NG.ro * HV[0], yg + NG.ro * HV[1], 500];
}

const DIS = [];

/* ====================================================================
   12 · TK-301, el tanque de alimentación, sobre su soporte alto: el cuerpo aislado con sus cabezas, las sillas, las
   patas, las vigas y los arriostramientos; la cabeza desaireadora V-301 con su venteo; la boca de visita, el visor de
   nivel, el termómetro, el rebose con su sello y la entrada del vapor
   ==================================================================== */
const TK = CC.tk, RT = TK.r + TK.t + TK.ins + 1, HT2 = RT / 2, XT0 = TK.x - TK.L / 2, XT1 = TK.x + TK.L / 2;
const FT = FXL(TK.y, TK.z), TKHOST = A.disc(FT, XT0, XT1, RT);
const ZLEG = TK.legs.z1, ZBM = ZLEG + 120, XLG = [TK.x - 650, TK.x + 650], YLG = [TK.y - TK.legs.dy, TK.y + TK.legs.dy];
{
  // las patas, las vigas de arriba (a lo ancho, bajo las sillas), los tirantes a lo largo y el arriostramiento de atrás
  XLG.forEach((x, i) => YLG.forEach((y, j) => {
    box(`stand.leg${i}${j}.base`, [x - 110, y - 110, 0], [x + 110, y + 110, 14], { tone: "mid" }, { cls: "cc-paint", r: 3 });
    box(`stand.leg${i}${j}`, [x - 60, y - 60, 14], [x + 60, y + 60, ZLEG], { tone: "mid" }, { owner: "tkstand", cls: "cc-paint", r: 3 });
  }));
  XLG.forEach((x, i) => box(`tk.beam${i}`, [x - 60, YLG[0] - 60, ZLEG], [x + 60, YLG[1] + 60, ZBM], { tone: "mid" }, { owner: "tkstand", cls: "cc-paint", r: 2 }));
  YLG.forEach((y, j) => box(`tk.tie${j}`, [XLG[0] + 60, y - 40, 1660], [XLG[1] - 60, y + 40, 1740], { tone: "mid" }, { owner: "tkstand", cls: "cc-paint", r: 2 }));
  // el arriostramiento de atrás: dos pletinas en X, cada una en dos tramos que se cruzan en el centro
  const yb = YLG[0], z0 = 200, z1 = 1620, xa = XLG[0] + 60, xb = XLG[1] - 60;
  for (const [p0, p1, nm] of [[[xa, yb, z0], [xb, yb, z1], "a"], [[xb, yb, z0], [xa, yb, z1], "b"]]) {
    const dir = unit(sub(p1, p0)), L = len(sub(p1, p0));
    fp(`tk.brace${nm}`, { o: p0, a: dir, u: YD, v: unit(cross(dir, YD)) }, rect(-8, 0, -40, 40), 50, L - 50, { tone: "mid" }, { owner: "tkstand", cls: "cc-paint" });
  }
  ANCH.SOPORTE = [XLG[1], YLG[1] + 60, 1200];
}
{
  // las sillas sobre las vigas
  const th = Math.acos(470 / RT);
  XLG.forEach((x, i) => {
    const arc = []; for (let q = 0; q <= 20; q++) { const t = -th - ((PI - 2 * th) * q) / 20; arc.push([RT * Math.cos(t), RT * Math.sin(t)]); }
    const v0 = ZBM - TK.z, half = arc.length >> 1;
    const secB = [[-520, v0], [0, v0], [0, -RT], ...arc.slice(half + 1), [-470, v0 + 14], [-520, v0 + 14]];
    // la mitad de adelante en dos: lo bajo (la cuna que se ve desde arriba, bajo el tanque) y el cuerno, delante de él
    const tc = TS0, uc = RT * Math.cos(tc), ac = []; for (let q = 0; q <= 8; q++) { const t = -th + ((tc + th) * q) / 8; ac.push([RT * Math.cos(t), RT * Math.sin(t)]); }
    const al = []; for (let q = 0; q <= 8; q++) { const t = tc + ((-PI / 2 - tc) * q) / 8; al.push([RT * Math.cos(t), RT * Math.sin(t)]); }
    const secF2 = [[uc, v0], [520, v0], [520, v0 + 14], [470, v0 + 14], ...ac];
    const secF1 = [[0, v0], [uc, v0], ...al.map(([u, v]) => [Math.abs(u) < 1e-9 ? 0 : u, v])];
    fp(`tk.saddle${i}.b`, FT, secB, x - 70, x + 70, { tone: "mid" }, { owner: "tkstand", cls: "cc-paint" });
    fp(`tk.saddle${i}.f`, FT, secF1, x - 70, x + 70, { tone: "mid" }, { owner: "tkstand", cls: "cc-paint" });
    fp(`tk.saddle${i}.h`, FT, secF2, x - 70, x + 70, { tone: "mid" }, { owner: "tkstand", cls: "cc-paint" });
  });
  // el cuerpo con sus cabezas 2:1, aislado; las bandas de la chaqueta
  const NH = 12, prof = [[XT0 - HT2, 0]];
  for (let i = 1; i <= NH; i++) { const t = (i / NH) * (PI / 2); prof.push([XT0 - HT2 * Math.cos(t), RT * Math.sin(t), 1]); }
  for (let i = NH; i >= 1; i--) { const t = (i / NH) * (PI / 2); prof.push([XT1 + HT2 * Math.cos(t), RT * Math.sin(t), 1]); }
  prof.push([XT1 + HT2, 0]);
  const bands = [XT0, XT0 + 600, XT0 + 1200, XT0 + 1800, XT1].map((x) => G.arcOf(FT, x, RT + 0.6, P)).join("");
  turned("tk", FT, prof, { tone: "mid" }, { owner: "tk", cls: "cc-clad", extra: Ln(bands, { tone: "lo" }) });
  ANCH.TK = [TK.x - 300, TK.y + RT * HV[1] * 0.98, TK.z + 120];
}
const tkTop = (x, y) => TK.z + Math.sqrt(RT * RT - (y - TK.y) ** 2);
// una boquilla vertical sobre el tanque, en (x, y): F con u = y, v = x
function tkNozzle(name, x, y, a, zFace, owner = "tk", dir = 1) {
  const F = { o: [x, y, TK.z], a: [0, 0, dir], u: YD, v: XD };
  saddle(name, F, a, (t) => Math.sqrt(Math.max(0, RT * RT - (y - TK.y + a * Math.cos(t)) ** 2)), dir * (zFace - TK.z), { tone: "mid" }, { owner, cls: "cc-pipe", hosts: [TKHOST] });
}
const DA = CC.da, ZDF = TK.z + RT + 120, NDA = { ro: 130, fl: 175, ft: 24, bc: 150, nb: 8 };
const ZD0 = ZDF + 2 * NDA.ft, ZD1 = ZD0 + DA.h, XDA = DA.x, YDA = TK.y;
{
  // V-301: el cuello, el par de bridas, el cuerpo aislado con su casquete y el venteo de 3 in (cortado)
  tkNozzle("da.neck", XDA, YDA, NDA.ro, ZDF);
  const Fd = FZ(XDA, YDA, 0);
  disc("da.fl0", Fd, ZDF, ZDF + NDA.ft, NDA.fl, { tone: "mid" }, { owner: "da", cls: "cc-cast" });
  disc("da.fl1", Fd, ZDF + NDA.ft, ZD0, NDA.fl, { tone: "mid" }, { owner: "da", cls: "cc-cast", extra: Dots(G.dotsOf(Fd, ZD0, NDA.bc, 8, P, { all: true, phase: PI / 8 }), { size: 0.42 }) });
  const rD = DA.r, hD = 70;
  const prof = [[ZD0, rD], [ZD1, rD], [ZD1 + hD * 0.5, rD * 0.88, 1], [ZD1 + hD * 0.85, rD * 0.55, 1], [ZD1 + hD, DN[80].ro + 5]];
  turned("da", Fd, prof, { tone: "mid" }, { owner: "da", cls: "cc-clad", extra: Ln([ZD0 + 240, ZD0 + 480].map((z) => path3(arcPts(rD + 0.5, z, fS - TAU, fSL, 30, XDA, YDA))).join(""), { tone: "lo" }) });
  const zv1 = 5000;
  disc("da.vent", Fd, ZD1 + hD, zv1, DN[80].ro, { tone: "mid" }, { owner: "da.vent", cls: "cc-pipe", extra: `<path class="cc-boca" d="${pth1(arcPts(DN[80].ri, zv1 + 0.5, 0, TAU, 24, XDA, YDA).slice(0, -1).map(pr))}"/>` });
  ANCH.DA = [XDA + rD * HV[0], YDA + rD * HV[1], ZD0 + 420];
  ANCH.VENTEO = [XDA + DN[80].ro * HV[0], YDA + DN[80].ro * HV[1], 4920];
}
// una boquilla horizontal en la pared de V-301, hacia dir (en el piso), en z
function daNozzle(name, z, d, deg, L = 110) {
  const dir = [Math.cos(deg * D2R), Math.sin(deg * D2R), 0], u = [-dir[1], dir[0], 0];
  const F = { o: [XDA, YDA, z], a: dir, u, v: ZD3 };
  saddle(name, F, d.ro + 3, (t) => G.saddleStart(DA.r, d.ro + 3, t), DA.r + L, { tone: "mid" }, { owner: "da", cls: "cc-pipe", hosts: [A.disc(FZ(XDA, YDA, 0), ZD0, ZD1, DA.r)] });
  disc(name + ".fl", F, DA.r + L, DA.r + L + d.ft, d.fl, { tone: "mid" }, { owner: "da", cls: "cc-cast" });
  return add([XDA, YDA, z], mul(dir, DA.r + L + d.ft));
}
{
  // la boca de visita, arriba, con su tapa empernada y la manija
  const x = TK.x + 520, a = 230, zf = TK.z + RT + 110;
  tkNozzle("mh.neck", x, TK.y, a, zf);
  const Fm = FZ(x, TK.y, 0);
  disc("mh.fl", Fm, zf, zf + 22, 285, { tone: "mid" }, { owner: "tk", cls: "cc-cast" });
  disc("mh.cover", Fm, zf + 22, zf + 44, 285, { tone: "mid" }, { owner: "mh", cls: "cc-cast", extra: Dots(G.dotsOf(Fm, zf + 44, 258, 16, P, { all: true }), { size: 0.42 }) });
  fp("mh.handle", { o: [x, TK.y, 0], a: XD, u: YD, v: ZD3 }, rect(-10, 10, zf + 44, zf + 56), -90, 90, { tone: "mid" }, { owner: "mh", cls: "cc-cast" });
  ANCH.VISITA = [x, TK.y + 285 * HV[1], zf + 44];
}
const ZTKW = TK.z + 200;                         // el agua en el tanque, a dos tercios
{
  // el visor de nivel de TK-301, en la cara de +y, con sus dos llaves y el agua hasta el nivel
  const x = TK.x + 1000, yc = TK.y + RT + 110, own = "tkgg";
  const ys = yc - 20;
  for (const [z, nm] of [[TK.z + 380, "s"], [TK.z - 380, "w"]]) {
    const zo = z - TK.z, a = N15.ro + 3;
    saddle(`tkgg.nz${nm}`, { o: [x, TK.y, z], a: YD, u: XD, v: ZD3 }, a, (t) => Math.sqrt(Math.max(0, RT * RT - (zo + a * Math.sin(t)) ** 2)), RT + 40, { tone: "mid" }, { owner: "tk", cls: "cc-pipe", hosts: [TKHOST] });
    disc(`tkgg.p${nm}`, { o: [x, TK.y, z], a: YD, u: XD, v: ZD3 }, RT + 40, ys - TK.y, N15.ro, { tone: "mid" }, { owner: own, cls: "cc-pipe" });
    ball(`tkgg.cock${nm}`, [x, yc, z], 22, { tone: "mid" }, { owner: own, cls: "cc-cast" });
  }
  const g0 = TK.z - 360, g1 = TK.z + 360, rg = 10;
  const hv = Math.atan2(HV[1], HV[0]);
  const strip = (z0, z1) => { const a0 = hv - 1.1, a1 = hv + 1.1, pts = []; for (let q = 0; q <= 10; q++) { const t = a0 + ((a1 - a0) * q) / 10; pts.push([x + (rg + 0.4) * Math.cos(t), yc + (rg + 0.4) * Math.sin(t), z0]); } for (let q = 10; q >= 0; q--) { const t = a0 + ((a1 - a0) * q) / 10; pts.push([x + (rg + 0.4) * Math.cos(t), yc + (rg + 0.4) * Math.sin(t), z1]); } return pts; };
  disc("tkgg.glass", FZ(x, yc, 0), g0, g1, rg, { tone: "mid" }, { owner: own, cls: "cc-glass", extra: `<path class="cc-visor" d="${pth1(strip(g0, ZTKW).map(pr))}"/>` });
  ANCH.VISOR_TK = [x + rg * HV[0], yc + rg * HV[1], ZTKW - 100];
  // el termómetro, en la misma cara, a la izquierda
  const xt = TK.x - 800, zo = -150, a = 10;
  saddle("tkt.nz", { o: [xt, TK.y, TK.z + zo], a: YD, u: XD, v: ZD3 }, a, (t) => Math.sqrt(Math.max(0, RT * RT - (zo + a * Math.sin(t)) ** 2)), RT + 20, { tone: "mid" }, { owner: "tk", cls: "cc-pipe", hosts: [TKHOST] });
  ANCH.TERMOMETRO = gaugeH("tkt", [xt, TK.y + RT + 20, TK.z + zo], YD, 40, "tkt", 48);
}
{
  // el rebose: sale por la cara de +y cerca de la cabeza de la izquierda, baja, hace el sello en U y cae al embudo
  const x = XT0 + 150, z = TK.z + 420, zo = z - TK.z, a = DN[50].ro + 3, own = "ovf";
  saddle("ovf.nz", { o: [x, TK.y, z], a: YD, u: XD, v: ZD3 }, a, (t) => Math.sqrt(Math.max(0, RT * RT - (zo + a * Math.sin(t)) ** 2)), RT + 50, { tone: "mid" }, { owner: "tk", cls: "cc-pipe", hosts: [TKHOST] });
  const y0 = TK.y + RT + 50, y1 = y0 + 120, yU = y1 + 160, zb = 650, zu = 900, zt = 300;
  run("ovf", [[x, y0, z], [x, y1, z], [x, y1, zb], [x, yU, zb], [x, yU, zu], [x, yU + 130, zu], [x, yU + 130, zt + 90]], DN[50], { owner: own });
  const Ft2 = FZ(x, yU + 130, 0), yy = yU + 130;
  turned("ovf.tundish", Ft2, [[zt - 50, 32], [zt - 5, 32], [zt + 70, 78], [zt + 90, 80]], { tone: "mid" }, { owner: "ovf.tun", cls: "cc-ss", extra: `<path class="cc-boca" d="${pth1(arcPts(72, zt + 90.3, 0, TAU, 36, x, yy).slice(0, -1).map(pr))}"/>` + Ln(path3(arcPts(72, zt + 90.4, 0, TAU, 36, x, yy)), { tone: "lo" }) });
  disc("ovf.tdrain", Ft2, 14, zt - 50, 32, { tone: "mid" }, { owner: "ovf.tun", cls: "cc-ss" });
  box("stand.drain2", [x - 130, yy - 130, 0], [x + 130, yy + 130, 14], { tone: "mid" }, { cls: "cc-cast", r: 4 });
  ANCH.REBOSE = [x + DN[50].ro * HV[0], yU + DN[50].ro * HV[1], zb + 120];
}
{
  // la entrada del vapor al tanque (al tubo rociador de adentro): del extremo del cabezal sube, corre a lo largo de la
  // casa de calderas a 4,05 m, pasa por la válvula autorreguladora de temperatura y baja a la boquilla de arriba
  const y = CB.y, xT = TK.x + 820, zf = tkTop(xT, y) + 110, zL = 4050, own = "sinj";
  tkNozzle("sinj.nz", xT, y, N25.ro + 3, zf);
  disc("sinj.fl", FZ(xT, y, 0), zf, zf + N25.ft, N25.fl, { tone: "mid" }, { owner: "tk", cls: "cc-cast" });
  const xH = CB.x0 + 100;
  saddle("sinj.hz", { o: [xH, y, CB.z], a: ZD3, u: YD, v: XD }, N25.ro, (t) => G.saddleStart(NS.ro, N25.ro, t), NS.ro + 40, { tone: "mid" }, { owner: "cab", cls: "cc-pipe", hosts: [HCB] });
  const xv = TK.x + 1500;
  run("sinj.a", [[xH, y, CB.z + NS.ro + 40], [xH, y, zL], [xv, y, zL]], N25, { owner: "sinj.a" });
  const r = inline("sinj.v", { o: [0, y, zL], a: [-1, 0, 0], u: YD, v: ZD3 }, -xv, [{ k: "flange", d: N25 }, { k: "regulator", d: N25, L: 140, n: "tcv", dome: 80 }, { k: "flange", d: N25 }], own, ZD3);
  run("sinj.b", [[-r.s, y, zL], [xT, y, zL], [xT, y, zf + N25.ft]], N25, { owner: "sinj.b" });
  ANCH.VAPOR_TK = r.at.tcv;
  ANCH.LINEA_INY = [-1200, y, zL + N25.ro];
}

/* ====================================================================
   13 · P-301 A/B, las bombas multietapa verticales bajo el tanque: la succión del fondo del tanque con su colector y
   las válvulas, y la descarga de cada una con su retención y su válvula; el colector de la descarga y la línea de
   alimentación a la caldera, por el piso
   ==================================================================== */
const BM = CC.bombas, NSU = DN[50], YSU = BM.y - 420, ZP = 210, YPS = BM.y - 130, YPD = BM.y + 130;
box("stand.padb", [XLG[0] + 125, BM.y - 380, 0], [XLG[1] - 125, BM.y + 300, BM.zPad], { tone: "mid" }, { cls: "cc-conc", r: 5, steps: 2, bevel: 0.5 });
BM.x.forEach((xp, i) => {
  const own = `p301${i}`, Fp = FZ(xp, BM.y, 0), z0 = BM.zPad;
  box(`${own}.base`, [xp - 140, BM.y - 115, z0], [xp + 140, BM.y + 115, z0 + 22], { tone: "mid" }, { owner: own, cls: "cc-pump", r: 8, extra: Dots([[-110, -85], [110, -85], [110, 85], [-110, 85]].map(([dx, dy]) => at([xp + dx, BM.y + dy, z0 + 22.3])), { size: 0.5 }) });
  turned(`${own}.head`, Fp, [[z0 + 22, 95], [z0 + 40, 110], [z0 + 250, 110], [z0 + 270, 92]], { tone: "mid" }, { owner: own, cls: "cc-pump" });
  // las bocas, en línea: la succión hacia −y y la descarga hacia +y
  for (const [sg, d, nm] of [[-1, NSU, "s"], [1, NFW, "d"]]) {
    const F = { o: [xp, BM.y, ZP], a: [0, sg, 0], u: XD, v: ZD3 };
    disc(`${own}.port${nm}`, F, 100, 130 - d.ft, d.ro * 1.25, { tone: "mid" }, { owner: own, cls: "cc-pump" });
    disc(`${own}.pfl${nm}`, F, 130 - d.ft, 130, d.fl, { tone: "mid" }, { owner: own, cls: "cc-pump" });
  }
  disc(`${own}.sleeve`, Fp, z0 + 270, z0 + 650, 72, { tone: "mid" }, { owner: own, cls: "cc-ss" });
  for (let q = 0; q < 4; q++) { const t = PI / 4 + (q * PI) / 2; disc(`${own}.rod${q}`, FZ(xp + 92 * Math.cos(t), BM.y + 92 * Math.sin(t), 0), z0 + 270, z0 + 668, 6, { tone: "mid" }, { owner: own, cls: "cc-ss", n: 10 }); }
  turned(`${own}.top`, Fp, [[z0 + 650, 104], [z0 + 668, 104], [z0 + 690, 88], [z0 + 720, 88]], { tone: "mid" }, { owner: own, cls: "cc-pump" });
  const win = (() => { const a = Math.atan2(HV[1], HV[0]), pts = []; for (let q = 0; q <= 6; q++) { const t = a - 0.5 + q / 6; pts.push([xp + 86 * Math.cos(t), BM.y + 86 * Math.sin(t), z0 + 740]); } for (let q = 6; q >= 0; q--) { const t = a - 0.5 + q / 6; pts.push([xp + 86 * Math.cos(t), BM.y + 86 * Math.sin(t), z0 + 790]); } return pts; })();
  disc(`${own}.stool`, Fp, z0 + 720, z0 + 810, 85, { tone: "mid" }, { owner: own, cls: "cc-pump", extra: `<path class="cc-boca" d="${pth1(win.map(pr))}"/>` });
  disc(`${own}.mfl`, Fp, z0 + 810, z0 + 830, 122, { tone: "mid" }, { owner: own, cls: "cc-motor" });
  let fins = "";
  for (let q = 0; q < 28; q++) { const a = (q / 28) * TAU, n3 = [Math.cos(a), Math.sin(a), 0]; if (dot(n3, V3) > 0.12) fins += path3([[xp + 105.4 * Math.cos(a), BM.y + 105.4 * Math.sin(a), z0 + 830], [xp + 105.4 * Math.cos(a), BM.y + 105.4 * Math.sin(a), z0 + 1140]]); }
  disc(`${own}.motor`, Fp, z0 + 830, z0 + 1140, 105, { tone: "mid" }, { owner: own, cls: "cc-motor", extra: Ln(fins, { tone: "faint" }) });
  disc(`${own}.cowl`, Fp, z0 + 1140, z0 + 1190, 98, { tone: "mid" }, { owner: own, cls: "cc-motor", extra: Dots(G.dotsOf(Fp, z0 + 1190, 55, 10, P, { all: true }), { size: 0.45 }) });
  const hv = Math.atan2(HV[1], HV[0]) / D2R, Fb = { o: [xp, BM.y, 0], a: [Math.cos(hv * D2R), Math.sin(hv * D2R), 0], u: [-Math.sin(hv * D2R), Math.cos(hv * D2R), 0], v: ZD3 };
  fp(`${own}.tbox`, Fb, rect(-45, 45, z0 + 960, z0 + 1060), 98, 148, { tone: "mid" }, { owner: own, cls: "cc-motor" });
  if (i === 1) ANCH.BOMBAS = [xp + 105 * HV[0], BM.y + 105 * HV[1], z0 + 980];
  // la succión: del colector, una válvula de bola
  inline(`${own}.sv`, { o: [xp, 0, ZP], a: YD, u: XD, v: ZD3 }, YSU + entry(NSU.ro * 1.55, NSU.ro), [{ k: "pipe", d: NSU, L: YPS - NSU.ft * 2 - 150 - (YSU + entry(NSU.ro * 1.55, NSU.ro)) }, { k: "flange", d: NSU }, { k: "ball", d: NSU, L: 150, n: "v", lever: 190, back: true }, { k: "flange", d: NSU, bolts: false }], `${own}.sv`, ZD3);
  // la descarga: retención y válvula, y sube al colector
  const r = inline(`${own}.dv`, { o: [xp, 0, ZP], a: YD, u: XD, v: ZD3 }, YPD, [{ k: "flange", d: NFW, bolts: false }, { k: "check", d: NFW, L: 110, n: "check" }, { k: "flange", d: NFW }, { k: "pipe", d: NFW, L: 40 }], `${own}.dv`, ZD3);
  const yd = r.s + entry(NFW.ro * 1.55, NFW.ro);
  ball(`${own}.del`, [xp, yd, ZP], NFW.ro * 1.55, { tone: "mid" }, { owner: `${own}.del`, cls: "cc-cast", bores: [{ dir: [0, -1, 0], r: NFW.ro }, { dir: ZD3, r: NFW.ro }] });
  const r2 = inline(`${own}.dv2`, FZ(xp, yd, 0), ZP + entry(NFW.ro * 1.55, NFW.ro), [{ k: "pipe", d: NFW, L: 160 }, { k: "flange", d: NFW }, { k: "ball", d: NFW, L: 130, n: "v", lever: 160 }, { k: "flange", d: NFW, bolts: false }], `${own}.dv2`, YD);
  DIS.push([xp, yd, r2.s]);
  if (i === 1) { ANCH.RETENCION_B = r.at.check; ANCH.VALV_B = r2.at.v; }
});

{
  // el colector de la succión, con la bajada del fondo del tanque; el de la descarga y la línea a la caldera
  const xs = TK.x, zt = TK.z - RT - 140, rb = NSU.ro * 1.55;
  tkNozzle("suc.nz", xs, TK.y, NSU.ro + 3, zt, "tk", -1);
  disc("suc.fl", FZ(xs, TK.y, 0), zt - NSU.ft, zt, NSU.fl, { tone: "mid" }, { owner: "tk", cls: "cc-cast" });
  disc("suc.fl2", FZ(xs, TK.y, 0), zt - 2 * NSU.ft, zt - NSU.ft, NSU.fl, { tone: "mid" }, { owner: "suc", cls: "cc-cast" });
  run("suc", [[xs, TK.y, zt - 2 * NSU.ft], [xs, TK.y, 2150], [xs, YSU, 2150], [xs, YSU, ZP + entry(rb, NSU.ro)]], NSU, { owner: "suc" });
  ball("suc.tee", [xs, YSU, ZP], rb, { tone: "mid" }, { owner: "suc.tee", cls: "cc-cast", bores: [{ dir: ZD3, r: NSU.ro }, { dir: XD, r: NSU.ro }] });
  BM.x.forEach((xp, i) => {
    const sg = Math.sign(xp - xs);
    ball(`suc.el${i}`, [xp, YSU, ZP], rb, { tone: "mid" }, { owner: `suc.el${i}`, cls: "cc-cast", bores: [{ dir: [-sg, 0, 0], r: NSU.ro }, { dir: YD, r: NSU.ro }] });
    const a = Math.min(xs, xp) + entry(rb, NSU.ro), b = Math.max(xs, xp) - entry(rb, NSU.ro);
    disc(`suc.m${i}`, FXL(YSU, ZP), a, b, NSU.ro, { tone: "mid" }, { owner: `suc.m${i}`, cls: "cc-pipe" });
  });
  ANCH.SUCCION = [xs + NSU.ro * HV[0], (TK.y + YSU) / 2, 2150 + NSU.ro];
  // la descarga: cada bomba sube a su codo o su te en el colector, que sigue a la línea de alimentación
  const zH = 1500, rbF = NFW.ro * 1.55, yH = DIS[0][1], xE = XLG[1] + 220;
  DIS.forEach(([xp, yd, z0], i) => disc(`dis.up${i}`, FZ(xp, yd, 0), z0, zH - entry(rbF, NFW.ro), NFW.ro, { tone: "mid" }, { owner: `dis.up${i}`, cls: "cc-pipe" }));
  const xT = DIS[1][0] + entry(rbF, NFW.ro);
  disc("dis.h", FXL(yH, zH), DIS[0][0] + entry(rbF, NFW.ro), DIS[1][0] - entry(rbF, NFW.ro), NFW.ro, { tone: "mid" }, { owner: "dis.h", cls: "cc-pipe" });
  run("fw.line", [[xT, yH, zH], [xE, yH, zH], [xE, FWY, zH], [xE, FWY, FWZ], [FW_END[0][0], FWY, FWZ], [FW_END[0][0], FWY, FW_END[0][2]], [FW_END[0][0], FW_END[0][1], FW_END[0][2]]], NFW, { owner: "fw.line" });
  // el primer codo del colector recibe la bajada de la bomba A; en la B, una te
  ball("dis.tee", [DIS[1][0], yH, zH], rbF, { tone: "mid" }, { owner: "dis.tee", cls: "cc-cast", bores: [{ dir: [0, 0, -1], r: NFW.ro }, { dir: XD, r: NFW.ro }, { dir: [-1, 0, 0], r: NFW.ro }] });
  ball("dis.el0", [DIS[0][0], yH, zH], rbF, { tone: "mid" }, { owner: "dis.el0", cls: "cc-cast", bores: [{ dir: [0, 0, -1], r: NFW.ro }, { dir: XD, r: NFW.ro }] });
  ANCH.ALIMENTACION = [-600, FWY + NFW.ro * HV[1], FWZ + NFW.ro];
  ANCH.COLECTOR = [(DIS[1][0] + xE) / 2, yH, zH + NFW.ro];
  // los soportes de la línea, en el piso
  [-1800, 0].forEach((x, i) => {
    box(`stand.fsup${i}.base`, [x - 80, FWY - 80, 0], [x + 80, FWY + 80, 12], { tone: "mid" }, { cls: "cc-paint", r: 3 });
    box(`stand.fsup${i}`, [x - 30, FWY - 30, 12], [x + 30, FWY + 30, FWZ - NFW.ro - 8], { tone: "mid" }, { cls: "cc-paint", r: 2 });
    box(`stand.fsup${i}.cuna`, [x - 50, FWY - 45, FWZ - NFW.ro - 8], [x + 50, FWY + 45, FWZ - NFW.ro], { tone: "mid" }, { cls: "cc-paint", r: 2 });
  });
}

/* ====================================================================
   14 · el tanque de purga: el recipiente sobre tres patas, la purga de fondo con su válvula de purga rápida, la
   continua desde arriba con su sensor y su válvula automática, el venteo (cortado), el agua de enfriamiento con su
   válvula autorreguladora y la salida al drenaje
   ==================================================================== */
const PU = CC.purga, NBD = DN[32], RPU = PU.r + 6, ZP0 = PU.z0 + 90, ZP1 = ZP0 + PU.h, FPU = FZ(PU.x, PU.y, 0), PUHOST = A.disc(FPU, ZP0, ZP1, RPU);
{
  for (let q = 0; q < 3; q++) {
    const t = PI / 6 + (q * TAU) / 3, x = PU.x + (RPU + 30) * Math.cos(t), y = PU.y + (RPU + 30) * Math.sin(t);
    const dir = [Math.cos(t), Math.sin(t), 0], Fl = { o: [x, y, 0], a: ZD3, u: dir, v: [-dir[1], dir[0], 0] };
    box(`stand.bdleg${q}.base`, [x - 60, y - 60, 0], [x + 60, y + 60, 12], { tone: "mid" }, { cls: "cc-paint", r: 3 });
    fp(`stand.bdleg${q}`, Fl, rect(-30, 30, -30, 30), 12, ZP0 + 200, { tone: "mid" }, { cls: "cc-paint" });
  }
  const hD = 90, prof = [[ZP0 - hD, 0], [ZP0 - hD * 0.85, RPU * 0.55, 1], [ZP0 - hD * 0.5, RPU * 0.88, 1], [ZP0, RPU], [ZP1, RPU], [ZP1 + hD * 0.5, RPU * 0.88, 1], [ZP1 + hD * 0.85, RPU * 0.55, 1], [ZP1 + hD, 0]];
  turned("bdv", FPU, prof, { tone: "mid" }, { owner: "bdv", cls: "cc-paint", extra: Ln(path3(arcPts(RPU + 0.5, (ZP0 + ZP1) / 2, fS - TAU, fSL, 40, PU.x, PU.y)), { tone: "faint" }) });
  ANCH.PURGA_TANQUE = [PU.x + RPU * HV[0], PU.y + RPU * HV[1], ZP0 + 700];
  // el venteo de 3 in, que sale del techo (cortado)
  disc("bdv.vent", FPU, ZP1 + hD - 4, 3000, DN[80].ro, { tone: "mid" }, { owner: "bdv.vent", cls: "cc-pipe", extra: `<path class="cc-boca" d="${pth1(arcPts(DN[80].ri, 3000.5, 0, TAU, 24, PU.x, PU.y).slice(0, -1).map(pr))}"/>` });
  ANCH.VENTEO_PURGA = [PU.x + DN[80].ro * HV[0], PU.y + DN[80].ro * HV[1], 2700];
}
// una boquilla radial del tanque de purga, hacia el ángulo deg, en z; devuelve la cara de su brida
function bdNozzle(name, z, d, deg, L = 90) {
  const dir = [Math.cos(deg * D2R), Math.sin(deg * D2R), 0], u = [-dir[1], dir[0], 0];
  const F = { o: [PU.x, PU.y, z], a: dir, u, v: ZD3 };
  saddle(name, F, d.ro + 3, (t) => G.saddleStart(RPU, d.ro + 3, t), RPU + L, { tone: "mid" }, { owner: "bdv", cls: "cc-pipe", hosts: [PUHOST] });
  disc(name + ".fl", F, RPU + L, RPU + L + d.ft, d.fl, { tone: "mid" }, { owner: "bdv", cls: "cc-cast" });
  disc(name + ".fl2", F, RPU + L + d.ft, RPU + L + 2 * d.ft, d.fl, { tone: "mid" }, { owner: name + ".l", cls: "cc-cast" });
  return add([PU.x, PU.y, z], mul(dir, RPU + L + 2 * d.ft));
}
{
  // la purga de fondo: boquilla bajo la carcasa, cerca de atrás, baja, sale hacia +y por debajo y va al tanque
  const x = -1350, y = -60, zR = 430, a = NBD.ro + 3, rb = NBD.ro * 1.55;
  const zFace = zR + entry(rb, NBD.ro);
  saddle("bd.nz", { o: [x, y, ZA], a: [0, 0, -1], u: YD, v: XD }, a, (t) => Math.sqrt(Math.max(0, RC * RC - (y + a * Math.cos(t)) ** 2)), ZA - zFace, { tone: "mid" }, { owner: "shell", cls: "cc-pipe", hosts: [SHELL_IN] });
  const yL = PU.y, inA = bdNozzle("bd.in", 800, NBD, 0);
  const xq = -1650;
  run("bd.a", [[x, y, zFace + 0.02], [x, y, zR], [x, yL, zR], [xq, yL, zR]], NBD, { owner: "bd.a", capEnds: ["none", "auto"] });
  const r = inline("bd", FXL(yL, zR), 0, [], "bd");
  const rq = inline("bd.q", { o: [0, yL, zR], a: [-1, 0, 0], u: YD, v: ZD3 }, -xq, [{ k: "flange", d: NBD }, { k: "quick", d: NBD, L: 140, n: "v", lever: 260, back: true }, { k: "flange", d: NBD }], "bd.q", ZD3);
  run("bd.b", [[-rq.s, yL, zR], [inA[0] + 90, yL, zR], [inA[0] + 90, yL, 800], [inA[0], yL, 800]], NBD, { owner: "bd.b" });
  ANCH.PURGA_FONDO = rq.at.v;
}
{
  // la purga continua: de la toma de arriba, la válvula de corte, el codo, hacia atrás, el sensor de sólidos y la
  // válvula automática; corre por encima de la caja de humos y baja al tanque de purga
  const x = XTDS, y = YTOP, own = "tds";
  const r = inline("tds", FZ(x, y, 0), ZN, [{ k: "flange", d: NTD }, { k: "ball", d: NTD, L: 80, n: "v", lever: 90 }, { k: "flange", d: NTD }, { k: "pipe", d: NTD, L: 40 }], own, XD);
  const zL = r.s + entry(NTD.ro * 1.55, NTD.ro), yB = -450;
  run("tds.a", [[x, y, r.s], [x, y, zL], [x, yB, zL], [x - 60, yB, zL]], NTD, { owner: "tds.a" });
  const r2 = inline("tds.s", { o: [0, yB, zL], a: [-1, 0, 0], u: YD, v: ZD3 }, -(x - 60), [{ k: "flange", d: NTD }, { k: "cap", r: 34, L: 70, n: "sensor" }, { k: "flange", d: NTD }, { k: "pipe", d: NTD, L: 40 }, { k: "flange", d: NTD }, { k: "regulator", d: NTD, L: 100, n: "auto", dome: 55 }, { k: "flange", d: NTD }], "tds.s", ZD3);
  const sens = [x - 60 - NTD.ft - 35, yB, zL];
  disc("tds.probe", FZ(sens[0], yB, 0), zL + 34, zL + 90, 16, { tone: "mid" }, { owner: "tds.s", cls: "cc-coil", n: 14 });
  const inT = bdNozzle("tds.in", 1150, NTD, -90);
  run("tds.b", [[-r2.s, yB, zL], [PU.x, yB, zL], [PU.x, yB, 1150], [PU.x, inT[1], 1150]], NTD, { owner: "tds.b" });
  ANCH.PURGA_CONT = r2.at.auto; ANCH.SENSOR_TDS = [sens[0], yB, zL + 90];
}
{
  // el agua de enfriamiento: de la red (cortada), por la válvula autorreguladora, entra arriba; la salida va al drenaje
  const inC = bdNozzle("cw.in", 1300, NTD, 180), x0 = inC[0];
  const r = inline("cw", { o: [0, PU.y, 1300], a: [-1, 0, 0], u: YD, v: ZD3 }, -x0, [{ k: "pipe", d: NTD, L: 40 }, { k: "flange", d: NTD }, { k: "regulator", d: NTD, L: 100, n: "tcv", dome: 55 }, { k: "flange", d: NTD }, { k: "pipe", d: NTD, L: 160 }], "cw", ZD3);
  ANCH.ENFRIAMIENTO = r.at.tcv;
  const out = bdNozzle("bdo", 930, DN[50], 90);
  const zD = 300;
  run("bdo", [out, [PU.x, out[1] + 60, 930], [PU.x, out[1] + 60, zD + 90]], DN[50], { owner: "bdo" });
  const yy = out[1] + 60, Ft2 = FZ(PU.x, yy, 0);
  turned("bdo.tundish", Ft2, [[zD - 50, 32], [zD - 5, 32], [zD + 70, 78], [zD + 90, 80]], { tone: "mid" }, { owner: "bdo.tun", cls: "cc-ss", extra: `<path class="cc-boca" d="${pth1(arcPts(72, zD + 90.3, 0, TAU, 36, PU.x, yy).slice(0, -1).map(pr))}"/>` + Ln(path3(arcPts(72, zD + 90.4, 0, TAU, 36, PU.x, yy)), { tone: "lo" }) });
  disc("bdo.tdrain", Ft2, 14, zD - 50, 32, { tone: "mid" }, { owner: "bdo.tun", cls: "cc-ss" });
  box("stand.drain3", [PU.x - 130, yy - 130, 0], [PU.x + 130, yy + 130, 14], { tone: "mid" }, { cls: "cc-cast", r: 4 });
  ANCH.DRENAJE = [PU.x, yy, zD + 70];
}

/* ====================================================================
   15 · el ablandador con su tanque de salmuera, la reposición ablandada que sube a V-301 por su válvula de nivel; el
   hidrolato que llega del florentino; el tanque de dosificación con su bomba
   ==================================================================== */
{
  const AB = CC.abl, SA = CC.salm, own = "abl", Fa = FZ(AB.x, AB.y, 0), z0 = 60, z1 = z0 + AB.h;
  box("stand.abl", [AB.x - 230, AB.y - 230, 0], [AB.x + 230, AB.y + 230, z0], { tone: "mid" }, { cls: "cc-pe", r: 30 });
  turned("abl", Fa, [[z0, AB.r * 0.9], [z0 + 40, AB.r, 1], [z1 - 60, AB.r, 1], [z1 - 20, AB.r * 0.8, 1], [z1, AB.r * 0.45]], { tone: "mid" }, { owner: own, cls: "cc-pe", extra: Ln([z0 + 500, z0 + 1000].map((z) => path3(arcPts(AB.r + 0.5, z, fS - TAU, fSL, 30, AB.x, AB.y))).join(""), { tone: "faint" }) });
  // la válvula de cabeza: el cuerpo, la caja del programador con su carátula
  box("abl.valve", [AB.x - 90, AB.y - 80, z1], [AB.x + 90, AB.y + 80, z1 + 150], { tone: "mid" }, { owner: own, cls: "cc-coil", r: 10 });
  const Fd = G.frameAlong([AB.x + 10, AB.y + 80, z1 + 85], HV);
  box("abl.timer", [AB.x - 70, AB.y - 60, z1 + 150], [AB.x + 70, AB.y + 60, z1 + 260], { tone: "mid" }, { owner: own, cls: "cc-coil", r: 14 });
  ANCH.ABLANDADOR = [AB.x + AB.r * HV[0], AB.y + AB.r * HV[1], 900];
  ANCH.VALV_ABL = [AB.x, AB.y + 60, z1 + 260];
  // el tanque de salmuera con su tapa y la línea a la válvula
  const Fs = FZ(SA.x, SA.y, 0);
  turned("salm", Fs, [[0, SA.r], [SA.h, SA.r]], { tone: "mid" }, { owner: "salm", cls: "cc-pe", ground: true });
  disc("salm.lid", Fs, SA.h, SA.h + 30, SA.r + 10, { tone: "mid" }, { owner: "salm", cls: "cc-pe" });
  ANCH.SALMUERA = [SA.x + SA.r * HV[0], SA.y + SA.r * HV[1], 500];
  run("brine", [[SA.x + 120, SA.y - 60, SA.h + 30], [SA.x + 120, SA.y - 60, z1 + 50], [SA.x + 120, AB.y + 30, z1 + 50], [AB.x - 90, AB.y + 30, z1 + 50]], N15, { owner: "brine", capEnds: ["auto", "auto"] });
  // la reposición: sale de la válvula hacia +x, sube, va por la válvula de nivel y entra a V-301 por su costado de +y
  const zR = 4300, inM = daNozzle("mk.nz", zR, N25, 90, 110);
  const yR = inM[1], x0 = AB.x + 90;
  const yM = yR + 400;
  run("mk.a", [[x0, AB.y, z1 + 75], [x0 + 150, AB.y, z1 + 75], [x0 + 150, AB.y, zR], [x0 + 150, yM, zR], [XDA - 700, yM, zR]], N25, { owner: "mk.a" });
  const r = inline("mk", FXL(yM, zR), XDA - 700, [{ k: "flange", d: N25 }, { k: "regulator", d: N25, L: 140, n: "lcv", dome: 80 }, { k: "flange", d: N25 }], "mk", ZD3);
  run("mk.b", [[r.s, yM, zR], [XDA, yM, zR], [XDA, yR, zR]], N25, { owner: "mk.b" });
  ANCH.REPOSICION = r.at.lcv;
  // el agua cruda que llega a la válvula (cortada)
  disc("raw", FXL(AB.y, z1 + 75), AB.x - 300, AB.x - 90, N25.ro, { tone: "mid" }, { owner: "raw", cls: "cc-pipe", extra: `<path class="cc-boca" d="${pth1(arcX(N25.ri, AB.x - 300.5, 0, TAU, 16, AB.y, z1 + 75).slice(0, -1).map(pr))}"/>` });
  // el hidrolato: entra por el costado de −x de V-301 (la línea, cortada, viene del florentino)
  const inH = daNozzle("hid.nz", 4520, NFW, 180, 110);
  disc("hid", FXL(YDA, 4520), -6000, inH[0], NFW.ro, { tone: "mid" }, { owner: "hid", cls: "cc-pipe", extra: `<path class="cc-boca" d="${pth1(arcX(NFW.ri, -6000.5, 0, TAU, 16, YDA, 4520).slice(0, -1).map(pr))}"/>` });
  ANCH.HIDROLATO = [-5400, YDA + NFW.ro * HV[1], 4520 + NFW.ro];
}
{
  // el tanque de dosificación de químicos y su bomba dosificadora, que inyecta en la línea de alimentación
  const DO = CC.dos, Fq = FZ(DO.x, DO.y, 0);
  turned("dos", Fq, [[0, DO.r - 10], [20, DO.r, 1], [DO.h, DO.r]], { tone: "mid" }, { owner: "dos", cls: "cc-pe", ground: true, extra: Ln([200, 400, 600].map((z) => path3([[DO.x + (DO.r + 0.5) * HV[0], DO.y + (DO.r + 0.5) * HV[1], z], [DO.x + (DO.r + 0.5) * HV[0] + 40 * HV[1], DO.y + (DO.r + 0.5) * HV[1] - 40 * HV[0], z]])).join(""), { tone: "lo", free: true }) });
  disc("dos.lid", Fq, DO.h, DO.h + 25, DO.r + 8, { tone: "mid" }, { owner: "dos", cls: "cc-pe" });
  // la bomba: el motor horizontal y el cabezal de la membrana, sobre la tapa
  const zb = DO.h + 25;
  box("dos.pbase", [DO.x - 90, DO.y - 70, zb], [DO.x + 90, DO.y + 70, zb + 30], { tone: "mid" }, { owner: "dos", cls: "cc-coil", r: 5 });
  disc("dos.motor", FXL(DO.y, zb + 100), DO.x - 110, DO.x + 40, 62, { tone: "mid" }, { owner: "dos", cls: "cc-motor" });
  box("dos.mfoot", [DO.x - 90, DO.y - 40, zb + 30], [DO.x + 30, DO.y + 40, zb + 42], { tone: "mid" }, { owner: "dos", cls: "cc-motor", r: 3 });
  disc("dos.head", FXL(DO.y, zb + 100), DO.x + 40, DO.x + 100, 70, { tone: "mid" }, { owner: "dos", cls: "cc-coil" });
  ANCH.DOSIFICACION = [DO.x + DO.r * HV[0], DO.y + DO.r * HV[1], 450];
  ANCH.BOMBA_DOS = [DO.x + 70, DO.y + 70 * HV[1], zb + 170];
  // la inyección: del cabezal sube, va a lo largo de x y entra por arriba a la línea de alimentación
  const xI = CC.tk.x + 650 + 220, zH = 1500, Fh = FYL(xI, zH);
  const yI = 1000;
  saddle("dos.quill", { o: [xI, yI, zH], a: [0, 0, 1], u: YD, v: XD }, N15.ro, (t) => G.saddleStart(NFW.ro, N15.ro, t), NFW.ro + 40, { tone: "mid" }, { owner: "fw.line", cls: "cc-pipe", hosts: [A.disc(Fh, -3000, 3000, NFW.ro)] });
  run("dos.l", [[DO.x + 100, DO.y, zb + 100], [DO.x + 160, DO.y, zb + 100], [DO.x + 160, DO.y, zH + 200], [DO.x + 160, yI, zH + 200], [xI, yI, zH + 200], [xI, yI, zH + NFW.ro + 40]], N15, { owner: "dos.l" });
  ANCH.INYECCION = [xI, yI, zH + NFW.ro + 40];
}


/* ====================================================================
   16 · las flechas: los humos por los tres pasos (en el plano del corte), el vapor que sale a la batería y el
   hidrolato que llega; blancas con borde
   ==================================================================== */
function arrowOf(ctl, { w = 4.4, h = 8, r = 10 } = {}) {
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
  return { mid: pts[Math.floor(pts.length / 2)], svg: `<path class="cc-flujo-o" d="${line}"/><path class="cc-flujo" d="${line}"/><path class="cc-flujo-p" d="${head}"/>`, shapes: [A.tube(pts, r), A.ball(pts[pts.length - 1], w / G.scaleOf(P))] };
}
function arrow(name, ctl, opts = {}) { const f = arrowOf(ctl, opts); put(name, f.mid, f.svg, f.shapes); }
{
  const ya = 14;
  // el primer paso, por el hogar; la vuelta en la cámara; el segundo paso, de vuelta al frente; el tercero, atrás
  arrow("humo.1", [[1000, ya, HZ + 10], [100, ya, HZ + 10], [-900, ya, HZ + 10]]);
  arrow("humo.2", [[-1080, ya, HZ - 40], [-1300, ya, CZ - 40], [-1250, ya, ZA + 150], [-950, ya, ZA + 160], [-500, ya, ZA + 165], [1000, ya, ZA + 165]]);
  arrow("humo.3", [[1000, ya, ZA + 330], [-200, ya, ZA + 330], [-1450, ya, ZA + 330]]);
  arrow("humo.4", [[XCH, 0, CC.chim.z1 + 30], [XCH, 0, CC.chim.z1 + 330]]);
  ANCH.HUMOS = [0, ya, ZA + 330];
  // el vapor que va a la batería, sobre la línea
  const s1 = sAt(3700), s2 = sAt(4150);
  arrow("vapor.sale", [add(MAIN_PT(s1), [0, 0, NV.ro + 70]), add(MAIN_PT(s2), [0, 0, NV.ro + 70])]);
  // el hidrolato que llega a V-301
  arrow("hid.llega", [[-5850, YDA, 4520 + NFW.ro + 60], [-5450, YDA, 4520 + NFW.ro + 60]]);
}

//__PARTES__

/* ---------- la persona de referencia: 1,75 m, de pie junto al quemador (../persona.mjs) ---------- */
{
  const PS = process.env.CC_PER ? Object.fromEntries(["x", "y", "rumbo"].map((kk, i) => [kk, Number(process.env.CC_PER.split(",")[i])])) : CC.persona;
  const per = personaDePie({ P, pie: [PS.x, PS.y, 0], rumbo: PS.rumbo, mm: 1, adelante: "izq" });
  per.shapes.forEach(record);
  put("persona", per.ref, per.svg, per.shapes);
  ANCH.PERSONA = per.anclas.PECHO;
}

/* ---------- orden y salida ---------- */
if (process.env.CC_ITEM) {
  for (const nm of process.env.CC_ITEM.split(",")) {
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
if (!FAST) A.settle(R_, PA, { step: STEP });
if (!FAST) console.log("orden:", ((Date.now() - t0) / 1000).toFixed(1), "s");
if (!FAST && process.env.CC_PAIRS) {
  const names = process.env.CC_PAIRS.split(","), its = R_.settled.items;
  for (const pp of R_.settled.overlaps.pairs) {
    const a = its[pp.a].name, b = its[pp.b].name;
    if (names.includes(a) || names.includes(b)) console.log(a, "|", b, JSON.stringify(pp.front.map((f) => f && { area: f.area && +f.area.toFixed(2), at: f.at && f.at.map((v) => +v.toFixed(1)) })));
  }
}
R_.items.sort((a, b) => a.key - b.key);
const shades = (p, f, t, s0, s1, s2, s3) => `--anatomy-paper:${p};--anatomy-face:${f};--anatomy-top:${t};--anatomy-shade-0:${s0};--anatomy-shade-1:${s1};--anatomy-shade-2:${s2};--anatomy-shade-3:${s3}`;
const ACERO = shades("#eef0f2", "#eef0f2", "#f7f8f9", "#c9ced3", "#d6dade", "#e1e4e7", "#eceef0");
const FUND = shades("#dfe2e5", "#dfe2e5", "#e9ebed", "#c1c6cb", "#cacfd3", "#d3d7da", "#dadde0");
const PINT = shades("#e4e8ea", "#e4e8ea", "#edf0f1", "#c7cdd1", "#d0d5d8", "#d8dcdf", "#dfe2e4");
const CUT = shades("#c9ced3", "#c9ced3", "#c9ced3", "#c9ced3", "#c9ced3", "#c9ced3", "#c9ced3");
const CSS = `.cc-ss{${ACERO}}.cc-pipe{${ACERO}}.cc-clad{${ACERO}}.cc-tubo{${ACERO}}.cc-glass{${shades("#f1f6fa", "#f1f6fa", "#f7fbfd", "#dfe9f1", "#e6eef4", "#ecf2f7", "#f1f6fa")}}
.cc-cast{${FUND}}.cc-lever{${FUND}}.cc-line{${FUND}}
.cc-paint{${PINT}}.cc-motor{${PINT}}.cc-pump{${PINT}}.cc-burn{${PINT}}.cc-pe{${PINT}}
.cc-cut{${CUT}}.cc-lana-cut{${shades("#dccf7e", "#dccf7e", "#dccf7e", "#dccf7e", "#dccf7e", "#dccf7e", "#dccf7e")}}
.cc-conc{${shades("#e8e6e1", "#e8e6e1", "#efede9", "#d2cfc8", "#d9d6d0", "#dfddd7", "#e4e2dc")}}
.cc-yel{${shades("#f3e9a6", "#f3e9a6", "#f8f1c4", "#dccf7e", "#e4d88d", "#ebe09a", "#efe5a1")}}
.cc-rub{${shades("#5d666e", "#5d666e", "#6b747c", "#3e464d", "#475057", "#505960", "#576067")}}
.cc-boca{fill:#525c64;stroke:none}.cc-bore{fill:#aeb8c2;stroke:none}
.cc-agua-cara{fill:#bcd0e6;fill-opacity:.45}.cc-agua-sup{fill:#bcd0e6;fill-opacity:.32}
.cc-agua .iso-line[data-tone="lo"]{stroke:#8fb0cf}
.cc-llama{fill:#e9a57e;fill-opacity:.85;stroke:#c2410c;stroke-width:.6px}.cc-llama-n{fill:#f6d9c8;stroke:none}
.cc-flujo-o{fill:none;stroke:#525c64;stroke-width:3.4px;stroke-linecap:round;stroke-linejoin:round}
.cc-flujo{fill:none;stroke:#ffffff;stroke-width:1.6px;stroke-linecap:round;stroke-linejoin:round}
.cc-flujo-p{fill:#ffffff;stroke:#525c64;stroke-width:1px;stroke-linejoin:round}
.cc-dial{fill:#ffffff;stroke:none}.cc-visor{fill:#bcd0e6;stroke:none}.cc-coil{${PINT}}
.cc-mando{${shades("#f3e9a6", "#f3e9a6", "#f8f1c4", "#dccf7e", "#e4d88d", "#ebe09a", "#efe5a1")}}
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
const svg = k.figureSvg({ width: W, height: H, label: "Casa de calderas con la caldera abierta", body: [`<style>${CSS}</style><defs>${DEFS.join("")}</defs><g class="cc-items">${groupsSvg.join("")}</g>`] });
const OUT = join(HERE, "out");
mkdirSync(OUT, { recursive: true });
const svgOut = compact(svg);
writeFileSync(join(OUT, "fig.svg"), svgOut);
writeFileSync(join(OUT, "fig.css"), k.ISO_CSS);
writeFileSync(join(HERE, "preview.html"), k.pageHtml({ title: "Casa de calderas", theme: "light", width: 1400, body: `<div class="iso-stage">${svgOut}</div>`, script: "" }));
console.log("items", R_.items.length, "scale", G.scaleOf(P).toFixed(4), "svg", Math.round(svgOut.length / 1024), "KB");
writeFileSync(join(OUT, "fig_data.json"), JSON.stringify({ P, W, H, ANCLAS: ANCH }));
if (!FAST) A.auditOrExit(R_, PA, {});
