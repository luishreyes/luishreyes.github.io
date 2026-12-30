/* Lo que comparten las cinco plantas de Intercambiadores: la escala de temperatura, los conductos que cambian de color con
   el perfil del modelo, las gotas que siguen un camino, las boquillas, las bombas, el corte ampliado de la pared y los
   rótulos de las seis escenas de los cuatro equipos del capítulo 22. */
import M from './modelo.js';
import { T, MAT, malla, cil, caja, torno, brida, varilla, motor, granos, azar, rampa, degradado, caratula, flecha } from '../piezas3d.js';
const XL = window.XL, { num, un, pct, NB } = XL;
export const V = p => Array.isArray(p) ? new T.Vector3(...p) : p.clone();
export const entre = (x, a, b) => Math.max(a, Math.min(b, x));

/* ── La temperatura: una sola escala, del azul frío al rojo caliente ── */
const RT = [[0, [46, 112, 226]], [.27, [84, 182, 236]], [.52, [238, 210, 124]], [.76, [250, 150, 76]], [1, [230, 72, 44]]], col = rampa(RT);
export const escala = (a, b) => t => col((t - a) / Math.max(b - a, .1));
const gr = t => un(t, Math.abs(t - Math.round(t)) < .05 ? 0 : 1, '°C');
export const leyendaT = (a, b) => `${gr(a)} <i style="background:${degradado(RT)}"></i> ${gr(b)}`;
export const claro = (c, f = .45) => c.map(v => v + (255 - v) * f);
export const OCRE = [186, 140, 78], ACEITE = [240, 196, 60];
// el valor de una lista repartida de 0 a 1
export const en = (L, u) => { const k = entre(u, 0, 1) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(k)); return L.length < 2 ? L[0] : L[i] + (L[i + 1] - L[i]) * (k - i); };
/* El perfil del modelo en cada coraza: x de 0 a 1 desde donde entra el fluido de la coraza. U es la de un instante de la
   campaña. Si no hay intercambio posible, cada lado sigue a su temperatura de entrada. */
export function perfil(R, U) {
  let P = null; if (R.bal.physical) try { P = M.profileAll(U ? { ...R, Ud: U } : R); } catch (e) { P = null; }
  if (P && P.units.every(u => [u.shell, ...u.tubes].every(l => l.every(isFinite)))) return P;
  const h = R.Thi, c = R.Tci, [s, t] = R.hotShell ? [h, c] : [c, h], cc = R.eq !== 'st' && R.arr !== 'paralelo';
  return { units: Array.from({ length: R.Ns }, (_, k) => ({ shell: [s, s], tubes: Array.from({ length: R.Np }, () => [t, t]), dirs: Array.from({ length: R.Np }, (_, p) => cc || (p + k) % 2 ? -1 : 1) })) };
}

/* ── Los conductos ── */
// el eje de un tubo: los puntos con sus codos redondeados y los tramos rectos partidos, para que el color cambie a lo largo
export function eje(puntos, rc = .2, paso = .5) {
  const P = puntos.map(V), s = [P[0]], recta = (a, b) => { const L = a.distanceTo(b), n = Math.max(1, Math.round(L / paso)); if (L > 1e-4) for (let i = 1; i <= n; i++) s.push(a.clone().lerp(b, i / n)); };
  let a = P[0];
  for (let i = 1; i < P.length; i++) {
    const b = P[i], c = P[i + 1]; if (!c) { recta(a, b); break; }
    const d = b.clone().sub(a), e = c.clone().sub(b), k = Math.min(rc, d.length() * .98, e.length() * (P[i + 2] ? .5 : .98)), p = b.clone().addScaledVector(d.normalize(), -k), q = b.clone().addScaledVector(e.normalize(), k);
    recta(a, p); for (let j = 1; j <= 7; j++) { const u = j / 7, w = 1 - u; s.push(new T.Vector3().addScaledVector(p, w * w).addScaledVector(b, 2 * u * w).addScaledVector(q, u * u)); } a = q;
  }
  return s;
}
// la superficie de un tubo a lo largo de su eje; uv.x va de 0 a 1 y cada anillo guarda su u
export function geoCano(P, r, n = 10) {
  const g = new T.BufferGeometry(), N = P.length, pos = [], nor = [], uv = [], ix = [], S = [0]; for (let i = 1; i < N; i++) S.push(S[i - 1] + P[i].distanceTo(P[i - 1]));
  const L = S[N - 1] || 1, t = i => P[Math.min(N - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); let t0 = t(0), a = Math.abs(t0.y) < .9 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0); a.addScaledVector(t0, -a.dot(t0)).normalize();
  for (let i = 0; i < N; i++) {
    const ti = t(i); a.addScaledVector(ti, -a.dot(ti)).normalize(); const b = new T.Vector3().crossVectors(ti, a), rr = typeof r === 'function' ? r(S[i] / L) : r;
    for (let j = 0; j <= n; j++) { const w = j / n * 2 * Math.PI, c = Math.cos(w), s = Math.sin(w), x = a.x * c + b.x * s, y = a.y * c + b.y * s, z = a.z * c + b.z * s; nor.push(x, y, z); pos.push(P[i].x + rr * x, P[i].y + rr * y, P[i].z + rr * z); uv.push(S[i] / L, j / n); }
  }
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < n; j++) { const k = i * (n + 1) + j, m = k + n + 1; ix.push(k, k + 1, m, m, k + 1, m + 1); }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.userData = { L, m: n + 1, U: S.map(x => x / L) }; return g;
}
// el color de un fluido en cada vértice, con unas franjas claras que corren en su sentido
let RAY = null;
function rayas() {
  if (!RAY) { const n = 64, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const v = 26 + 210 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, i / 22))), 1.5); d.set([v, v, v, 255], i * 4); } RAY = new T.DataTexture(d, n, 1); RAY.wrapS = T.RepeatWrapping; RAY.magFilter = T.LinearFilter; RAY.minFilter = T.LinearMipmapLinearFilter; RAY.generateMipmaps = true; }
  const t = RAY.clone(); t.needsUpdate = true; return t;
}
export function matFluido(o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: 0, envMapIntensity: .22, toneMapped: false, side: o.lado || T.FrontSide, transparent: !!o.op, opacity: o.op || 1, depthWrite: !o.op });
  m.color.setScalar(.8); m.emissive.set(o.raya === 0 ? 0x1d242c : 0xffffff); if (o.raya !== 0) { m.emissiveMap = rayas(); m.emissiveIntensity = o.brillo || .3; } return m;
}
// pinta una geometría: f(u) da el color de la u de cada vértice (un anillo entero lleva el mismo)
const K = new T.Color();
export function pinta(g, f) {
  const n = g.attributes.position.count, U = g.userData.U, m = g.userData.m; let c = g.attributes.color; if (!c) { c = new T.BufferAttribute(new Float32Array(n * 3), 3); g.setAttribute('color', c); }
  for (let i = 0, k = 0; i < U.length; i++) { const q = f(U[i]); K.setRGB(q[0] / 255, q[1] / 255, q[2] / 255, T.SRGBColorSpace); for (let j = 0; j < m; j++, k++) c.setXYZ(k, K.r, K.g, K.b); } c.needsUpdate = true;
}
/* Un conducto lleno: poner(f, vel) lo pinta con el color de cada punto y le da su velocidad (negativa, en contra del eje).
   Con o.en, una lista de sitios, el mismo tramo se repite en cada tubo del haz. */
export function conducto(P, r, o = {}) {
  const g = o.geo || geoCano(P, r, o.n), m = matFluido(o), lam = o.raya || .7, x = o.en ? new T.InstancedMesh(g, m, o.en.length) : new T.Mesh(g, m);
  if (o.en) { const Q = new T.Matrix4(); o.en.forEach((p, i) => { Q.makeTranslation(...p); x.setMatrixAt(i, Q); }); x.frustumCulled = false; }
  if (m.emissiveMap) m.emissiveMap.repeat.x = g.userData.L / lam; x.castShadow = !o.op && !o.lado && o.sombra !== false; if (o.parte) x.userData.parte = o.parte; if (o.orden) x.renderOrder = o.orden; pinta(g, () => [200, 210, 220]);
  let v = 0; return { m: x, L: g.userData.L, poner(f, w) { if (f) pinta(g, f); if (w != null) v = w; }, mover(dt) { if (m.emissiveMap) m.emissiveMap.offset.x = (m.emissiveMap.offset.x - dt * v / lam) % 1; } };
}
// una lámina vertical de fluido, de alto h y ancho w: uv.x sube de 0 a 1; mira hacia z o, con lado, hacia x
export function geoLamina(h, w, lado, n = 18) {
  const g = new T.BufferGeometry(), pos = [], nor = [], uv = [], ix = [], U = []; for (let i = 0; i <= n; i++) { U.push(i / n); [-.5, .5].forEach((a, j) => { pos.push(...(lado ? [0, h * i / n, a * w] : [a * w, h * i / n, 0])); nor.push(...(lado ? [1, 0, 0] : [0, 0, 1])); uv.push(i / n, j); }); if (i < n) { const k = 2 * i; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.userData = { L: h, m: 2, U }; return g;
}
// una tubería de servicio: el vidrio y, por dentro, su fluido
export function tubo(puntos, r, o = {}) {
  const P = eje(puntos, o.codo || r * 3, o.paso || .5), g = new T.Group(), c = conducto(P, r * .74, { n: 12, raya: o.raya || .55 }), v = new T.Mesh(geoCano(P, r, 14), MAT.vidrio); v.renderOrder = 4; g.add(c.m, v); if (o.parte) g.userData.parte = o.parte; return { g, L: c.L, poner: c.poner, mover: c.mover };
}
/* Unas gotas por un camino: camino(u, i) da el punto y tono(u, i), su color. poner({ vel, tono, n }): vel en vueltas por segundo. */
export function gotas(n, tam, camino, o = {}) {
  const m = granos(n, o.geo || new T.SphereGeometry(tam, 9, 7), new T.MeshStandardMaterial({ roughness: .4, metalness: 0, envMapIntensity: .3, toneMapped: false, emissive: 0x3a434d, transparent: !!o.op, opacity: o.op || 1 })), G = m.userData; m.castShadow = false; if (o.orden) m.renderOrder = o.orden;
  let t = 0, v = .1, k = 1, f = () => [255, 255, 255];
  const A = { m, camino, poner(q) { if (q.vel != null) v = q.vel; if (q.tono) f = q.tono; if (q.n != null) k = q.n; if (q.camino) camino = q.camino; A.mover(0); },
    mover(dt) { t += dt * v; for (let i = 0; i < n; i++) { if (i >= n * k) { G.quitar(i); continue; } const u = ((azar(i, 1.3) + t) % 1 + 1) % 1, p = camino(u, i); if (!p) { G.quitar(i); continue; } G.poner(i, p[0], p[1], p[2], p[3] == null ? 1 : p[3], p[4] || 0, p[5] || 0, p[6] || 0); G.color(i, f(u, i)); } G.listo(); } };
  A.mover(0); return A;
}

/* ── Las piezas de acero ── */
// una boquilla con su brida, de p hacia dir; con o.flecha, la flecha del color de su fluido, hacia adentro (−1) o hacia afuera (1)
export function boquilla(p, dir, r, L, o = {}) {
  const g = new T.Group(), a = V(p), d = V(dir).normalize(), b = a.clone().addScaledVector(d, L), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d), f = brida(r * 1.75, 0, 0, 0, 'y', r * .72); f.position.copy(b); f.quaternion.copy(q);
  const t = new T.Mesh(geoCano([a, b], r, 18), MAT.lamina); t.castShadow = true; g.add(t, f); if (o.parte) g.userData.parte = o.parte;
  if (o.flecha) { const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .4, toneMapped: false, emissive: 0x2a3036 }), s = o.flecha, S = o.s || r * 5, c = b.clone().addScaledVector(d, .1 + S * .5), e = d.clone().multiplyScalar(s); g.add(varilla(c.clone().addScaledVector(e, -S * .5), c.clone().addScaledVector(e, S * .12), S * .085, m), flecha(m, ...c.clone().addScaledVector(e, S * .3).toArray(), e.toArray(), S * 1.25)); g.userData.tono = z => m.color.setRGB(z[0] / 255, z[1] / 255, z[2] / 255, T.SRGBColorSpace); g.userData.punta = c.toArray(); }
  g.userData.fin = b.toArray(); return g;
}
// un termómetro de carátula en su termopozo; aguja(f) la lleva de 0 a 1
export function termo(p, dir, r = .12, giro = 0) { const a = V(p), b = a.clone().addScaledVector(V(dir).normalize(), r * 1.9), g = new T.Group(), c = caratula(b.x, b.y, b.z, r, giro); g.add(varilla(a, b, r * .16), c); g.userData.poner = f => { c.userData.aguja.rotation.z = -(entre(f, 0, 1) - .5) * 1.5 * Math.PI; }; return g; }
// una silla de apoyo para un cuerpo horizontal de radio R con el eje a la altura yc
export function silla(x, y0, yc, R, w = .16, z = 0) {
  const s = new T.Shape(), a = R * .82, h = yc - y0, y = -Math.sqrt(R * R - a * a) * .82; s.moveTo(-a, -h); s.lineTo(a, -h); s.lineTo(a, y); s.absarc(0, 0, Math.hypot(a, y), Math.atan2(y, a), Math.atan2(y, -a), true); s.closePath();
  const m = malla(new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 20 }), MAT.estructura); m.rotation.y = Math.PI / 2; m.position.set(x - w / 2, yc, z); const g = new T.Group(); g.add(m, caja(w * 2, .05, a * 2.25, MAT.estructura, x, y0 + .025, z)); return g;
}
// una bomba centrífuga con su motor sobre una base; sal es su boca de descarga, hacia arriba
export function bombaMotor(x, z, s, lado = 1) {
  const g = new T.Group(), y = .34 * s, X = d => x + lado * d * s; g.add(caja(1.15 * s, .07 * s, .5 * s, MAT.concreto, X(.2), .035 * s, z), motor(X(.42), y, z, .17 * s, .52 * s));
  const v = cil(.2 * s, .17 * s, MAT.blanco, X(-.12), y, z), o = cil(.09 * s, .2 * s, MAT.acero, X(-.29), y, z), e = cil(.045 * s, .25 * s, MAT.acero, X(.07), y, z); [v, o, e].forEach(m => { m.rotation.z = Math.PI / 2; }); g.add(v, o, e, brida(.13 * s, X(-.4), y, z, 'x', .06 * s), cil(.075 * s, .26 * s, MAT.blanco, X(-.12), y + .24 * s, z), brida(.13 * s, X(-.12), y + .36 * s, z, 'y', .06 * s), caja(.06 * s, y, .2 * s, MAT.estructura, X(-.12), y / 2, z));
  g.userData.sal = [X(-.12), y + .38 * s, z]; g.userData.eje = [X(.4), y + .2 * s, z]; return g;
}
// una rebanada horizontal de un cilindro de eje x, entre las alturas a y b: la cámara de un paso o un trozo de disco
export function rebanada(R, a, b, l, mat, n = 14) {
  const s = new T.Shape(), f = y => Math.sqrt(Math.max(0, R * R - y * y)), P = []; for (let i = 0; i <= n; i++) { const y = a + (b - a) * i / n; P.push([f(y), y]); } for (let i = n; i >= 0; i--) { const y = a + (b - a) * i / n; P.push([-f(y), y]); }
  P.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); s.closePath(); const m = malla(new T.ExtrudeGeometry(s, { depth: l, bevelEnabled: false, steps: 1 }), mat); m.geometry.rotateY(Math.PI / 2); return m;
}

/* ── El corte ampliado de la pared: cada capa tiene el grueso de su parte en 1/U ── */
// las capas del modelo, de afuera hacia adentro (en las placas, del caliente al frío), en m²·K/W sobre el área de diseño
export function capas(R) {
  const t = R.tube, s = R.shell, g = R.geo, r = R.res, e = R.s, hs = R.hotShell, o = [], P = (n, x, tipo, c, h) => o.push({ n, r: isFinite(x) ? Math.max(0, x) : 0, tipo, c, h });
  const eq = R.eq, dd = g.d / g.di;
  if (eq === 'pl') { P('Película del caliente', 1 / s.h, 'p', 1, s.h); P('Ensuciamiento', e.rfHot, 'c'); P('Placa', R.Rw, 'm'); P('Ensuciamiento', e.rfCold, 'c'); P('Película del frío', 1 / t.h, 'p', 0, t.h); }
  else if (eq === 'dp') { P('Película del ánulo', 1 / s.h, 'p', hs, s.h); P('Ensuciamiento', r.fo || 0, 'c'); P('Pared', R.Rw, 'm'); P('Ensuciamiento', r.fi || 0, 'c'); P('Película del tubo', dd / t.h, 'p', !hs, t.h); }
  else if (eq === 'ac') { P('Película del aire', 1 / (s.etaO * s.h), 'p', 0, s.h); P('Ensuciamiento', r.fo || 0, 'c'); P('Pared', R.Rw, 'm'); P('Ensuciamiento', r.fi || 0, 'c'); P('Película del proceso', g.aO / (g.aI * t.h), 'p', 1, t.h); }
  else { P('Película de la coraza', 1 / s.h, 'p', hs, s.h); P('Ensuciamiento', hs ? e.rfHot : e.rfCold, 'c'); P('Pared', R.Rw, 'm'); P('Ensuciamiento', (hs ? e.rfCold : e.rfHot) * dd, 'c'); P('Película de los tubos', dd / t.h, 'p', !hs, t.h); }
  return o;
}
/* La muestra: un tubo cortado en escalones (o un trozo de placa con sus dos lados), sobre su pie. Va en (x, y, z), mirando
   hacia dir. poner(lista, k, tono): k lleva la resistencia a espesor. */
export function muestra(x, y, z, o = {}) {
  const G = new T.Group(), g = new T.Group(), plano = o.plano, C = [], S0 = o.s || 1.4; G.userData.parte = 'muestra'; g.position.set(x, y, z); g.rotation.y = o.giro || 0; g.scale.setScalar(S0);
  for (let i = 0; i < 5; i++) { const m = new T.MeshStandardMaterial({ roughness: .5, metalness: 0, envMapIntensity: .3, toneMapped: false, emissive: 0x10161c }), a = plano ? caja(1, 1.5, .5, m, 0, 0, 0) : cil(1, .16 + .1 * i, m, 0, 0, .08 + .05 * i, 64); if (!plano) a.rotation.x = Math.PI / 2; g.add(a); C.push({ a, m }); }
  const nucleo = plano ? null : cil(.24, .72, new T.MeshStandardMaterial({ roughness: .35, toneMapped: false, emissive: 0x10161c }), 0, 0, .36, 48); if (nucleo) { nucleo.rotation.x = Math.PI / 2; g.add(nucleo); }
  const fondo = plano ? caja(2.1, .07, .62, MAT.estructura, 0, -.785, 0) : caja(1.5, 1.5, .06, MAT.oscuro, 0, 0, -.035); g.add(fondo); G.add(g);
  const base = y - (plano ? .8 : .74) * S0; G.add(caja(.13, base, .13, MAT.estructura, x, base / 2, z - (plano ? 0 : .05)), caja(.8, .05, .6, MAT.estructura, x, .025, z)); g.updateMatrixWorld(true);
  const S = { g: G, r: [], s: S0, poner(L, k, tono, fuera) {
    // la película del lado de adentro queda pegada al núcleo, que es el fluido que corre por el tubo
    let a = plano ? -L.reduce((s, c) => s + c.r, 0) * k / 2 : .24; const N = L.length; S.r = [];
    for (let j = 0; j < N; j++) { const i = plano ? j : N - 1 - j, c = L[i], e = Math.max(.004, c.r * k), q = C[i], t = c.tipo === 'c' ? OCRE : c.tipo === 'm' ? [150, 162, 174] : tono(c.c); q.m.color.setRGB(t[0] / 255, t[1] / 255, t[2] / 255, T.SRGBColorSpace); q.m.metalness = c.tipo === 'm' ? .55 : 0; S.r[i] = [a, a + e]; if (plano) { q.a.scale.x = e; q.a.position.x = a + e / 2; } else q.a.scale.set(a + e, 1, a + e); a += e; }
    if (nucleo) { const t = tono(L[N - 1].c); nucleo.material.color.setRGB(t[0] / 255, t[1] / 255, t[2] / 255, T.SRGBColorSpace); }
  },
    // el punto de una capa en la planta: a un ángulo dado del tubo o a una altura de la placa
    en(i, w) { const [a, b] = S.r[i] || [0, 0], c = (a + b) / 2, p = plano ? new T.Vector3(c, w, .26) : new T.Vector3(c * Math.cos(w), c * Math.sin(w), .16 + .1 * i); return g.localToWorld(p).toArray(); } };
  return S;
}

// una pieza que solo está en unas escenas: escondida no se ve, no se señala ni cuenta para el encuadre
export function mostrar(g, si) { if (g.visible === si && g.userData.fuera === !si) return; g.visible = si; g.userData.fuera = !si; g.traverse(m => m.layers.set(si ? 0 : 5)); }

/* ── Las seis escenas de los equipos del capítulo 22 ── */
const T1 = x => un(x, 1, '°C'), kW = w => { const k = w / 1000; return num(k, k < 10 ? 2 : k < 1000 ? 1 : 0) + NB + 'kW'; }, kPa = p => p < 1000 ? un(p, 0, 'Pa') : un(p / 1000, 1, 'kPa'), m2 = a => un(a, a < 10 ? 2 : 1, 'm²');
const usd = x => 'US$' + NB + (x >= 1e6 ? num(x / 1e6, 2) + NB + 'millones' : num(Math.round(x / 10) * 10, 0)), kgs = m => un(m, m < 10 ? 2 : m < 100 ? 1 : 0, 'kg/s');
const MATE = { cs: [128, 138, 150], ss: [206, 214, 222], adm: [214, 176, 86], cuni: [206, 142, 108], ti: [160, 158, 186] }, may = s => s.charAt(0).toUpperCase() + s.slice(1);
export const ESC = ['dentro', 'balance', 'mldt', 'coef', 'ensuciamiento', 'costo'], cual = e => e.slice(e.indexOf('-') + 1);
/* Lo que necesitan las plantas en cada cambio: el perfil, la escala, las velocidades y las salidas del instante. */
export function datos(R, q, e) {
  const c = cual(e), sucio = c === 'ensuciamiento' && q && q.U, P = perfil(R, sucio ? q.U : 0), lo = Math.min(R.Tci, R.Thi), hi = Math.max(R.Tci, R.Thi), tono = escala(lo, hi), hs = R.hotShell, ok = R.bal.physical, D = { P, tono, lo, hi, hs, c, ok };
  D.Tho = sucio ? q.Tho : ok ? R.bal.Tho : R.Thi; D.Tco = sucio ? q.Tco : ok ? R.bal.Tco : R.Tci; D.Tsi = hs ? R.Thi : R.Tci; D.Tso = hs ? D.Tho : D.Tco; D.Tti = hs ? R.Tci : R.Thi; D.Tto = hs ? D.Tco : D.Tho;
  // la velocidad de cada lado, comprimida para que se vea correr lo lento y lo rápido
  const w = u => u == null || !isFinite(u) ? .5 : entre(.52 * Math.pow(u, .6), .06, 1.5); D.vt = w(R.tube && R.tube.u); D.vs = w(R.steam ? 1 : R.shell && R.shell.u); D.metal = c === 'costo' ? MATE[R.mat.id] || MATE.cs : null; return D;
}
const tam = w => entre(.7 + .16 * Math.log10(Math.max(w, 20) / 100), .62, 1.15);
export const potencias = (R, s) => { const e = M.econ(R, s); return { ...e, st: tam(e.Wt), ss: tam(e.Ws) }; };
export function comun(q) {
  const AC = q === 'ac', PL = q === 'pl', id = c => q + '-' + c, est = R => M.estadoDe(R.s, q);
  const nh = AC ? 'el proceso' : 'el caliente', nc = AC ? 'el aire' : 'el frío', capa = p => un(p, 0, 'W/(m²·K)');
  function rotulos(f, R0, st, t, A, escena) {
    const R = R0[q], c = cual(escena), b = R.bal, ok = b.physical, a = A.an, D = datos(R, t, escena), sc = R.spec, e = [], s = est(R0), L = (en, lado, tt, v, o) => en && e.push({ en, lado, t: tt, v, ...o });
    const hf = R.steam ? 'el vapor' : /agua/.test(R.hf.short + R.cf.short) && R.hf.short === R.cf.short ? 'el caliente' : R.hf.short, cf = R.cf.short; const F = n => n.replace(/^el /, '');
    if (!ok) { L(a.hi, a.lhi, 'Entra ' + F(hf), T1(R.Thi)); L(a.ci, a.lci, 'Entra ' + cf, T1(R.Tci)); L(a.medio, 'a', 'Sin intercambio', 'el caliente no está sobre el frío', { clase: 'mal' }); return e; }
    if (c === 'dentro') {
      L(a.hi, a.lhi, 'Entra ' + F(hf), T1(R.Thi)); L(a.ho, a.lho, R.steam ? 'Sale el condensado' : 'Sale ' + F(hf), T1(D.Tho)); L(a.ci, a.lci, 'Entra ' + cf, T1(R.Tci)); L(a.co, a.lco, 'Sale ' + cf, T1(D.Tco)); L(a.medio, a.lmedio || 'a', 'Calor', kW(b.Q)); if (A.detalle) L(A.detalle(R)[0], A.detalle(R)[1], ...A.detalle(R).slice(2));
    }
    if (c === 'balance') {
      const lim = sc.target === 'hot' && sc.limit != null, hot = sc.target === 'hot', cl = !sc.met ? 'mal' : ''; const obj = [hot ? a.ho : a.co, hot ? a.lho : a.lco, 'Salida pedida ' + (hot ? 'a ' : 'a ') + T1(sc.goal), 'sale a ' + T1(hot ? D.Tho : D.Tco), { clase: cl }];
      L(a.hi, a.lhi, may(nh) + ' cede', kW(b.Q)); L(...obj); if (lim) L(a.co, a.lco, 'Retorno, hasta ' + T1(sc.limit), T1(D.Tco), { clase: D.Tco > sc.limit + .05 ? 'mal' : '' }); else L(hot ? a.co : a.ho, hot ? a.lco : a.lho, 'Sale ' + (hot ? cf : R.steam ? 'el condensado' : F(hf)), T1(hot ? D.Tco : D.Tho));
      L(a.ci, a.lci, 'Caudal ' + (AC ? 'de aire' : 'del frío'), kgs(M.mstate(s).mc) + (lim && isFinite(sc.mcNeed) ? '; mínimo ' + num(sc.mcNeed, 2) : ''), { clase: lim && M.mstate(s).mc < sc.mcNeed ? 'mal' : '' }); L(a.medio, a.lmedio || 'a', 'Pide el objetivo', sc.physical ? kW(sc.Q) : 'no es posible', { clase: sc.physical ? '' : 'mal' });
    }
    if (c === 'mldt') {
      const p = R.arr === 'paralelo', x1 = p ? R.Thi - R.Tci : R.Thi - b.Tco, x2 = p ? b.Tho - b.Tco : b.Tho - R.Tci;
      L(a.hi, a.lhi, 'ΔT donde entra ' + nh, un(x1, 1, 'K')); L(a.ho, a.lho, 'ΔT donde sale ' + nh, un(x2, 1, 'K')); L(a.f1 || a.medio, 'a', 'Media logarítmica', isFinite(R.LMTD) ? un(R.LMTD, 1, 'K') : 'sin dato'); L(a.f2 || a.medio, a.lf2 || 'b', 'Factor F', R.steam || q === 'dp' ? '1' : R.Fr.ok ? num(R.F, 3) : 'imposible', { clase: !R.steam && q !== 'dp' && (!R.Fr.ok || R.F < .75) ? 'mal' : '' });
      L(a.f3 || a.co, a.lf3 || a.lco, 'Área instalada', m2(R.Aav) + ', NTU ' + num(R.rate.NTU, 2)); L(a.f4, a.lf4, 'Efectividad', 'ε = ' + num(R.rate.eps, 3));
    }
    if (c === 'coef' || c === 'ensuciamiento') {
      const C = capas(R), tot = C.reduce((x, k) => x + k.r, 0), m = A.muestra, pc = r => pct(r / tot), an = PL ? [.5, 0, .62, 0, -.7] : [2.5, 0, 1.1, 0, -2.5];
      if (c === 'coef') {
        const u = (i, l) => L(m.en(i, an[i]), l, C[i].n, 'h = ' + capa(C[i].h) + ', ' + pc(C[i].r)); u(0, 'i'); u(4, PL ? 'b' : 'i');
        const fo = C[1].r + C[3].r, k = C[1].r >= C[3].r ? 1 : 3; if (fo > 0) L(m.en(k, PL ? .7 : 1.35), 'a', 'Ensuciamiento', pc(fo) + ' de 1/U', { sube: PL ? .25 : .95 }); L(m.en(2, PL ? .7 : -1.4), PL ? 'a' : 'b', C[2].n, pc(C[2].r) + ' de 1/U', { sube: PL ? fo > 0 ? .75 : .25 : (m.r[0][1] - m.r[2][1]) * m.s + .1 });
        L(a.ut || a.medio, a.lut || 'a', 'U de diseño', capa(R.Ud)); if (R.dPt != null) L(a.dt, a.ldt, 'Caída ' + (PL ? 'del frío' : 'en ' + (q === 'dp' ? 'el tubo' : 'los tubos')), kPa(R.dPt), { clase: R.dPt > R.dpLimT ? 'mal' : '' }); if (R.dPs != null && !R.steam) L(a.ds, a.lds, 'Caída ' + (PL ? 'del caliente' : AC ? 'del aire' : q === 'dp' ? 'en el ánulo' : 'en la coraza'), kPa(R.dPs), { clase: R.dPs > (AC ? 250 : R.dpLimS) ? 'mal' : '' });
      } else {
        const z = t || { U: R.Ud, rf: 0, Tho: b.Tho, Tco: b.Tco }, hot = R.target === 'hot', x = hot ? z.Tho : z.Tco, g = hot ? s.Tho : s.Tco, mal = hot ? x > g + .05 : x < g - .05;
        L(m.en(C[1].r >= C[3].r ? 1 : 3, PL ? .3 : 1.9), 'a', 'Ensuciamiento', z.rf > 0 ? num(z.rf * 1e4, 1) + NB + '× 10⁻⁴ m²·K/W' : 'ninguno en el diseño', { sube: PL ? .8 : .95 }); L(a.ut || a.medio, a.lut || 'a', 'U con ' + num(z.t || 0, 1) + NB + 'meses', capa(z.U) + '; limpio, ' + num(M.foulingRun(R, s.months, s.tau, s.months, 1)[0].U, 0));
        L(hot ? a.ho : a.co, hot ? a.lho : a.lco, 'Sale ' + (hot ? F(hf) : cf), T1(x) + '; se pide ' + T1(g), { clase: mal ? 'mal' : '' }); L(hot ? a.co : a.ho, hot ? a.lco : a.lho, 'Sale ' + (hot ? cf : R.steam ? 'el condensado' : F(hf)), T1(hot ? z.Tco : z.Tho));
      }
    }
    if (c === 'costo') {
      const k = M.econ(R, s), hs = R.hotShell; L(a.medio, a.lmedio || 'a', 'Compra', usd(k.buy)); L(a.f1 || a.medio, 'a', (PL ? 'Placas' : 'Tubos') + ' de ' + (/^Cu-/.test(R.mat.name) ? R.mat.name : R.mat.name.charAt(0).toLowerCase() + R.mat.name.slice(1)), m2(R.Aav)); L(a.f3 || a.co, a.lf3 || a.lco, 'Capital por año', usd(k.capY)); L(a.f4, a.lf4, 'Total por año', usd(k.totY));
      if (k.Wt > 0) L(a.bt, a.lbt || 'b', 'Bomba ' + (AC ? 'del proceso' : hs ? 'del frío' : 'del caliente'), kW(k.Wt)); if (k.Ws > 0) L(a.bs, a.lbs || 'b', AC ? 'Ventiladores' : 'Bomba ' + (hs ? 'del caliente' : 'del frío'), kW(k.Ws));
    }
    return e;
  }
  const tiempo = {
    escenas: [id('ensuciamiento')], inicial: .6, seg: 14, etiqueta: 'Avance de la campaña', boton: 'Ensuciar', repetir: 'Repetir', puede: R => R[q].bal.physical,
    en(R0, p) { const R = R0[q], s = est(R0); if (!R.bal.physical) return null; const F = M.foulingRun(R, s.months, s.tau, s.months, 60), k = p * 60, i = Math.min(59, Math.floor(k)), z = {}; for (const x in F[0]) z[x] = F[i][x] + (F[i + 1][x] - F[i][x]) * (k - i); return z; },
    reloj: (R0, z) => z ? [num(z.t, 1) + NB + 'meses', ' de ' + num(est(R0).months, 0) + ' entre limpiezas'] : ['sin intercambio', '']
  };
  return { rotulos, tiempo, escenas: Object.fromEntries(ESC.map(c => [id(c), c])), leyenda: (R0, st, f, t, e) => cual(e) === 'costo' ? '' : leyendaT(Math.min(R0[q].Tci, R0[q].Thi), Math.max(R0[q].Tci, R0[q].Thi)), id, est };
}
// el corte de la pared en las escenas que lo usan: el grueso sale de las resistencias y, en la campaña, crece con el tiempo
export function ponerMuestra(A, R, D, q) {
  const on = D.c === 'coef' || D.c === 'ensuciamiento', G = A.muestra.g; mostrar(G, on); if (!on) return;
  const C = capas(R), tono = c => D.tono(c ? R.Thi - (R.Thi - D.Tho) * .5 : R.Tci + (D.Tco - R.Tci) * .5), tot = C.reduce((s, k) => s + k.r, 0) || 1, ancho = A.plano ? 1.9 : .5;
  if (D.c === 'coef') { A.muestra.poner(C, ancho / tot, tono); return; }
  // de la capa limpia a la U del instante: lo que crece es el ensuciamiento, repartido como en el diseño
  const cl = C.filter(k => k.tipo !== 'c').reduce((s, k) => s + k.r, 0), f = C[1].r + C[3].r, s = M.estadoDe(A.R0.s, R.eq), U0 = R.bal.physical ? M.foulingRun(R, s.months, s.tau, s.months, 1)[0].U : R.Uc, rf = q ? q.rf : 0, k = 1 / U0 / (cl || 1), L = C.map(x => ({ ...x, r: x.tipo === 'c' ? rf * (f > 0 ? x.r / f : .5) : x.r * k })), fin = 1 / U0 + Math.max(s.rfHot + s.rfCold, 1 / Math.max(R.Ud, 1) - 1 / U0, 1e-6);
  A.muestra.poner(L, ancho / fin, tono);
}
export { M, T1, kW, kPa, m2, usd, may };
