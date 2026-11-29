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

const W = 900, H = 690;
const XD = [1, 0, 0], YD = [0, 1, 0], ZD3 = [0, 0, 1];
const D2R = Math.PI / 180, PI = Math.PI, TAU = 2 * Math.PI;
const ANCH = {};                                                  // los puntos de los rótulos del libro (libro.mjs)

/* ---------- la cámara ---------- */
const EXT = [];
const ext = (...pts) => EXT.push(...pts);
for (const x of [CC.losa.x0, CC.losa.x1]) for (const y of [CC.losa.y0, CC.losa.y1]) ext([x, y, 0]);
ext([CC.rear.x0 - 300, 0, CC.chim.z1 + 50], [CC.rear.x0, 0, CC.chim.z1 + 50], [-4350, -1000, 5050], [-6450, 700, 0], [-6450, 700, 1200]);
ext([-6000, -1000, 4600], [-6000, 150, 4300], [CC.linea.x1 + 20, CC.cab.y, CC.linea.z + 120], [CC.linea.x1, CC.cab.y, 300], [3200, 1700, 0], [-3700, 1950, 0]);
ext([CC.persona.x, CC.persona.y, 0], [CC.persona.x, CC.persona.y, 1800]);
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

//__PARTES__
