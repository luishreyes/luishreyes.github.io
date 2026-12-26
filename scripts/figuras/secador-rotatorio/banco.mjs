/* El banco de dibujo del secador: la cámara, el registro del audit y las piezas que se repiten (cajas, prismas en un
   marco, cilindros, superficies curvas, caras del corte, ductos, flechas). La vista y el círculo de detalle hacen cada
   uno su banco, con su propia cámara. El dibujo va en milímetros; el audit, en centímetros. */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
export const KIT = process.env.ANATOMY_KIT || fileURLToPath(new URL("../../../.claude/skills/anatomy", import.meta.url));
const k = await import(KIT + "/kit/iso-kit.mjs");
const G = await import(KIT + "/kit/lathe.mjs");
const A = await import(KIT + "/kit/audit.mjs");
const { tubePieces, tubeSvg } = await import(KIT + "/kit/tube.mjs");
const X = await import(join(HERE, "../extractor-arrastre/xprism.mjs"));
export { k, G, A, X };
export const PI = Math.PI, TAU = 2 * PI, D2R = PI / 180;
export const XD = [1, 0, 0], YD = [0, 1, 0], ZD = [0, 0, 1];
export const unit = G.unit3, add = G.add3, sub = G.sub3, mul = G.mul3, len = G.len3, cross = G.cross3, dot = G.dot3;
export const rect = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const circ = (r, n = 32, cu = 0, cv = 0, ph = 0) => Array.from({ length: n }, (_, i) => { const t = ph + (TAU * i) / n; return [cu + r * Math.cos(t), cv + r * Math.sin(t)]; });
export function sector(r0, r1, a0, a1, n = 24) {
  const out = [];
  for (let i = 0; i <= n; i++) { const t = a0 + ((a1 - a0) * i) / n; out.push([r1 * Math.cos(t), r1 * Math.sin(t)]); }
  for (let i = n; i >= 0; i--) { const t = a0 + ((a1 - a0) * i) / n; out.push([r0 * Math.cos(t), r0 * Math.sin(t)]); }
  return out.map(([u, v]) => [Math.abs(u) < 1e-6 ? 0 : u, Math.abs(v) < 1e-6 ? 0 : v]);
}
// un marco a lo largo de a con u ⊥ a (hacia «up» si se puede) y v = a × u
export function frameUp(o, a, up = ZD) {
  a = unit(a);
  let u = sub(up, mul(a, dot(up, a)));
  if (len(u) < 1e-6) u = sub(XD, mul(a, dot(XD, a)));
  u = unit(u);
  return { o, a, u, v: unit(cross(a, u)) };
}
export const FXL = (y, z) => ({ o: [0, y, z], a: XD, u: YD, v: ZD });
export const FYL = (x, z) => ({ o: [x, 0, z], a: YD, u: ZD, v: XD });
export const FZ = (x, y) => ({ o: [x, y, 0], a: ZD, u: XD, v: YD });
export const r10 = (v) => { const t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ""); return t === "-0" ? "0" : t; };
export const pth1 = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "Z";
export const pthO = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("");
const BAND = (s) => { const B = [0, 0.2, 0.42, 0.62]; let t = 0; while (t < B.length && s >= B[t]) t++; return t; };

export function banco({ EXT, W, H, pad = 14, AZ, EL }) {
  const P = k.fitProjection(EXT, W, H, { pad, azimuth: AZ, elevation: EL });
  const C = X.xCam(P), V3 = G.viewOf(P), L3 = G.lightOf(P), HV = unit([V3[0], V3[1], 0]), KS = G.scaleOf(P);
  const at = (p) => k.iso(p, P), pr = (p) => C.pr(p[0], p[1], p[2]);
  const S = (paths, style) => k.solidSvg(paths, style), Ln = (d, style) => k.lineSvg(d, style), Dots = (points, style) => k.dotsSvg(points, style);
  const path3 = (points, closed = false) => k.pathOf(points.map(at), closed);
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

  /* ---------- piezas ---------- */
  function box(name, [x0, y0, z0], [x1, y1, z1], cls, { r = 6, steps = 2, bevel = 0, extra = "", ground, owner, cut } = {}) {
    const plan = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r };
    const sh = A.slab(plan, z0, z1 - z0, { name, ground, owner, ...(cut ? { cut } : {}) }, steps);
    record(sh);
    put(name, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], wrap(S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone: "mid" }) + extra, cls), [sh]);
    return sh;
  }
  // un prisma en un marco cualquiera (la sección en u, v; a lo largo de a); la sección puede ser cóncava
  function fp(name, F, poly, s0, s1, cls, { extra = "", skip = null, cut = null, ref = null, cap = "auto", owner, ground, shapes = null, rec = true, pre = "", crease = "faint", tone = "mid" } = {}) {
    const sh = A.prism(F, poly, s0, s1, { name, owner, ...(cut ? { cut } : {}), ...(ground ? { ground } : {}) });
    if (rec) record(sh);
    const cu = poly.reduce((q, p) => q + p[0], 0) / poly.length, cv = poly.reduce((q, p) => q + p[1], 0) / poly.length;
    const centre = ref || add(add(add(F.o, mul(F.a, (s0 + s1) / 2)), mul(F.u, cu)), mul(F.v, cv));
    put(name, centre, pre + X.prismSvg(C, poly, s0, s1, { F, tone, skip, cls, cap, crease }) + extra, shapes || [sh]);
    return sh;
  }
  // un disco o un tramo recto de tubo
  function disc(name, F, s0, s1, r, cls, { extra = "", owner, n = 0, cut = null, cap = "auto", ground, tone = "mid", rec = true } = {}) {
    const m = n || Math.max(16, Math.min(96, Math.round((r * KS) / 0.9)));
    const a = Math.min(s0, s1), b = Math.max(s0, s1);
    const sh = A.disc(F, a, b, r, { name, owner, ...(cut ? { cut } : {}), ...(ground ? { ground } : {}) });
    if (rec) record(sh);
    put(name, add(F.o, mul(F.a, (a + b) / 2)), X.prismSvg(C, circ(r, m), a, b, { F, tone, cap, cls }) + extra, [sh]);
    return sh;
  }
  // una pieza de revolución entera; el perfil en [s, r, liso?]
  function turned(name, F, profile, cls, { extra = "", owner, smooth, steps, bevel = 0, cut = null, ground, rims } = {}) {
    const paths = G.solidOf(profile, F, P, { bevel, ...(smooth !== undefined ? { smooth } : {}), ...(steps ? { steps } : {}), ...(rims ? { rims } : {}) });
    const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
    const sh = record(A.solid(F, profile, { name, owner, ...(cut ? { cut } : {}), ...(ground ? { ground } : {}) }));
    put(name, add(F.o, mul(F.a, mid)), wrap(S(paths, { tone: "mid" }) + extra, cls), [sh]);
    return sh;
  }
  // un aro de eje F.a, de s a s + t, entre r0 y r1
  function aro(name, F, s, t, r0, r1, cls, { owner, extra = "", ground } = {}) {
    const paths = G.solidOf([[s, r1], [s + t, r1]], F, P, { hole: [s + t, r0] });
    const sh = record(A.body(F, [[s, r0], [s, r1], [s + t, r1], [s + t, r0]], { name, owner, ...(ground ? { ground } : {}) }));
    put(name, add(F.o, mul(F.a, s + t / 2)), wrap(S(paths, { tone: "mid" }).replace('<g class="iso-solid"', '<g class="iso-solid" fill-rule="evenodd"'), cls) + extra, [sh]);
    return sh;
  }
  function ball(name, c, Rb, cls, { owner, bores = [] } = {}) {
    const cut = bores.map((b) => A.tube([add(c, mul(b.dir, -(Rb + 6))), add(c, mul(b.dir, Rb + 6))], b.r + 0.3, { owner: b.owner }));
    const sh = record(A.ball(c, Rb, { name, owner, ...(cut.length ? { cut } : {}) }));
    put(name, c, wrap(S(G.sphereOf(c, Rb, P), { tone: "mid" }), cls), [sh]);
    return sh;
  }
  /* ---------- superficies curvas y caras planas ---------- */
  function surface(P3, N3, f0, f1, nf, out) {
    const cls = (f) => { const n = N3(f); return dot(n, V3) <= 1e-4 ? -1 : BAND(dot(n, L3)); };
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
  function flatFace(pts, n, cls = "", holes = []) {
    const b = BAND(dot(unit(n), L3)), d = pth1(pts.map(pr)) + holes.map((h) => pth1(h.map(pr))).join(""), rule = holes.length ? ` fill-rule="evenodd"` : "";
    return `<g class="iso-solid${cls ? " " + cls : ""}">` + (b >= 4 ? `<path class="iso-top"${rule} d="${d}"/>` : `<path class="iso-shade" data-shade="${b}"${rule} d="${d}"/>`) + "</g>";
  }
  const cutFace = (pts, cls, holes = []) => { const d = pth1(pts.map(pr)) + holes.map((h) => pth1(h.map(pr))).join(""); return `<g class="iso-solid ${cls}"><path class="iso-shade" data-shade="0"${holes.length ? ` fill-rule="evenodd"` : ""} d="${d}"/></g>` + Ln(path3(pts, true) + holes.map((h) => path3(h, true)).join(""), { tone: "mid" }); };
  // un poliedro convexo de caras planas (tolvas, transiciones): se pintan las que miran al lector
  function caras(name, faces, cls, shapes, { owner, extra = "", rec = true, ref = null } = {}) {
    const all = faces.flat(), cen = mul(all.reduce(add, [0, 0, 0]), 1 / all.length);
    let svg = "";
    for (const f of faces) {
      let n = [0, 0, 0]; for (let i = 0; i < f.length; i++) { const p = f[i], q = f[(i + 1) % f.length]; n = add(n, cross(sub(p, f[0]), sub(q, f[0]))); }
      n = unit(n); const m = mul(f.reduce(add, [0, 0, 0]), 1 / f.length); if (dot(n, sub(m, cen)) < 0) n = mul(n, -1);
      if (dot(n, V3) > 1e-6) svg += flatFace(f, n, cls) + Ln(path3(f, true), { tone: "mid" });
    }
    if (rec) shapes.forEach(record);
    put(name, ref || cen, svg + extra, shapes);
  }
  /* ---------- ductos y tubos: una ruta con sus codos; los huecos (gaps) dejan pasar bridas y válvulas ---------- */
  function tubeShape(part) {
    const pts = [], rr = [];
    part.points.forEach((q, i) => { const last = i === part.points.length - 1; if (!pts.length || len(sub(q, pts[pts.length - 1])) > 1 || last) { if (pts.length > 1 && last && len(sub(q, pts[pts.length - 1])) <= 1) { pts.pop(); rr.pop(); } pts.push(q); rr.push(part.radii[i]); } });
    return A.tube(pts, rr);
  }
  const ducto = (name, ctl, r, bend, cls, opts) => ductoLinea(name, ctl.length > 2 ? G.fillet(ctl, bend, 14, { P, tube: r }) : ctl, r, cls, opts);
  function ductoLinea(name, line, r, cls, { owner = name, ends = [true, true], free = [false, false], maxLength = 3000, caps = true, gaps = [], juntas = [], brida = 0, touch } = {}) {
    const total = G.pathLength(line), cut = [...gaps];
    // las juntas de bridas a lo largo del ducto: discos que abren su hueco en el tubo
    juntas.forEach((s0, i) => {
      const s = s0 < 0 ? total + s0 : s0, h = 22, t = unit(G.tangentAlong(line, s)), c = G.pointAlong(line, s), F = frameUp(c, t);
      cut.push([s - h, s + h]);
      disc(`${name}.junta${i}`, F, -h, h, r + (brida || r * 0.13 + 25), cls, { owner });
    });
    const gs = cut.filter((g) => g[1] > g[0]).sort((a, b) => a[0] - b[0]);
    R_.route(name, line.map((p) => p.map((v) => v * U)), r * U, { owner, gaps: gs.map(([a, b]) => [a * U, b * U]), ends, free, touch, piece: "frame", move: [0, 0, 0], ride: "frame" });
    tubePieces(line, r, P, { maxLength, spacing: Math.max(10, Math.min(120, r * 0.25)), gaps: gs, caps, breaks: [] }).forEach((part, index) => {
      R_.put({ piece: "frame", ride: "frame", at: part.mid.map((v) => v * U), svg: wrap(tubeSvg(part, { tone: "mid" }), cls), move: [0, 0, 0], name: `${name}:${index}`, route: name, chunk: index, shapes: [cm(tubeShape(part))] });
    });
    return { line, total };
  }
  /* ---------- flechas ---------- */
  const smooth = (c, n = 24) => {
    const out = [];
    for (let i = 0; i < c.length - 1; i++) {
      const p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(c.length - 1, i + 2)];
      for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map((q) => 0.5 * (2 * p1[q] + (-p0[q] + p2[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * t3))); }
    }
    out.push(c[c.length - 1]);
    return out;
  };
  // cls: "sr-fl" (gas caliente), "sr-ff" (gas que sale), "sr-fs" (cáscara), "sr-fg" (giro)
  function flecha(name, ctl, cls, { w = 5, h = 9, r = 60, liso = true, bias = 0 } = {}) {
    const pts = ctl.length > 2 && liso ? smooth(ctl) : ctl.length > 2 ? ctl : [ctl[0], G.lerp3(ctl[0], ctl[1], 0.5), ctl[1]];
    const sc = pts.map(at), n = sc.length, b = sc[n - 1];
    let ia = n - 2; while (ia > 0 && Math.hypot(b[0] - sc[ia][0], b[1] - sc[ia][1]) < h * 0.8) ia--;
    const a = sc[ia], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const base = [b[0] - ux * h, b[1] - uy * h], keep = [];
    for (const p of sc) { if (Math.hypot(p[0] - b[0], p[1] - b[1]) < h + 0.5) break; keep.push(p); }
    const line = pthO([...keep, [base[0] + ux * 0.6, base[1] + uy * 0.6]]);
    const head = pth1([b, [base[0] - uy * w, base[1] + ux * w], [base[0] + uy * w, base[1] - ux * w]]);
    const svg = `<path class="${cls}-o" d="${line}"/><path class="${cls}" d="${line}"/><path class="${cls}-p" d="${head}"/>`;
    put(name, pts[Math.floor(pts.length / 2)], svg, [A.tube(pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1), r)], { bias });
  }
  return { P, C, V3, L3, HV, KS, at, pr, S, Ln, Dots, path3, U, PA, R_, record, put, wrap, box, fp, disc, turned, aro, ball, surface, toned, flatFace, cutFace, caras, ducto, ductoLinea, flecha, smooth, BAND };
}
/* el SVG va en línea en la página del libro: los trazos M, L y Z se reescriben con coordenadas relativas en décimas */
export function compact(svgText) {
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
