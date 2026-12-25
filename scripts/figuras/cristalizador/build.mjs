/* ====================================================================
   El cristalizador de circulación forzada V-704 en isométrico (skill anatomy), con la persona de referencia de 1,75 m.
   - El cuerpo va cortado por el plano vertical de su eje que mira de frente al lector: se quita la mitad de adelante de
     la cabeza, el cilindro, el faldón y el cono hasta la brida de abajo. Adentro del faldón, la suspensión gira con sus
     cristales y hierve en la superficie; entre el faldón y la pared queda el anillo quieto por donde sube el licor claro
     con los cristales más pequeños, hasta su boquilla. La suspensión entra tangente al faldón y sale por el cono, por el
     rompevórtice.
   - La tubería de circulación baja a la bomba axial, que va en el codo (con el tramo del impulsor abierto), y la bomba
     manda la suspensión por la junta de expansión y los tubos del calentador (con una ventana en la coraza) de vuelta al
     cuerpo. Afuera, la estructura, las boquillas del producto, de la salmuera, de los finos y del vapor.
   - Con --detalle, el círculo que amplía el borde de abajo del faldón: los cristales gruesos caen y los finos suben con
     el licor.
   Uso: node build.mjs [--audit] [--fast] [--detalle]
   Escribe out/fig.svg, out/fig.css, out/fig_data.json (cámara y puntos de los rótulos) y preview.html; con --detalle,
   out/detalle.svg, out/detalle_data.json y out/preview-detalle.html.
   Unidades: 1 = 1 mm (el audit, en centímetros). Medidas en geo.mjs.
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
const X = await import(join(HERE, "../evaporador-taste/xprism.mjs"));
const { personaDePie, CSS_PERSONA } = await import(join(HERE, "../persona.mjs"));
const GEO = await import(join(HERE, "geo.mjs"));
const FAST = process.argv.includes("--fast"), DET = process.argv.includes("--detalle");
const STEP = Number(process.env.CZ_STEP || (DET ? 1.5 : 0.5));
const CZ = GEO.CZ, DN = GEO.DN, PL = GEO.planta(), radio = GEO.radio;
const AZ = CZ.AZ, EL = CZ.EL;

const ZD3 = [0, 0, 1];
const D2R = Math.PI / 180, PI = Math.PI, TAU = 2 * Math.PI;
const ANCH = {};                                                  // los puntos de los rótulos del libro (libro.mjs)
const add = G.add3, mul = G.mul3, sub = G.sub3;

/* ---------- el marco: u a lo largo del corte, hacia la derecha; n hacia el lector ---------- */
const uE = [Math.sin(AZ * D2R), -Math.cos(AZ * D2R), 0], nE = [Math.cos(AZ * D2R), Math.sin(AZ * D2R), 0];
const eW = (u, n, z) => [u * uE[0] + n * nE[0], u * uE[1] + n * nE[1], z];
const dV = (u, n, z = 0) => [u * uE[0] + n * nE[0], u * uE[1] + n * nE[1], z];                 // una dirección (u, n, z)
const dE = (deg) => dV(Math.cos(deg * D2R), Math.sin(deg * D2R));
const ePol = (r, deg, z) => eW(r * Math.cos(deg * D2R), r * Math.sin(deg * D2R), z);
const B = CZ.cuerpo, FA = CZ.faldon, EN = CZ.entrada, BJ = CZ.baja, BM = CZ.bomba, CL = CZ.cal, ES = CZ.est, NV = CZ.nivel;
const R = B.R, RO = B.R + B.tw, D6 = DN[600];
const eu = PL.E[0], en = PL.E[1];                                 // el eje del calentador

/* ---------- la cámara ---------- */
const W = 1000, H = 1660;
const EXT = [];
for (const deg of [180, 225, 270, 315, 360]) EXT.push(ePol(RO, deg, B.z0), ePol(RO, deg, B.z1));
EXT.push(eW(CZ.vapor.u1 + 150, 0, 14430 + 700), eW(0, 0, 14990), eW(-(BM.base.q1 + 20), 500, 0), eW(-(BM.base.q1 + 20), 500, 1300));
EXT.push(eW(ES.u + 220, ES.n + 220, 0), eW(-ES.u, ES.n + 220, 0), eW(2140 + 420, -550, CZ.finos.z), eW(ES.uE, ES.n, ES.z2), eW(eu - 1000, en, CL.vapor.z));
EXT.push(eW(CZ.persona.u, CZ.persona.n + 260, 0), eW(eu, en, EN.z + 310));
const PMAIN = k.fitProjection(EXT, W, H, { pad: 14, azimuth: AZ, elevation: EL });
const DT = CZ.detalle, CDET = eW(DT.u, 0, DT.z), RDET = DT.RDET, MDET = RDET / (DT.r * PMAIN.scale), WD = 2 * RDET + 8;
const P = DET ? (() => { const Q = { origin: [0, 0], scale: PMAIN.scale * MDET, azimuth: AZ, elevation: EL }; const c = k.iso(CDET, Q); Q.origin = [WD / 2 - c[0], WD / 2 - c[1]]; return Q; })() : PMAIN;
const C = X.xCam(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const V3 = G.viewOf(P), L3 = G.lightOf(P), KS = G.scaleOf(P);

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
  if (sh.kind === "ball") { out.o = sc(sh.o); out.r = sh.r * U; if (sh.flats) out.flats = sh.flats.map(([a, b, c, d]) => [a, b, c, d * U]); }
  if (sh.kind === "tube") { out.points = sh.points.map(sc); out.radii = sh.radii.map((r) => r * U); if (sh.tips) out.tips = sh.tips.map((t) => t && sc(t)); }
  if (sh.cut) out.cut = Array.isArray(sh.cut) ? sh.cut.map(cm) : cm(sh.cut);
  CMC.set(sh, out);
  return out;
}
const PA = { ...P, scale: P.scale / U };
// en el detalle todo cuelga de piezas que quedan fuera del círculo: el apoyo lo revisa el audit de la vista entera
const R_ = A.recorder(PA, { order: [], spring: {}, ...(DET ? { ground: () => true } : {}) });
const record = (sh) => { R_.solid(cm(sh)); return sh; };
const put = (name, ref, svg, shapes = [], rest = {}) => R_.put({ piece: "frame", ride: "frame", name, at: ref.map((v) => v * U), svg, shapes: shapes.map(cm), move: [0, 0, 0], ...rest });
const wrap = (body, cls) => (cls ? `<g class="${cls}">${body}</g>` : body);
// prisma en un marco cualquiera (sección en u, v; a lo largo de a)
function fp(name, F, poly, s0, s1, style = {}, { extra = "", skip = null, cls = "", cut = null, ref = null, cap = "auto", owner, ground, rec = true } = {}) {
  const sh = A.prism(F, poly, s0, s1, { name, owner, ...(cut ? { cut } : {}), ...(ground ? { ground } : {}) });
  const shape = rec ? record(sh) : sh;
  const cu = poly.reduce((q, p) => q + p[0], 0) / poly.length, cv = poly.reduce((q, p) => q + p[1], 0) / poly.length;
  const centre = ref || G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cu)), G.mul3(F.v, cv));
  put(name, centre, X.prismSvg(C, poly, s0, s1, { F, tone: "mid", ...style, skip, cls, cap }) + extra, [shape]);
  return shape;
}
function turned(name, F, profile, style = {}, { extra = "", owner, smooth, steps, bevel = 0, cls = "", cut = null, inner = "" } = {}) {
  const opts = { bevel, ...(smooth !== undefined ? { smooth } : {}), ...(steps ? { steps } : {}) };
  const paths = G.solidOf(profile, F, P, opts);
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  const shape = record(A.solid(F, profile, { name, owner, ...(cut ? { cut } : {}) }));
  put(name, G.add3(F.o, G.mul3(F.a, mid)), wrap(S(paths, { tone: "mid", inner, ...style }) + extra, cls), [shape]);
  return shape;
}
// un cilindro corto (perno, brida, cuello): prisma de sección circular; se registra el cilindro verdadero
function disc(name, F, s0, s1, r, style = {}, { extra = "", owner, cls = "", n = 0, cut = null, ground } = {}) {
  const m = n || Math.max(16, Math.min(64, Math.round((r * G.scaleOf(P)) / 1.2)));
  const poly = Array.from({ length: m }, (_, i) => { const t = (2 * Math.PI * i) / m; return [r * Math.cos(t), r * Math.sin(t)]; });
  const shape = record(A.disc(F, Math.min(s0, s1), Math.max(s0, s1), r, { name, owner, ...(cut ? { cut } : {}), ...(ground ? { ground } : {}) }));
  put(name, G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), wrap(X.prismSvg(C, poly, Math.min(s0, s1), Math.max(s0, s1), { F, tone: "mid", ...style }), cls) + extra, [shape]);
  return shape;
}
// el primer trozo de un codo, en rodajas y cortado por la cara de la brida donde empieza (las esferas y las cuerdas de un
// tubo se saldrían por detrás de ella)
const discosDe = ({ points: q, radii }, cut) => q.slice(1).map((p, i) => { const d = sub(p, q[i]), a = G.unit3(d), u = G.unit3(G.cross3(Math.abs(a[2]) > 0.9 ? [1, 0, 0] : ZD3, a)); return A.disc({ o: q[i], a, u, v: G.cross3(a, u) }, 0, Math.hypot(...d), radii[i], { cut }); });
function tubeItems(name, route, r, { tone = "mid", maxLength = 140, gaps = [], cls = "", caps = true, breaks = [], ends = [true, true], touch, spacing = null, owner = name, limp, corte = null } = {}) {
  R_.route(name, route.map((q) => q.map((v) => v * U)), r * U, { owner, gaps: gaps.map(([a, b]) => [a * U, b * U]), ends, touch, limp, piece: "frame", move: [0, 0, 0], ride: "frame" });
  tubePieces(route, r, P, { maxLength, spacing: spacing ?? Math.max(4, Math.min(20, r * 0.5)), gaps, caps, breaks }).forEach((part, index) => {
    const svg = tubeSvg(part, { tone });
    R_.put({ piece: "frame", ride: "frame", at: part.mid.map((v) => v * U), svg: wrap(svg, cls), move: [0, 0, 0], name: `${name}:${index}`, route: name, chunk: index, shapes: (!index && corte ? discosDe(part, corte) : [A.tube(part.points, part.radii)]).map(cm) });
  });
}
// un cilindro (cuello) de radio a a lo largo de F.a, desde la superficie curva (start(ángulo) = s donde la generatriz
// toca la superficie) hasta la cara plana en s = h. Se registra como disco cortado por sus anfitriones.
function saddle(name, F, a, start, h, style = {}, { owner, cls = "", extra = "", hosts = [], ref = null } = {}) {
  const low = Math.min(...Array.from({ length: 72 }, (_, i) => start((i / 72) * TAU)));
  const body = S(G.saddleOf(F, a, start, h, P), { tone: "mid", ...style }) + extra;
  put(name, ref ?? G.add3(F.o, G.mul3(F.a, (low + h) / 2)), wrap(body, cls), [record(A.disc(F, low, h, a, { name, owner, cut: hosts }))]);
  return { F, face: G.add3(F.o, G.mul3(F.a, h)), low };
}
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/* ---------- superficies con tonos suaves ---------- */
const BAND = (s) => { const B = [0, 0.2, 0.42, 0.62]; let t = 0; while (t < B.length && s >= B[t]) t++; return t; };
const pr = (p) => C.pr(p[0], p[1], p[2]);
const r10 = (v) => { const t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ""); return t === "-0" ? "0" : t; };
const pth1 = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "Z";
function surface(P3, N3, f0, f1, nf, nu, out, keep = null) {
  const cls = (f, u) => { const n = N3(f, u); return G.dot3(n, V3) <= 1e-4 || (keep && !keep(P3(f, u))) ? -1 : BAND(G.dot3(n, L3)); };
  const fOf = (i) => f0 + ((f1 - f0) * i) / nf;
  const bands = [];
  for (let i = 0; i < nf; i++) bands.push(cls((fOf(i) + fOf(i + 1)) / 2, 0.5));
  for (let i = 0; i < nf; ) {
    let j = i; while (j + 1 < nf && bands[j + 1] === bands[i]) j++;
    if (bands[i] >= 0) {
      const pts = []; for (let q = i; q <= j + 1; q++) pts.push(P3(fOf(q), 0)); for (let q = j + 1; q >= i; q--) pts.push(P3(fOf(q), 1));
      const d = pth1(pts.map(pr)); out.by[bands[i]].push(d); out.fill.push(d);
    }
    i = j + 1;
  }
}
/* una superficie de dos curvaturas (los fondos 2:1), en franjas de f, con el borde entre dos tonos por bisección */
function surface2(P3, N3, f0, f1, nf, nu, out) {
  const cls = (f, u) => { const n = N3(f, u); return G.dot3(n, V3) <= 1e-4 ? -1 : BAND(G.dot3(n, L3)); };
  for (let i = 0; i < nf; i++) {
    const fa = f0 + ((f1 - f0) * i) / nf, fb = f0 + ((f1 - f0) * (i + 1)) / nf, fm = (fa + fb) / 2;
    const runs = [];
    for (let j = 0; j < nu; j++) { const band = cls(fm, (j + 0.5) / nu); if (!runs.length || runs[runs.length - 1].band !== band) runs.push({ band, j0: j }); }
    const edge = (f) => {
      const M = nu * 4, smp = []; for (let q = 0; q < M; q++) smp.push(cls(f, (q + 0.5) / M));
      const tr = []; for (let q = 1; q < M; q++) if (smp[q] !== smp[q - 1]) tr.push({ a: smp[q - 1], b: smp[q], q });
      const cuts = [0];
      for (let r = 1; r < runs.length; r++) {
        const j = runs[r].j0, Aa = runs[r - 1].band, Bb = runs[r].band; let best = null;
        for (const t of tr) if (t.a === Aa && t.b === Bb && (!best || Math.abs(t.q / M - j / nu) < Math.abs(best.q / M - j / nu))) best = t;
        let c = j / nu;
        if (best && Math.abs(best.q / M - j / nu) < 3 / nu) { let lo = (best.q - 0.5) / M, hi = (best.q + 0.5) / M; for (let it = 0; it < 20; it++) { const m = (lo + hi) / 2; if (cls(f, m) === Aa) lo = m; else hi = m; } c = (lo + hi) / 2; }
        cuts.push(c);
      }
      cuts.push(1); for (let r = 1; r < cuts.length; r++) cuts[r] = Math.max(cuts[r], cuts[r - 1]); return cuts;
    };
    const e0 = edge(fa), e1 = edge(fb);
    const side = (f, ua, ub) => { const pts = [P3(f, ua)]; for (let j = Math.floor(ua * nu) + 1; j / nu < ub - 1e-9; j++) if (j / nu > ua + 1e-9) pts.push(P3(f, j / nu)); pts.push(P3(f, ub)); return pts; };
    runs.forEach((run, r) => {
      if (run.band < 0) return;
      const pts = [...side(fa, e0[r], e0[r + 1]), ...side(fb, e1[r], e1[r + 1]).reverse()];
      const d = pth1(pts.map(pr)); out.by[run.band].push(d); out.fill.push(d);
    });
  }
}
function toned(build, cls = "") {
  const out = { by: [[], [], [], [], []], fill: [] };
  build(out);
  return `<g class="iso-solid${cls ? " " + cls : ""}" data-seamless="">` + out.by.slice(0, 4).map((d, i) => (d.length ? `<path class="iso-shade" data-shade="${i}" d="${d.join("")}"/>` : "")).join("") + (out.by[4].length ? `<path class="iso-top" d="${out.by[4].join("")}"/>` : "") + "</g>";
}
const DEFS = [];
// la mitad de atrás de un anillo (v ≤ 0) en un marco cuyo u va a lo largo del corte
const halfRing = (r0, r1, n = 36) => {
  const out = [];
  for (let i = 0; i <= n; i++) { const t = Math.PI + (Math.PI * i) / n; out.push([r1 * Math.cos(t), r1 * Math.sin(t)]); }
  if (r0 > 1e-6) for (let i = n; i >= 0; i--) { const t = Math.PI + (Math.PI * i) / n; out.push([r0 * Math.cos(t), r0 * Math.sin(t)]); }
  else out.push([0, 0]);
  return out.map(([u, v]) => [Math.abs(u) < 1e-9 ? 0 : u, Math.abs(v) < 1e-9 ? 0 : v]);
};

const smooth = (ctl, n = 40) => {
  const out = [];
  for (let i = 0; i < ctl.length - 1; i++) {
    const p0 = ctl[Math.max(0, i - 1)], p1 = ctl[i], p2 = ctl[i + 1], p3 = ctl[Math.min(ctl.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((q) => 0.5 * (2 * p1[q] + (-p0[q] + p2[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * t3)));
    }
  }
  out.push(ctl[ctl.length - 1]);
  return out;
};
// una flecha: la polilínea suave de los puntos de control (a, z), llevados al mundo con toW, con su punta
function arrowSvg(ctl, toW, cls, { h = 6.5, w = 3.2 } = {}) {
  const pts = smooth(ctl).map(([a, z]) => toW(a, z));
  const sc = pts.map(at), n = sc.length, b = sc[n - 1], a = sc[n - 4], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const base = [b[0] - ux * h, b[1] - uy * h];
  const keep = sc.filter((p) => (p[0] - b[0]) * ux + (p[1] - b[1]) * uy < -h + 0.5);
  const line = keep.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "L" + r10(base[0]) + " " + r10(base[1]);
  const headD = `M${r10(b[0])} ${r10(b[1])}L${r10(base[0] - uy * w)} ${r10(base[1] + ux * w)}L${r10(base[0] + uy * w)} ${r10(base[1] - ux * w)}Z`;
  return { pts, svg: `<path class="${cls}" d="${line}"/><path class="${cls}-p" d="${headD}"/>`, w };
}
function arrows(list, toW, rf, opts = {}) {
  for (const [nm, cls, ctl] of list) {
    const { pts, svg, w } = arrowSvg(ctl, toW, cls, opts);
    put(nm, pts[Math.floor(pts.length / 2)], svg, [A.tube(pts, rf), A.ball(pts[pts.length - 1], Math.max(rf, w / G.scaleOf(P)))]);
  }
}
let seed = 23;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LINEA = (d, tone = "mid") => `<path class="iso-line iso-edge" data-tone="${tone}" d="${d}"/>`;
const pthO = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("");
const arcoZ = (r, z, a0, a1, n = 72, c = [0, 0]) => Array.from({ length: n + 1 }, (_, i) => { const t = (a0 + ((a1 - a0) * i) / n) * D2R; return eW(c[0] + r * Math.cos(t), c[1] + r * Math.sin(t), z); });

/* ---------- marcos ---------- */
const FE = { o: [0, 0, 0], a: ZD3, u: uE, v: nE };                // el eje del cuerpo; halfRing (v ≤ 0) da la mitad de atrás
const FC = { o: eW(eu, en, 0), a: ZD3, u: uE, v: nE };            // el eje del calentador
const FYE = { o: [0, 0, 0], a: nE, u: uE, v: ZD3 };               // el plano del corte: sección (u, z), espesor a lo largo de n
const FH = (o, a) => ({ o, a, u: G.unit3(G.cross3(ZD3, a)), v: ZD3 });   // un eje horizontal
const DH = dV(PL.dh[0], PL.dh[1]), DM = dV(PL.d[0], PL.d[1]);     // la tubería horizontal de abajo y la entrada, hacia adentro
const qP = (q, z = BJ.z) => add(mul(DH, q), [0, 0, z]);           // a lo largo de la tubería horizontal, desde el eje del cuerpo
const FRONT_E = A.orientedBox(eW(0, 9000, 8000), [nE, uE, ZD3], [9000, 20000, 20000]);

/* ---------- las caras del corte ---------- */
const cutE = [];
const corteLR = (owner, prof, cls = "cz-cut") => { cutE.push({ owner, cls, poly: prof }, { owner, cls, poly: prof.map(([u, z]) => [-u, z]) }); };
function cortes() {
  const groups = new Map();
  for (const c of cutE) { const key = c.owner + "|" + c.cls; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(c); }
  for (const [key, list] of groups) {
    const [owner, cls] = key.split("|");
    list.forEach((c, j) => {
      const d = pth1(c.poly.map(([u, z]) => pr(eW(u, 0, z))));
      const n = c.poly.length, cu = c.poly.reduce((q, p) => q + p[0], 0) / n, cz = c.poly.reduce((q, p) => q + p[1], 0) / n;
      put(`${owner}.corte${j}`, eW(cu, 0, cz), `<g class="iso-solid ${cls}"><path class="iso-fill" d="${d}"/><path class="iso-shade" data-shade="3" d="${d}"/>${LINEA(d)}</g>`,
        [record(A.prism(FYE, c.poly, -0.6, 0, { name: `${owner}.corte${j}`, owner }))]);
    });
  }
}
/* la cara de adentro de la mitad de atrás de una envolvente de revolución: r(u) y z(u), con u de 0 a 1 */
function porDentro(name, prof, { owner = "v704", cls = "cz-in", holes = [], extra = "", tw = B.tw, nu = 1, c = [0, 0] } = {}) {
  // prof: [[z, r], …] por dentro, de abajo arriba
  const svg = toned((o) => {
    for (let i = 0; i + 1 < prof.length; i++) {
      const [z0, r0] = prof[i], [z1, r1] = prof[i + 1], dr = r1 - r0, dz = z1 - z0;
      const Pin = (f, u) => { const r = r0 + dr * u; return eW(c[0] + r * Math.cos(f), c[1] + r * Math.sin(f), z0 + dz * u); };
      const Nin = (f) => G.unit3(add(mul(dE(f / D2R), -dz), [0, 0, dr]));
      surface(Pin, Nin, PI, TAU, 180, nu, o);
    }
  }, cls);
  const F = c[0] || c[1] ? { ...FE, o: eW(c[0], c[1], 0) } : FE;
  const poly = [...prof, ...prof.slice().reverse().map(([z, r]) => [z, r + tw])];
  const zc = (prof[0][0] + prof[prof.length - 1][0]) / 2, rm = Math.max(...prof.map((p) => p[1]));
  put(name, eW(c[0], c[1] - rm * 0.8, zc), svg + extra, [record(A.body(F, poly, { name, owner, cut: [FRONT_E, ...holes] }))]);
}
/* un cilindro entre dos curvas: cada generatriz va de sa(θ) a sb(θ); se dibuja la parte que mira al lector, con su borde */
function cilindro(name, F, r, sa, sb, { owner, cls = "cz-pipe", hosts = [], ref = null, extra = "", ground, borde = "mid" } = {}) {
  const fa = typeof sa === "function" ? sa : () => sa, fb = typeof sb === "function" ? sb : () => sb;
  const Pc = (f, u) => { const a = fa(f), b = fb(f); return G.pointOf(F, a + (b - a) * u, r, f); };
  const Nc = (f) => G.radialOf(F, f);
  const body = toned((o) => surface(Pc, Nc, 0, TAU, 144, 1, o), cls);
  // el borde: la franja visible es un solo tramo de ángulos
  const n = 288, vis = Array.from({ length: n }, (_, i) => G.dot3(Nc((i + 0.5) * TAU / n), V3) > 0);
  let i0 = vis.findIndex((v, i) => v && !vis[(i + n - 1) % n]); if (i0 < 0) i0 = 0;
  const angs = []; for (let i = 0; i < n && vis[(i0 + i) % n]; i++) angs.push((i0 + i) * TAU / n); angs.push(angs[angs.length - 1] + TAU / n);
  const d = pth1([...angs.map((f) => pr(Pc(f, 0))), ...angs.slice().reverse().map((f) => pr(Pc(f, 1)))]);
  const as = Array.from({ length: 48 }, (_, i) => fa((i / 48) * TAU)), bs = Array.from({ length: 48 }, (_, i) => fb((i / 48) * TAU));
  const lo = Math.min(...as), hi = Math.max(...bs);
  put(name, ref ?? G.pointOf(F, (lo + hi) / 2, 0, 0), body + `<g class="${cls}">${LINEA(d, borde)}</g>` + extra,
    [record(A.disc(F, lo, hi, r, { name, owner, cut: hosts, ...(ground ? { ground } : {}) }))]);
}
/* una brida en un eje cualquiera, con sus pernos si la cara mira al lector */
const brida = (name, F, s0, s1, d, { owner, cls = "cz-pipe", pernos = false } = {}) => disc(name, F, s0, s1, d.fl, {}, { owner, cls, extra: pernos && G.dot3(F.a, V3) > 0.1 ? Dots(G.dotsOf(F, s1, d.bc, d.nb, P, { all: true, phase: PI / d.nb }), { size: 0.5 }) : "" });
const par = (name, F, s0, d, o1, o2) => { brida(`${name}.fa`, F, s0, s0 + d.ft, d, { owner: o1 }); brida(`${name}.fb`, F, s0 + d.ft, s0 + 2 * d.ft, d, { owner: o2, pernos: true }); return s0 + 2 * d.ft; };
/* un arco de circunferencia entre dos direcciones perpendiculares: del punto p (donde empieza, con dirección a) a la
   dirección b, con radio Rc */
const codo = (p, a, b, Rc, n = 20) => {
  const pts = Array.from({ length: n + 1 }, (_, i) => { const t = (PI / 2) * (i / n); return add(p, add(mul(a, Rc * Math.sin(t)), mul(b, Rc * (1 - Math.cos(t))))); });
  pts.splice(1, 0, add(p, mul(a, 14))); pts.splice(pts.length - 1, 0, sub(pts[pts.length - 1], mul(b, 14)));   // los dos extremos, rectos
  return pts;
};
/* una boquilla en una pared cilíndrica de radio rw alrededor de F0.o: el cuello, su par de bridas y nada más */
function boquilla(name, c, rw, deg, z, d, cuello, { owner = name, host, hostOwner, cls = "cz-ss" } = {}) {
  const F = { o: eW(c[0], c[1], z), a: dE(deg), u: dE(deg + 90), v: ZD3 };
  const s1 = rw + cuello;
  saddle(`${name}.cuello`, F, d.ro, (t) => G.saddleStart(rw, d.ro, t), s1, {}, { owner: hostOwner ?? owner, cls, hosts: [host] });
  brida(`${name}.fa`, F, s1, s1 + d.ft, d, { owner: hostOwner ?? owner, cls });
  brida(`${name}.fb`, F, s1 + d.ft, s1 + 2 * d.ft, d, { owner, pernos: true });
  return { F, s: s1 + 2 * d.ft };
}
/* una flecha recta que llega o sale de una boca, en el espacio; ancho y punta en unidades del dibujo */
function flecha(name, a, b, cls, { h = 17, w = 8 } = {}) {
  const pts = [0, 0.33, 0.67, 1].map((t) => [t, 0]);
  arrows([[name, cls, pts]], (t) => G.lerp3(a, b, t), 12, { h, w });
}
/* los cristales: cubos de sal, de arista a, con el centro en (u, n, z) y girados yaw alrededor de la vertical */
function cubos(lista) {
  const f = { t: "", i: "", d: "", l: "" };
  for (const [u, n, z, a, yaw] of lista) {
    const h = a / 2, x = [Math.cos(yaw), Math.sin(yaw)], y = [-x[1], x[0]];
    const q = (i, j, m) => pr(eW(u + h * (i * x[0] + j * y[0]), n + h * (i * x[1] + j * y[1]), z + h * m));
    const top = [q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1)];
    f.t += pth1(top); f.l += pth1(top);
    for (const [i, j] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const nn = dV(i * x[0] + j * y[0], i * x[1] + j * y[1]);
      if (G.dot3(nn, V3) <= 0.02) continue;
      const e = i ? [[i, -1], [i, 1]] : [[-1, j], [1, j]];
      const s = pth1([q(...e[0], -1), q(...e[1], -1), q(...e[1], 1), q(...e[0], 1)]);
      f[G.dot3(nn, dV(1, 0)) > 0 ? "d" : "i"] += s; f.l += s;
    }
  }
  return `<path class="cz-sal-t" d="${f.t}"/><path class="cz-sal-i" d="${f.i}"/><path class="cz-sal-d" d="${f.d}"/><path class="cz-sal-l" d="${f.l}"/>`;
}
/* un líquido en el plano del corte, un poco detrás de sus caras */
function liq(name, poly, cls, { n0 = -5, extra = "", owner = "liquido" } = {}) {
  const cu = poly.reduce((q, p) => q + p[0], 0) / poly.length, cz = poly.reduce((q, p) => q + p[1], 0) / poly.length;
  put(name, eW(cu, n0, cz), `<path class="${cls}" d="${pth1(poly.map(([u, z]) => pr(eW(u, n0, z))))}"/>${extra}`, [A.prism(FYE, poly, n0 - 0.6, n0, { name, owner })]);
}

/* ====================================================================
   1 · el cuerpo V-704, cortado: la pared, la cabeza, el cono, el faldón con sus cartelas, el rompevórtice y lo que hay
   adentro. El detalle usa las mismas piezas con otra cámara.
   ==================================================================== */
const hB = R / 2, hO = R / 2 + B.tw;                              // la cabeza 2:1, por dentro y por fuera
const D11 = DN[1100], rN = D11.ri, rNo = rN + B.tw * 0.7;
const zN = B.z1 + hB * Math.sqrt(1 - (rN / R) ** 2), zNo = B.z1 + hO * Math.sqrt(1 - (rNo / RO) ** 2);
const FM = { o: eW(PL.pie[0], PL.pie[1], EN.z), a: DM, u: G.unit3(G.cross3(ZD3, DM)), v: ZD3 };   // la entrada: s = 0 en el punto más cercano al eje, s < 0 hacia el calentador
// la distancia al punto más cercano donde una generatriz (θ) de la entrada cruza un cilindro de radio rc alrededor del eje
const sgM = Math.sign(G.dot3(FM.u, mul(eW(PL.pie[0], PL.pie[1], 0), 1)));
const cruce = (rc, r) => (t) => -Math.sqrt(Math.max(0, rc * rc - (EN.off + sgM * r * Math.cos(t)) ** 2));
const BODY_SOLID = A.body(FE, [[B.zc, 0], [B.zc, 300 + B.tw], [B.z0, RO], [B.z1, RO], [B.z1, 0]], { name: "v704.macizo" });
const PIPE_HOLE = A.disc(FM, -2600, 0, D6.ro - 1);
// en el detalle: la vuelta del licor bajo el borde del faldón y la caída de los cristales gruesos
const D_VUELTA = [[-1480, 7990], [-1640, 7925], [-1830, 7950], [-1955, 8110], [-1980, 8330], [-1980, 8600]], D_CAEN = [[-1575, 8540], [-1575, 8400], [-1575, 8170]];
const F_FIN = { o: eW(0, 0, CZ.finos.z), a: dE(CZ.finos.deg), u: dE(CZ.finos.deg + 90), v: ZD3 };
{
  const FIN_HOLE = A.disc(F_FIN, 0, 2600, DN[150].ro - 1);
  // la boca de los finos por dentro
  const boca = Array.from({ length: 40 }, (_, i) => { const t = (i / 40) * TAU, rh = DN[150].ri, f = CZ.finos.deg * D2R + (rh * Math.cos(t)) / R; return eW((R - 1) * Math.cos(f), (R - 1) * Math.sin(f), CZ.finos.z + rh * Math.sin(t)); });
  porDentro("v704.cilindro", [[B.z0, R], [B.z1, R]], { holes: [PIPE_HOLE, FIN_HOLE], extra: `<path class="cz-hueco" d="${pth1(boca.map(pr))}"/>` });
  porDentro("v704.cono", [[B.zc, 300], [B.z0, R]], { extra: LINEA(pthO(arcoZ(R, B.z0, 180, 360).map(pr)), "lo") });
  corteLR("v704", [[R, B.z0], [RO, B.z0], [RO, B.z1], [R, B.z1]]);
  corteLR("v704", [[300, B.zc], [300 + B.tw * 1.2, B.zc], [RO, B.z0], [R, B.z0]]);
  ANCH.PARED = eW(-RO, 0, 11000); ANCH.CONO = eW(-1300, 0, 7270);
}
if (!DET) {
  // la cabeza: por dentro, y la franja de afuera de la mitad de atrás que se alcanza a ver sobre el corte
  const tN = Math.acos(rN / R), tNo = Math.acos(rNo / RO);
  const sup = (a, h, t1, sg) => [(f, u) => { const t = t1 * u; return eW(a * Math.cos(t) * Math.cos(f), a * Math.cos(t) * Math.sin(f), B.z1 + h * Math.sin(t)); },
    (f, u) => { const t = t1 * u; return mul(G.unit3(dV((Math.cos(t) * Math.cos(f)) / a, (Math.cos(t) * Math.sin(f)) / a, Math.sin(t) / h)), sg); }];
  const merid = Array.from({ length: 25 }, (_, i) => { const t = (tNo * i) / 24; return [B.z1 + hO * Math.sin(t), RO * Math.cos(t)]; });
  const meridIn = Array.from({ length: 25 }, (_, i) => { const t = (tN * i) / 24; return [B.z1 + hB * Math.sin(t), R * Math.cos(t)]; });
  const [Pi_, Ni_] = sup(R, hB, tN, -1), [Po_, No_] = sup(RO, hO, tNo, 1);
  const sil = [];
  for (let i = 0; i <= 120; i++) { const f = PI + (PI * i) / 120, t = Math.min(tNo, Math.atan(-(hO / RO) * Math.sin(f) * Math.cos(EL * D2R) / Math.sin(EL * D2R))); sil.push(Po_(f, Math.max(0, t) / tNo)); }
  put("v704.cabeza", eW(0, -R * 0.61, B.z1 + hB * 0.8), toned((o) => surface2(Pi_, Ni_, PI, TAU, 90, 24, o), "cz-in") + LINEA(pthO(arcoZ(R, B.z1, 180, 360).map(pr)), "lo") + toned((o) => surface2(Po_, No_, PI, TAU, 90, 24, o), "cz-ss") + `<g class="cz-ss">${LINEA(pthO(sil.map(pr)))}</g>`,
    [record(A.body(FE, [...merid, ...meridIn.slice().reverse()], { name: "v704.cabeza", owner: "v704", cut: [FRONT_E] }))]);
  corteLR("v704", [...meridIn.map(([z, r]) => [r, z]), ...merid.slice().reverse().map(([z, r]) => [r, z])]);
  // el cuello del vapor, con su brida, y la brida, el codo y la salida hacia el condensador
  porDentro("v704.cuello", [[zN, rN], [B.cuelloSup, rN]], { tw: rNo - rN });
  corteLR("v704", [[rN, zN], [rNo, zNo], [rNo, B.cuelloSup], [rN, B.cuelloSup]]);
  const zV = B.cuelloSup, zV1 = zV + D11.ft, zV2 = zV1 + D11.ft;
  fp("v704.vapor.brida", FE, halfRing(rN, D11.fl, 64), zV, zV1, {}, { owner: "v704", cls: "cz-ss" });
  corteLR("v704", rect(rN, zV, D11.fl, zV1));
  disc("lv.brida", FE, zV1, zV2, D11.fl, {}, { owner: "lv", cls: "cz-pipe" });
  const zEje = zV2 + 60 + CZ.vapor.R, ruta = [eW(0, 0, zV2), ...codo(eW(0, 0, zV2 + 60), ZD3, uE, CZ.vapor.R, 24), eW(CZ.vapor.u1, 0, zEje)];
  tubeItems("lv.tubo", ruta, D11.ro, { cls: "cz-pipe", maxLength: 500, spacing: 60 });
  const FV_ = FH(eW(0, 0, zEje), uE);
  par("lv", FV_, CZ.vapor.u1, D11, "lv", "lv");
  flecha("lv.flecha", eW(CZ.vapor.u1 + 220, 0, zEje), eW(CZ.vapor.u1 + 900, 0, zEje), "cz-f-vapor", { h: 24, w: 12 });
  ANCH.VAPOR = eW(60, 300, zEje - 420);
  ANCH.ESPACIO = eW(1150, -300, 11050);
}

/* 1b · el faldón: la cara de adentro de la mitad de atrás, su borde de arriba y las cartelas que lo cuelgan de la pared */
const rf = FA.R - FA.t;
{
  porDentro("faldon", [[FA.z0, rf], [FA.z1, rf]], { owner: "faldon", tw: FA.t, cls: "cz-fal", holes: [PIPE_HOLE], extra: LINEA(pthO(arcoZ(rf, FA.z0, 180, 360).map(pr))) });
  fp("faldon.borde", FE, halfRing(rf, FA.R, 72), FA.z1 - 3, FA.z1, {}, { owner: "faldon", cls: "cz-ss" });
  corteLR("faldon", rect(rf, FA.z0, FA.R, FA.z1));
  ANCH.FALDON = eW(rf + FA.t / 2, 0, 9640);
  const CT = FA.cartelas;
  for (let i = 0; i <= CT.n; i++) {
    const deg = CT.fase + (360 / CT.n) * i;
    if (deg < 180) continue;
    // las dos que caen en el plano del corte llevan solo su mitad de atrás
    const s0 = deg === 360 ? -CT.t : 0, sec = deg % 180 ? [-CT.t / 2, CT.t / 2] : [s0, s0 + CT.t];
    fp(`cartela${i}`, { o: [0, 0, 0], a: dE(deg + 90), u: dE(deg), v: ZD3 }, [[FA.R, CT.z0 + 90], [R, CT.z0], [R, CT.z1], [FA.R, CT.z1]], sec[0], sec[1], {}, { owner: "faldon", cls: "cz-ss" });
  }
}
/* 1c · la entrada tangencial: el tramo del anillo y el de adentro del faldón, con su boca */
if (!DET) {
  const SKIRT_SOLID = A.disc(FE, FA.z0, FA.z1, FA.R, {}), fuera = (rc) => A.ring(FE, 0, 16000, rc, 12000);
  cilindro("lm.anillo", FM, D6.ro, cruce(R, D6.ro), cruce(FA.R, D6.ro), { owner: "lm", hosts: [SKIRT_SOLID, fuera(R)], ref: add(FM.o, mul(DM, -1450)), borde: "hi" });
  cilindro("lm.boca", FM, D6.ro, cruce(rf, D6.ro), -EN.boca, { owner: "lm", hosts: [fuera(rf)], ref: add(FM.o, mul(DM, -1000)), borde: "hi" });
  ANCH.ENTRADA = add(add(FM.o, mul(DM, -1000)), [0, 0, 250]);
}
/* 1d · el rompevórtice: las dos placas de atrás de la cruz, en la garganta del cono */
if (!DET) {
  const RV = CZ.rompe, zq = B.zc + RV.r - 300;
  for (const [i, deg] of [225, 315].entries())
    fp(`rompe${i}`, { o: [0, 0, 0], a: dE(deg + 90), u: dE(deg), v: ZD3 }, [[36, RV.z0], [radio(RV.z0) + 0.5, RV.z0], [RV.r + 0.5, zq], [RV.r, RV.z1], [36, RV.z1]], -RV.t / 2, RV.t / 2, {}, { owner: "rompe", cls: "cz-rompe" });
  disc("rompe.eje", { ...FE, o: eW(0, -34, 0) }, RV.z0, RV.z1, 18, {}, { owner: "rompe", cls: "cz-rompe" });
  ANCH.ROMPE = ePol(330, 315, RV.z1 - 120);
}

/* 1e · lo que hay adentro: la suspensión con sus cristales, el licor claro del anillo, la superficie que hierve */
{
  const n0 = DET ? -2.5 : -14, s = 4;
  const sus = [[-rf + s, NV], [rf - s, NV], [rf - s, FA.z0], [radio(FA.z0) - s, FA.z0], [300 - s, B.zc + 2], [-300 + s, B.zc + 2], [-radio(FA.z0) + s, FA.z0], [-rf + s, FA.z0]];
  // la superficie del licor en el anillo y la de la suspensión, que hierve
  const anillo = halfRing(FA.R + 2, R - 2, 90);
  put("licor.superficie", eW(0, -(FA.R + 200), NV), `<path class="cz-sup-l" d="${pth1(anillo.map(([u, n]) => pr(eW(u, n, NV))))}"/>`, [A.prism(FE, anillo, NV - 0.6, NV, { name: "licor.superficie", owner: "liquido" })]);
  let espiral = "", burb = "";
  const sd = halfRing(0, rf - 4, 90);
  if (!DET) {
    // el remolino: arcos de espiral, y las burbujas que rompen en la superficie, más juntas donde llega la suspensión caliente
    for (const [r0, a0, a1, dr] of [[1560, 196, 262, -60], [1500, 276, 346, -70], [780, 200, 280, -90], [700, 296, 350, -60], [420, 206, 316, -90]])
      espiral += pthO(Array.from({ length: 41 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 40, r = r0 + (dr * i) / 40; return pr(ePol(r, a, NV)); }));
    const bs = [];
    for (let i = 0; i < 1600 && bs.length < 62; i++) {
      const a = 184 + 172 * rnd(), r = 1690 * Math.sqrt(0.02 + 0.98 * rnd()), rb = 26 + 40 * rnd() ** 1.6;
      if (a > 300 && rnd() < 0.35) continue;
      const [u, n] = [r * Math.cos(a * D2R), r * Math.sin(a * D2R)];
      if (n > -90 || (Math.abs(r - 1240) < rb + 55 && a > 216 && a < 344) || bs.some((q) => Math.hypot(q[0] - u, q[1] - n) < q[2] + rb + 26)) continue;
      bs.push([u, n, rb]);
    }
    bs.sort((p, q) => p[1] - q[1]);
    for (const [u, n, rb] of bs) {
      const c = pr(eW(u, n, NV)), rs = rb * KS, m = 16, pts = [];
      for (let j = 0; j <= m; j++) { const t = PI + (PI * j) / m; pts.push([c[0] + rs * Math.cos(t), c[1] + rs * Math.sin(t)]); }
      for (let j = 1; j < m; j++) { const t = (PI * j) / m; pts.push([c[0] + rs * Math.cos(t), c[1] + rs * 0.42 * Math.sin(t)]); }
      burb += pth1(pts);
    }
  }
  put("suspension.superficie", eW(0, -rf * 0.6, NV), `<path class="cz-sup" d="${pth1(sd.map(([u, n]) => pr(eW(u, n, NV))))}"/>${espiral ? `<path class="cz-remolino" d="${espiral}"/><path class="cz-burbuja" d="${burb}"/>` : ""}`, [A.prism(FE, sd, NV - 0.6, NV, { name: "suspension.superficie", owner: "liquido" })]);
  ANCH.SUPERFICIE = eW(900, -330, NV);
  liq("suspension", sus, "cz-susp", { n0 });
  // el licor del anillo: claro arriba y, cerca del borde del faldón, más cargado, porque ahí se separan los cristales
  for (const sg of [-1, 1]) {
    const q = (z1) => [[FA.R + s, FA.z0], [radio(FA.z0) - s, FA.z0], [R - s, B.z0], [R - s, z1], [FA.R + s, z1]].map(([u, z]) => [sg * u, z]);
    const capas = [1, 2, 3, 4, 5, 6].map((i) => `<path class="cz-licor3" d="${pth1(q(FA.z0 + 95 * i).map(([u, z]) => pr(eW(u, n0, z))))}"/>`).join("");
    liq(`licor.${sg < 0 ? "izq" : "der"}`, q(NV), "cz-licor", { n0, extra: capas });
  }
  // los cristales
  const lista = [], libre = (u, z, a) => !lista.some((c) => Math.hypot(c[0] - u, c[2] - z) < (c[3] + a) * 0.66 + 18);
  const pon = (n, amin, amax, uz, veces = 60) => { let p = 0; for (let i = 0; i < n * veces && p < n; i++) { const [u, z] = uz(), a = amin + (amax - amin) * rnd() ** 1.3; if (u === null || !libre(u, z, a)) continue; lista.push([u, n0 + 7, z, a, 0.25 + rnd() * 1.1]); p++; } };
  if (!DET) {
    pon(95, 62, 104, () => { const z = FA.z0 + 60 + (NV - FA.z0 - 130) * rnd(); return [(rnd() * 2 - 1) * (rf - 90), z]; });
    pon(92, 62, 112, () => { const z = 6980 + 1070 * Math.sqrt(rnd()), r = radio(z) - 110; return [(rnd() * 2 - 1) * r, z]; });
  } else {
    // los gruesos caen por dentro del faldón y por el cono, sin tapar la vuelta del licor
    const lejos = (u, z) => smooth(D_VUELTA, 12).every((q) => Math.hypot(q[0] - u, q[1] - z) > 66) && smooth(D_CAEN, 6).every((q) => Math.hypot(q[0] - u, q[1] - z) > 68) && Math.hypot(u + FA.R - FA.t / 2, Math.max(0, FA.z0 - z)) > 95;
    const uz = (f) => () => { for (let i = 0; i < 40; i++) { const q = f(); if (lejos(...q)) return q; } return [null, 0]; };
    pon(24, 52, 84, uz(() => [-rf + 55 + 480 * rnd(), 8060 + 760 * rnd()]));
    pon(30, 52, 92, uz(() => { const z = 7560 + 560 * rnd(), r = radio(z) - 125; return [-r + 800 * rnd(), z]; }));
  }
  // en el anillo suben solo los más pequeños, cada vez menos hacia arriba
  const finos = [];
  for (const sg of DET ? [-1] : [-1, 1]) for (let i = 0; i < (DET ? 46 : 26); i++) {
    const t = rnd() ** 1.7, z = FA.z0 + 40 + (NV - FA.z0 - 160) * t, u = sg * (FA.R + 45 + (R - FA.R - 90) * rnd()), a = DET ? 15 + 13 * rnd() : 24 + 10 * rnd();
    if (finos.some((c) => Math.hypot(c[0] - u, c[2] - z) < 48) || (DET && lista.some((c) => Math.hypot(c[0] - u, c[2] - z) < c[3] * 0.72 + 22)) || (DET && smooth(D_VUELTA, 12).some((q) => Math.hypot(q[0] - u, q[1] - z) < 34))) continue;
    finos.push([u, n0 + 7, z, a, 0.25 + rnd()]);
  }
  const forma = (l, nm) => l.map(([u, , z, a]) => A.prism(FYE, rect(u - a / 2, z - a / 2, u + a / 2, z + a / 2), n0 + 5, n0 + 7, { name: nm, owner: "cristales" }));
  put("cristales", eW(0, n0 + 7, 7900), `<g class="cz-sal">${cubos(lista)}</g>`, forma(lista, "cristales"));
  put("cristales.finos", eW(-1900, n0 + 7, 8700), `<g class="cz-sal cz-fino">${cubos(finos)}</g>`, forma(finos, "cristales.finos"));
  ANCH.SUSPENSION = eW(1020, 0, 8700);
  ANCH.ANILLO = eW((FA.R + R) / 2, 0, 8950);
}

/* 1f · las flechas de adentro: la vuelta de la suspensión, su bajada por el cono y el licor que da la vuelta bajo el
   borde del faldón y sube; el vapor, de la superficie al cuello */
if (!DET) {
  const o = { h: 21, w: 10 };
  // la vuelta de la suspensión: un arco en la superficie, en el sentido en que la empuja la entrada
  arrows([["f.vuelta", "cz-f-susp", [[222, 0], [338, 0]]]], (a) => ePol(1240, a, NV + 95), 14, o);
  arrows([
    ["f.cono0", "cz-f-susp", [[-1050, 8050], [-720, 7550], [-300, 7060]]],
    ["f.cono1", "cz-f-susp", [[1050, 8050], [720, 7550], [300, 7060]]],
    ["f.anillo0", "cz-f-licor", [[-1500, 8180], [-1700, 7930], [-1960, 8010], [-1975, 8300], [-1975, 8690]]],
    ["f.anillo1", "cz-f-licor", [[1500, 8180], [1700, 7930], [1960, 8010], [1975, 8300], [1975, 8690]]],
  ], (u, z) => eW(u, 6, z), 14, o);
  arrows([
    ["f.vapor0", "cz-f-vapor", [[-1100, 10250], [-1050, 10700], [-960, 11300]]],
    ["f.vapor1", "cz-f-vapor", [[0, 10500], [0, 11000], [0, 11900]]],
    ["f.vapor2", "cz-f-vapor", [[1100, 10250], [1050, 10700], [960, 11300]]],
  ], (u, z) => eW(u, 6, z), 14, o);
} else {
  const o = { h: 15, w: 7 };
  arrows([
    ["f.licor", "cz-f-licor", D_VUELTA],
    ["f.caen", "cz-f-cae", D_CAEN],
  ], (u, z) => eW(u, 14, z), 3, o);
}
if (DET) { cortes(); }

if (!DET) {
/* ====================================================================
   2 · la línea de la suspensión que vuelve: el codo sobre el calentador, el par de bridas y el tramo que llega a la pared
   ==================================================================== */
{
  const sB = -(PL.L - EN.brida);                                   // la brida, medida desde el punto más cercano
  const FMi = { ...FM, a: mul(DM, -1), u: mul(FM.u, -1) };          // hacia el calentador
  const cr = cruce(RO, D6.ro);
  cilindro("lm.llegada", FM, D6.ro, sB + D6.ft, (t) => cr(t), { owner: "lm", cls: "cz-pipe", hosts: [BODY_SOLID], ref: add(FM.o, mul(DM, (sB - 1700) / 2)) });
  brida("lm.fb", FM, sB, sB + D6.ft, D6, { owner: "lm" });
  brida("lm.fa", FM, sB - D6.ft, sB, D6, { owner: "e704" });
  const ruta = [eW(eu, en, CL.conoT[1]), ...codo(eW(eu, en, CL.conoT[1]), ZD3, DM, EN.R, 24).slice(1), add(FM.o, mul(DM, sB - D6.ft))];
  tubeItems("lm.codo", ruta, D6.ro, { cls: "cz-pipe", maxLength: 400, spacing: 50 });
  // la flecha, pintada sobre el tubo
  const cu = ruta.slice(7, 23).map((p) => add(p, mul(V3, D6.ro + 25)));
  arrows([["f.llegada", "cz-f-susp", cu.map((_, i) => [i, 0])]], (t) => { const i = Math.min(cu.length - 2, Math.max(0, Math.floor(t))); return G.lerp3(cu[i], cu[i + 1], t - i); }, 12, { h: 17, w: 8 });
}

/* ====================================================================
   3 · la tubería que baja, con sus dos boquillas, el codo sobre su pata y el tramo que llega a la bomba
   ==================================================================== */
{
  const zF = B.zc;
  fp("v704.brida", FE, halfRing(300, D6.fl, 64), zF - D6.ft, zF, {}, { owner: "v704", cls: "cz-ss" });
  corteLR("v704", rect(300, zF - D6.ft, D6.fl, zF));
  // la suspensión en la boca de la tubería
  disc("lb.brida", FE, zF - 2 * D6.ft, zF - D6.ft, D6.fl, {}, { owner: "lb", cls: "cz-pipe", extra: `<path class="cz-boca" d="${pth1(arcoZ(D6.ri, zF - D6.ft + 1, 0, 360, 60).map(pr))}"/>` });
  const ruta = [eW(0, 0, zF - 2 * D6.ft), ...codo(eW(0, 0, BJ.z + BJ.R), [0, 0, -1], DH, BJ.R, 24), qP(BM.q0)];
  tubeItems("lb.tubo", ruta, D6.ro, { cls: "cz-pipe", maxLength: 500, spacing: 60, touch: ["lp.cuello", "ls.cuello", "lb.pata"] });
  const TUBO = A.disc(FE, 1900, zF, D6.ro, {});
  const p = boquilla("lp", [0, 0], D6.ro, BJ.deg, BJ.producto, DN[80], BJ.cuello, { host: TUBO, hostOwner: "lb", cls: "cz-pipe" });
  const q = boquilla("ls", [0, 0], D6.ro, BJ.deg, BJ.salmuera, DN[150], BJ.cuello, { host: TUBO, hostOwner: "lb", cls: "cz-pipe" });
  const pt = (b, s) => G.pointOf(b.F, s, 0, 0);
  flecha("f.producto", pt(p, p.s + 70), pt(p, p.s + 640), "cz-f-susp");
  flecha("f.salmuera", pt(q, q.s + 640), pt(q, q.s + 60), "cz-f-licor");
  ANCH.PRODUCTO = pt(p, p.s - 30); ANCH.SALMUERA = pt(q, q.s - 30);
  ANCH.TUBERIA = eW(D6.ro * 0.6, D6.ro * 0.8, 5500);
  flecha("f.baja", eW(0, D6.ro + 30, 4000), eW(0, D6.ro + 30, 3000), "cz-f-susp");
  const u = add(mul(V3, D6.ro + 20), [0, 0, 0]);
  flecha("f.bomba", add(qP(1150), u), add(qP(1900), u), "cz-f-susp");
  // la pata del codo
  const Fp = { o: qP(BJ.pata, 0), a: ZD3, u: uE, v: nE };
  fp("lb.pata.base", Fp, rect(-170, -170, 170, 170), 0, 25, {}, { owner: "lb", cls: "cz-paint", ground: true });
  disc("lb.pata", Fp, 25, 880, 84, {}, { owner: "lb", cls: "cz-pipe" });
}

/* ====================================================================
   4 · la bomba axial en el codo, el reductor, el motor y la base; la junta de expansión y el calentador
   ==================================================================== */
{
  const q1 = PL.q - BM.R, FB = FH(qP(0), DH), FB0 = FH(qP(0, 0), DH), sV = -1;     // en FB, u apunta hacia atrás
  const BA = BM.base;
  fp("base", FB0, rect(-BA.ancho, 0, BA.ancho, BA.h), BA.q0, BA.q1, {}, { owner: "base", cls: "cz-concreto", ground: true });
  // las bridas de la tubería y de la bomba, y el tramo del impulsor, sin su mitad de adelante
  brida("lb.brida2", FB, BM.q0, BM.q0 + D6.ft, D6, { owner: "lb" });
  brida("p704.brida", FB, BM.q0 + D6.ft, BM.q0 + 2 * D6.ft, D6, { owner: "p704", cls: "cz-cast" });
  const qA = BM.q0 + 2 * D6.ft, qB = q1 - D6.ft;
  {
    // por dentro (la mitad de atrás), la franja de afuera que se ve encima y las dos caras del corte
    const Pc = (r) => (f, u) => G.pointOf(FB, qA + (qB - qA) * u, r, f), Nc = (sg) => (f) => mul(G.radialOf(FB, f), sg);
    const dentro = toned((o) => surface(Pc(BM.ri), Nc(-1), -PI / 2, PI / 2, 60, 1, o), "cz-in"), fuera = toned((o) => surface(Pc(BM.ro), Nc(1), -PI / 2, PI / 2, 60, 1, o), "cz-cast");
    let fs = PI / 2; while (fs > 0 && G.dot3(G.radialOf(FB, fs), V3) > 0) fs -= 0.01;
    const borde = pth1([Pc(BM.ro)(PI / 2, 0), Pc(BM.ro)(PI / 2, 1), Pc(BM.ro)(fs, 1), Pc(BM.ro)(fs, 0)].map(pr));
    const HALF = A.orientedBox(add(qP(0), mul(FB.u, -9000)), [FB.u, DH, ZD3], [9000, 20000, 20000]);
    put("p704.caja", add(qP((qA + qB) / 2), mul(FB.u, 250)), fuera + `<g class="cz-cast">${LINEA(borde)}</g>` + dentro + `<path class="cz-licor2" d="${pth1(rect(qA, -BM.ri, qB, BM.ri).map(([q, z]) => pr(qP(q, BJ.z + z))))}"/>`, [record(A.body(FB, [[qA, BM.ri], [qA, BM.ro], [qB, BM.ro], [qB, BM.ri]], { name: "p704.caja", owner: "p704", cut: [HALF] }))]);
    const Fc = { o: qP(0), a: FB.u, u: DH, v: ZD3 };
    for (const [i, sg] of [1, -1].entries()) {
      const poly = rect(qA, sg > 0 ? BM.ri : -BM.ro, qB, sg > 0 ? BM.ro : -BM.ri), d = pth1(poly.map(([q, z]) => pr(qP(q, BJ.z + z))));
      put(`p704.corte${i}`, qP((qA + qB) / 2, BJ.z + sg * 305), `<g class="iso-solid cz-cut"><path class="iso-fill" d="${d}"/><path class="iso-shade" data-shade="3" d="${d}"/>${LINEA(d)}</g>`, [record(A.prism(Fc, poly, 0, 0.6, { name: `p704.corte${i}`, owner: "p704" }))]);
    }
  }
  // el impulsor: el cubo con su nariz hacia la suspensión que llega y las cuatro palas
  {
    const q = BM.qi;
    turned("p704.cubo", FB, [[q - 190, 8], [q - 170, 48, 1], [q - 120, 80, 1], [q - 60, BM.hub], [q + 90, BM.hub], [q + 90, 30]], {}, { owner: "p704.rotor", cls: "cz-trim" });
    disc("p704.flecha", FB, q + 90, qB, 60, {}, { owner: "p704.rotor", cls: "cz-trim" });
    for (let i = 0; i < 4; i++) {
      const a = (101 + 90 * i) * D2R, e = G.radialOf(FB, a), t = G.unit3(G.cross3(DH, e)), be = 38 * D2R;
      const c = add(mul(t, Math.cos(be)), mul(DH, Math.sin(be))), nn = G.unit3(G.cross3(e, c));
      const poly = [[BM.hub - 6, -62], [180, -112], [240, -112], [BM.pala - 4, -56], [BM.pala - 4, 56], [240, 112], [180, 112], [BM.hub - 6, 62]];
      fp(`p704.pala${i}`, { o: qP(q + 10), a: nn, u: e, v: c }, poly, -9, 9, {}, { owner: "p704.rotor", cls: "cz-pala" });
    }
    ANCH.IMPULSOR = qP(q);
  }
  // el codo de la bomba, con su pie, la brida de salida y la caja del sello, por donde sale el eje
  const FCB = FC, zS = BJ.z + BM.R;
  brida("p704.brida2", FB, qB, q1, D6, { owner: "p704", cls: "cz-cast" });
  tubeItems("p704.codo", [...codo(qP(q1), DH, ZD3, BM.R, 24), eW(eu, en, zS + 0.5)], BM.ro, { cls: "cz-cast", maxLength: 360, spacing: 50, touch: ["p704.sello", "p704.pie2", "p704.cubo"], corte: A.orientedBox(add(qP(q1), mul(DH, -2000)), [DH, FB.u, ZD3], [2000, 5000, 5000]) });
  brida("p704.salida", FCB, zS, zS + D6.ft, D6, { owner: "p704", cls: "cz-cast" });
  fp("p704.pie", FB0, rect(-170, BA.h, 170, BJ.z - BM.ro), 2560, 2880, {}, { owner: "p704", cls: "cz-cast" });
  fp("p704.pie2", FB0, rect(-150, BA.h, 150, BJ.z - BM.ro), q1, q1 + 170, {}, { owner: "p704", cls: "cz-cast" });
  const qS = PL.q + 60, toro = (rr) => (t) => { const n = rr * Math.cos(t), z = rr * Math.sin(t) - BM.R, h = BM.R + Math.sqrt(BM.ro ** 2 - n * n); return q1 + Math.sqrt(h * h - z * z); };
  cilindro("p704.sello", FB, 138, toro(138), qS + 210, { owner: "p704", cls: "cz-cast", hosts: [A.tube([qP(q1), ...codo(qP(q1), DH, ZD3, BM.R, 24)], BM.ro, {})] });
  disc("p704.prensa", FB, qS + 210, qS + 250, 190, {}, { owner: "p704", cls: "cz-cast" });
  disc("p704.eje", FB, qS + 250, qS + 390, 46, {}, { owner: "p704.eje", cls: "cz-trim" });
  const g0 = qS + 390, g1 = g0 + 300, r1 = g1 + 480, m1 = r1 + 600;
  fp("p704.guarda", FB0, rect(-150, BA.h, 150, BJ.z + 150), g0, g1, {}, { owner: "p704.eje", cls: "cz-yel" });
  fp("p704.reductor", FB0, rect(-235, BA.h, 235, BJ.z + 260), g1, r1, {}, { owner: "p704.motor", cls: "cz-paint" });
  disc("p704.motor", FB, r1, m1, 185, {}, { owner: "p704.motor", cls: "cz-motor", extra: Ln(G.ribsOf(FB, r1 + 40, m1 - 30, 186, 26, P, { least: 0.1, seams: true }), { tone: "faint" }) });
  disc("p704.motor.tapa", FB, m1, m1 + 90, 172, {}, { owner: "p704.motor", cls: "cz-motor" });
  fp("p704.motor.pie", FB0, rect(-130, BA.h, 130, BJ.z - 140), r1 + 90, m1 - 70, {}, { owner: "p704.motor", cls: "cz-motor" });
  ANCH.BOMBA = add(qP(PL.q - 190, BJ.z), mul(V3, BM.ro)); ANCH.MOTOR = qP((r1 + m1) / 2, BJ.z + 185); ANCH.QMOTOR = qP(m1 + 90);

  /* la junta de expansión */
  const [f0, f1] = CL.fuelle;
  brida("junta.fa", FC, zS + D6.ft, f0, { ...D6, ft: f0 - zS - D6.ft }, { owner: "junta" });
  const ondas = 5, prof = [];
  for (let i = 0; i <= ondas * 8; i++) { const s = f0 + ((f1 - f0) * i) / (ondas * 8); prof.push([s, 334 - 32 * Math.cos((TAU * i) / 8), i && i < ondas * 8 ? 1 : 0]); }
  // cada onda se dibuja como un anillo de canto redondeado, para que se lean las ondas a este tamaño
  for (let i = 0; i < ondas; i++) {
    const a = f0 + ((f1 - f0) * i) / ondas, b = f0 + ((f1 - f0) * (i + 1)) / ondas, m = (a + b) / 2, w = (b - a) / 2;
    turned(`junta.onda${i}`, FC, [[a, 306], [m - w * 0.62, 340, 1], [m - w * 0.3, 366, 1], [m + w * 0.3, 366, 1], [m + w * 0.62, 340, 1], [b, 306]], {}, { owner: "junta", cls: "cz-trim" });
  }
  brida("junta.fb", FC, f1, f1 + D6.ft, D6, { owner: "junta" });
  ANCH.JUNTA = add(eW(eu, en, (f0 + f1) / 2), dV(-366, 60));

  /* el calentador: el cono de abajo con su brida, el espejo, la coraza con la ventana, los tubos, el cinturón, el espejo de
     arriba y el cono de arriba */
  const [c0, c1] = CL.conoB, ro = CL.ro, ri = ro - CL.tw, VN = CL.ventana, CI = CL.cinturon, [t0, t1] = CL.espejoB, [t2, t3] = CL.espejoT, [k0, k1] = CL.conoT;
  const bF = { fl: CL.brida, bc: CL.brida - 34, nb: 24 };
  brida("e704.bridaB0", FC, c0 - 48, c0, D6, { owner: "e704", cls: "cz-ss" });
  turned("e704.conoB", FC, [[c0, D6.ro], [c1, ro]], {}, { owner: "e704", cls: "cz-ss" });
  disc("e704.bridaB", FC, c1, t0, bF.fl, {}, { owner: "e704", cls: "cz-ss" });
  disc("e704.espejoB", FC, t0, t1, bF.fl, {}, { owner: "e704", cls: "cz-pipe" });
  // la coraza de abajo, hasta la ventana; encima, la boca por la que se ven los tubos
  disc("e704.corazaB", FC, t1, VN.z0, ro, {}, { owner: "e704", cls: "cz-ss", n: 72, extra: `<path class="cz-hueco" d="${pth1(arcoZ(ri, VN.z0 + 0.5, 0, 360, 72, [eu, en]).map(pr))}"/>` });
  disc("e704.corazaT", FC, VN.z1, CI.z0, ro, {}, { owner: "e704", cls: "cz-ss", n: 72 });
  {
    const a0 = (90 + VN.media) * D2R, a1 = (450 - VN.media) * D2R, n = 60, poly = [];
    for (let i = 0; i <= n; i++) { const t = a0 + ((a1 - a0) * i) / n; poly.push([ro * Math.cos(t), ro * Math.sin(t)]); }
    for (let i = n; i >= 0; i--) { const t = a0 + ((a1 - a0) * i) / n; poly.push([ri * Math.cos(t), ri * Math.sin(t)]); }
    fp("e704.corazaV", FC, poly, VN.z0, VN.z1, {}, { owner: "e704", cls: "cz-ss", ref: eW(eu, en - ro, (VN.z0 + VN.z1) / 2) });
  }
  // los tubos: se dibujan hasta más abajo del borde de la ventana y se recortan contra el borde de adelante de la coraza
  {
    const T = GEO.tubos(), sec = Array.from({ length: 18 }, (_, i) => [CL.tubo.ro * Math.cos((TAU * i) / 18), CL.tubo.ro * Math.sin((TAU * i) / 18)]);
    const zs = CL.soporte;
    DEFS.push(`<clipPath id="czTubos"><path d="${pth1([...arcoZ(ri, VN.z0, 180, 0, 40, [eu, en]), eW(eu + ri, en, 9000), eW(eu - ri, en, 9000)].map(pr))}"/></clipPath>`);
    const orden = T.slice().sort((p, q) => p[1] - q[1]);
    const tramo = (nm, za, zb, zr) => {
      const svg = orden.map(([u, n]) => X.prismSvg(C, sec, za, zb, { F: { ...FC, o: eW(eu + u, en + n, 0) }, tone: "mid" })).join("");
      const shapes = orden.map(([u, n]) => A.disc({ ...FC, o: eW(eu + u, en + n, 0) }, zr, zb, CL.tubo.ro, { name: nm, owner: "e704.haz" }));
      shapes.forEach(record);
      put(nm, eW(eu, en, (zr + zb) / 2), `<g class="cz-tubo" clip-path="url(#czTubos)">${svg}</g>`, shapes);
    };
    tramo("e704.tubos0", VN.z0 - 700, zs - 9, VN.z0);
    disc("e704.soporte", FC, zs - 9, zs + 9, ri - 4, {}, { owner: "e704.haz", cls: "cz-in", n: 72 });
    tramo("e704.tubos1", zs + 9, VN.z1, zs + 9);
    flecha("f.tubos0", eW(eu, en + 420, VN.z0 + 130), eW(eu, en + 420, VN.z0 + 760), "cz-f-susp");
    flecha("f.tubos1", eW(eu, en + 420, zs + 170), eW(eu, en + 420, zs + 800), "cz-f-susp");
  }
  disc("e704.cinturon", FC, CI.z0, CI.z1, CI.r, {}, { owner: "e704", cls: "cz-ss", n: 90 });
  disc("e704.corazaT2", FC, CI.z1, t2, ro, {}, { owner: "e704", cls: "cz-ss", n: 72 });
  disc("e704.espejoT", FC, t2, t3, bF.fl, {}, { owner: "e704", cls: "cz-pipe" });
  disc("e704.bridaT", FC, t3, k0, bF.fl, {}, { owner: "e704", cls: "cz-ss" });
  turned("e704.conoT", FC, [[k0, ro], [k1, D6.ro]], {}, { owner: "e704", cls: "cz-ss" });
  ANCH.CALENTADOR = add(eW(eu, en, 3680), dV(-ro * 0.86, ro * 0.5));
  // las boquillas: el vapor en el cinturón, el condensado y el venteo
  const SHELL = A.disc(FC, t1, t2, ro, {}), BELT = A.disc(FC, CI.z0, CI.z1, CI.r, {});
  const VP = CL.vapor, v = boquilla("vap", [eu, en], CI.r, VP.deg, VP.z, DN[650], VP.cuello, { host: BELT, hostOwner: "e704" });
  const pt = (b, s) => G.pointOf(b.F, s, 0, 0);
  flecha("f.tercer", pt(v, v.s + 900), pt(v, v.s + 120), "cz-f-vapor", { h: 24, w: 12 });
  ANCH.TERCERO = add(pt(v, v.s - 120), [0, 0, 330]);
  const c = boquilla("cond", [eu, en], ro, CL.cond.deg, CL.cond.z, DN[100], CL.cond.cuello, { host: SHELL, hostOwner: "e704" });
  flecha("f.cond", pt(c, c.s + 60), pt(c, c.s + 620), "cz-f-licor");
  ANCH.CONDENSADO = pt(c, c.s - 24);
  boquilla("vent", [eu, en], ro, CL.venteo.deg, CL.venteo.z, DN[50], CL.venteo.cuello, { host: SHELL, hostOwner: "e704" });
}

/* ====================================================================
   5 · las boquillas del cuerpo: los finos, el nivel y la presión
   ==================================================================== */
{
  const HOST = A.disc(FE, B.z0, B.z1, RO, {});
  const fi = boquilla("fin", [0, 0], RO, CZ.finos.deg, CZ.finos.z, DN[150], CZ.finos.cuello, { host: HOST, hostOwner: "v704" });
  const pt = (b, s) => G.pointOf(b.F, s, 0, 0);
  flecha("f.finos", pt(fi, fi.s + 60), pt(fi, fi.s + 640), "cz-f-licor");
  ANCH.FINOS = pt(fi, fi.s - 26);
  for (const [nm, I, d] of [["lt", CZ.lt, DN[80]], ["pt", CZ.pt, DN[50]]]) {
    const b = boquilla(nm, [0, 0], RO, I.deg, I.z, d, 120, { host: HOST, hostOwner: "v704" });
    disc(`${nm}.cuerpo`, b.F, b.s, b.s + 150, 62, {}, { owner: nm, cls: "cz-yel" });
    ANCH[nm.toUpperCase()] = pt(b, b.s + 150);
  }
}

/* ====================================================================
   6 · las orejas, las vigas y las columnas
   ==================================================================== */
{
  const c = ES.col / 2, b = ES.viga / 2, Fz = (u, n) => ({ o: eW(u, n, 0), a: ZD3, u: uE, v: nE });
  const Hs = [[-c, -c], [c, -c], [c, -c + 24], [12, -c + 24], [12, c - 24], [c, c - 24], [c, c], [-c, c], [-c, c - 24], [-12, c - 24], [-12, -c + 24], [-c, -c + 24]];
  const zc = ES.z1 - ES.h;
  for (const su of [-1, 1]) for (const sn of [-1, 1]) {
    const nm = `est.col${su < 0 ? "I" : "D"}${sn < 0 ? "a" : "f"}`, own = "est";
    fp(`${nm}.base`, Fz(su * ES.u, sn * ES.n), rect(-190, -190, 190, 190), 0, 28, {}, { owner: own, cls: "cz-paint", ground: true });
    fp(nm, Fz(su * ES.u, sn * ES.n), Hs, 28, zc, {}, { owner: own, cls: "cz-paint" });
  }
  for (const su of [-1, 1]) fp(`est.viga${su < 0 ? "I" : "D"}`, { o: eW(su * ES.u, 0, 0), a: nE, u: uE, v: ZD3 }, rect(-b, zc, b, ES.z1), -ES.n - c, ES.n + c, {}, { owner: "est", cls: "cz-paint" });
  // el marco del calentador: la viga entre las columnas de la izquierda, las dos que salen hacia él y la que las cierra
  const z2 = ES.z2, z20 = z2 - ES.h, O = CL.oreja, nb = en - (ES.n - en);
  fp("est.medioI", { o: eW(-ES.u, 0, 0), a: nE, u: uE, v: ZD3 }, rect(-b, z20, b, z2), -ES.n + c, ES.n - c, {}, { owner: "est", cls: "cz-paint" });
  fp("est.medioA", { o: eW(0, -ES.n, 0), a: uE, u: nE, v: ZD3 }, rect(-b, z20, b, z2), -ES.u + c, ES.u - c, {}, { owner: "est", cls: "cz-paint" });
  fp("est.ladoF", { o: eW(0, ES.n, 0), a: uE, u: nE, v: ZD3 }, rect(-b, z20, b, z2), ES.uE, -ES.u - c, {}, { owner: "est", cls: "cz-paint" });
  fp("est.ladoA", { o: eW(0, nb, 0), a: uE, u: nE, v: ZD3 }, rect(-b, z20, b, z2), ES.uE, -ES.u - b, {}, { owner: "est", cls: "cz-paint" });
  fp("est.cierre", { o: eW(ES.uE - b, 0, 0), a: nE, u: uE, v: ZD3 }, rect(-b, z20, b, z2), nb - b, ES.n + b, {}, { owner: "est", cls: "cz-paint" });
  fp("est.riostra", { o: eW(0, ES.n, 0), a: nE, u: uE, v: ZD3 }, [[-ES.u - c, z20 - 760], [-ES.u - c, z20 - 620], [-ES.u - c - 640, z20], [-ES.u - c - 780, z20]], -b * 0.7, b * 0.7, {}, { owner: "est", cls: "cz-paint" });
  // las orejas: la placa y sus dos cartelas
  const oreja = (nm, o, deg, ro, z, w, h, r1, owner) => {
    const ax = dE(deg), tg = dE(deg + 90);
    fp(`${nm}.base`, { o, a: ax, u: tg, v: ZD3 }, rect(-w / 2, z, w / 2, z + 30), Math.sqrt(ro * ro - (w / 2) ** 2) - 1, r1, {}, { owner, cls: "cz-ss" });
    for (const [j, sg] of [-1, 1].entries()) {
      const y = sg * (w / 2 - 30), rIn = Math.sqrt(ro * ro - (Math.abs(y) + 12) ** 2) - 0.5;
      fp(`${nm}.g${j}`, { o, a: tg, u: ax, v: ZD3 }, [[rIn, z + 30], [r1 - 10, z + 30], [r1 - 10, z + 80], [rIn, z + h]], y - 12, y + 12, {}, { owner, cls: "cz-ss" });
    }
  };
  CZ.orejas.degs.forEach((deg, i) => oreja(`v704.oreja${i}`, [0, 0, 0], deg, RO, CZ.orejas.z, CZ.orejas.w, CZ.orejas.h, CZ.orejas.r, "v704"));
  [90, 270].forEach((deg, i) => oreja(`e704.oreja${i}`, eW(eu, en, 0), deg, CL.ro, O.z, O.w, O.h, CL.ro + O.L, "e704"));
}

/* ====================================================================
   7 · la persona de referencia: 1,75 m, de pie en el piso
   ==================================================================== */
{
  const PS = CZ.persona, pie = eW(PS.u, PS.n, 0), g = PS.rumbo * D2R, dir = dV(Math.sin(g), Math.cos(g));
  const per = personaDePie({ P, pie, rumbo: Math.atan2(dir[1], dir[0]) / D2R, mm: 1, adelante: "izq" });
  per.shapes.forEach(record);
  put("persona", per.ref, per.svg, per.shapes);
  ANCH.PERSONA = per.anclas.PECHO;
}
cortes();
}
ANCH.D_CAEN = eW(-1575, 0, 8420); ANCH.D_SUBEN = eW(-1980, 0, 8480); ANCH.D_FALDON = eW(-(FA.R - FA.t / 2), 0, 8450);

/* ---------- orden y salida ---------- */
if (process.env.CZ_ITEM) {
  for (const nm of process.env.CZ_ITEM.split(",")) {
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
  // solo lo que cae en el círculo
  const c = WD / 2, rr = RDET + 4;
  const enVista = (it) => it.shapes.some((sh) => {
    const { min, max } = A.boundsOf(sh), q = [];
    for (const x of [min[0], max[0]]) for (const y of [min[1], max[1]]) for (const z of [min[2], max[2]]) q.push(k.iso([x / U, y / U, z / U], P));
    const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
    return Math.max(...xs) > c - rr && Math.min(...xs) < c + rr && Math.max(...ys) > c - rr && Math.min(...ys) < c + rr;
  });
  R_.items.splice(0, R_.items.length, ...R_.items.filter(enVista));
}
const t0 = Date.now();
if (!FAST) A.settle(R_, PA, { step: STEP });
if (!FAST) console.log("orden:", ((Date.now() - t0) / 1000).toFixed(1), "s");
R_.items.sort((a, b) => a.key - b.key);
const shades = (p, f, t, s0, s1, s2, s3) => `--anatomy-paper:${p};--anatomy-face:${f};--anatomy-top:${t};--anatomy-shade-0:${s0};--anatomy-shade-1:${s1};--anatomy-shade-2:${s2};--anatomy-shade-3:${s3}`;
const plano = (c) => shades(c, c, c, c, c, c, c);
/* los colores de trabajo; en el libro los cambia paleta-libro.mjs */
const CSS_CZ = `.cz-cut{${plano("#9aa3ab")}}
.cz-ss{${shades("#eef0f2", "#eef0f2", "#f7f8f9", "#ccd1d6", "#d5d9dd", "#dde1e4", "#e5e8ea")}}
.cz-in{${shades("#e9ecef", "#e9ecef", "#f1f3f5", "#c3c9cf", "#ccd1d6", "#d5d9de", "#dde1e5")}}
.cz-fal{${shades("#e2e6ea", "#e2e6ea", "#edf0f2", "#b9c0c7", "#c3c9cf", "#ccd2d7", "#d5dade")}}
.cz-rompe{${shades("#dfe2e5", "#dfe2e5", "#e9ebed", "#b3bac1", "#bfc5cb", "#c9ced3", "#d3d7da")}}
.cz-tubo{${shades("#eef0f2", "#eef0f2", "#f7f8f9", "#ccd1d6", "#d5d9dd", "#dde1e4", "#e5e8ea")}}
.cz-pipe{${shades("#f1f3f4", "#f1f3f4", "#f9fafa", "#d2d6da", "#dadee1", "#e2e5e7", "#e9ebed")}}
.cz-trim{${shades("#f4f5f6", "#f4f5f6", "#fbfbfc", "#d6d9dc", "#dfe2e4", "#e7e9eb", "#eef0f1")}}
.cz-cast{${shades("#dfe2e5", "#dfe2e5", "#e9ebed", "#c1c6cb", "#cacfd3", "#d3d7da", "#dadde0")}}
.cz-pala{${shades("#f3e9a6", "#f3e9a6", "#f8f1c4", "#dccf7e", "#e4d88d", "#ebe09a", "#efe5a1")}}
.cz-paint{${shades("#e4e8ea", "#e4e8ea", "#edf0f1", "#b9c1c6", "#c4cbd0", "#ced4d8", "#d8dde0")}}
.cz-motor{${shades("#e4e8ea", "#e4e8ea", "#edf0f1", "#b9c1c6", "#c4cbd0", "#ced4d8", "#d8dde0")}}
.cz-concreto{${shades("#e8e6e1", "#e8e6e1", "#efede9", "#d2cfc8", "#d9d6d0", "#dfddd7", "#e4e2dc")}}
.cz-yel{${shades("#f3e9a6", "#f3e9a6", "#f8f1c4", "#dccf7e", "#e4d88d", "#ebe09a", "#efe5a1")}}
.cz-hueco{fill:#5f6a74;stroke:none}.cz-boca{fill:#8fb0d2;stroke:none}
.cz-susp{fill:#9fbfdf;fill-opacity:.6;stroke:none}
.cz-licor{fill:#bcd0e6;fill-opacity:.4;stroke:none}.cz-licor2{fill:#bcd0e6;fill-opacity:.62;stroke:none}.cz-licor3{fill:#a9c5e1;fill-opacity:.13;stroke:none}
.cz-sup{fill:#a9c5e1;fill-opacity:.58;stroke:#2f5f86;stroke-width:.8px}.cz-sup-l{fill:#c9d9eb;fill-opacity:.6;stroke:#2f5f86;stroke-width:.6px}
.cz-remolino{fill:none;stroke:#2f5f86;stroke-width:1px;stroke-opacity:.6;stroke-linecap:round}
.cz-burbuja{fill:#fff;fill-opacity:.75;stroke:#2f5f86;stroke-width:.7px}
.cz-sal-t{fill:#fff;stroke:none}.cz-sal-i{fill:#f1f3f5;stroke:none}.cz-sal-d{fill:#d6dade;stroke:none}.cz-sal-l{fill:none;stroke:#525c64;stroke-width:.7px;stroke-linejoin:round}.cz-fino .cz-sal-l{stroke-width:.4px}
.cz-f-vapor{fill:none;stroke:#c8452b;stroke-width:4.4px;stroke-linecap:round;stroke-linejoin:round}.cz-f-vapor-p{fill:#c8452b;stroke:none}
.cz-f-susp,.cz-f-licor{fill:none;stroke:#2f5f86;stroke-width:4.4px;stroke-linecap:round;stroke-linejoin:round}.cz-f-susp-p,.cz-f-licor-p{fill:#2f5f86;stroke:none}
.cz-f-cae{fill:none;stroke:#525c64;stroke-width:3px;stroke-linecap:round;stroke-linejoin:round}.cz-f-cae-p{fill:#525c64;stroke:none}
.cz-det .cz-f-licor{stroke-width:3px}
.cz-det-fondo{fill:#f1f3f5;stroke:none}.cz-det-marco{fill:none;stroke:#525c64;stroke-width:1.6px}
.cz-det-marca{fill:none;stroke:#525c64;stroke-width:1.6px}.cz-det-linea{fill:none;stroke:#525c64;stroke-width:1.2px}`;
const CSS = CSS_CZ + "\n" + CSS_PERSONA;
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
const svg = DET
  ? k.figureSvg({ width: WD, height: WD, label: "El borde de abajo del faldón, ampliado", body: [`<style>${CSS}</style><defs><clipPath id="czDet"><circle cx="${WD / 2}" cy="${WD / 2}" r="${RDET}"/></clipPath>${DEFS.join("")}</defs><g class="cz-items cz-det" clip-path="url(#czDet)"><circle class="cz-det-fondo" cx="${WD / 2}" cy="${WD / 2}" r="${RDET}"/>${groupsSvg.join("")}</g><circle class="cz-det-marco" cx="${WD / 2}" cy="${WD / 2}" r="${RDET}"/>`] })
  : k.figureSvg({ width: W, height: H, label: "El cristalizador de circulación forzada", body: [`<style>${CSS}</style><defs>${DEFS.join("")}</defs><g class="cz-items">${groupsSvg.join("")}</g>`] });
const OUT = join(HERE, "out");
mkdirSync(OUT, { recursive: true });
const svgOut = compact(svg);
writeFileSync(join(OUT, DET ? "detalle.svg" : "fig.svg"), svgOut);
writeFileSync(join(OUT, "fig.css"), k.ISO_CSS);
writeFileSync(DET ? join(OUT, "preview-detalle.html") : join(HERE, "preview.html"), k.pageHtml({ title: "El cristalizador", theme: "light", width: DET ? 400 : 1000, body: `<div class="iso-stage">${svgOut}</div>`, script: "" }));
console.log("items", R_.items.length, "scale", KS.toFixed(4), "svg", Math.round(svgOut.length / 1024), "KB");
writeFileSync(join(OUT, DET ? "detalle_data.json" : "fig_data.json"), JSON.stringify({ P, W: DET ? WD : W, H: DET ? WD : H, ANCLAS: ANCH, CDET, MDET, RDET }));
if (!FAST) A.auditOrExit(R_, PA, {});
