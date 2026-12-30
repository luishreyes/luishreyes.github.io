/* La tamizadora de golpeteo con la pila del resultado: cada tamiz con su abertura y con lo que retiene, el fondo abajo, el
   martillo en su torre y la caja con el temporizador. La mitad de adelante de los aros es de vidrio. */
import { T, MAT, caja, cil, barra, malla, granos, azar } from '../piezas3d.js';
import { MM, taller, sector, cz, cx, pernos, geoMat, matGrano, colorMat, tono, entre, leyendaDe, tam } from './piezas.js';
const XL = window.XL, { un, num, NB } = XL, K = 1 / 13, PI = Math.PI, RI = 9.9, RO = 10.35, LENTO = 5;   // la órbita y el golpe van cinco veces más despacio
export const firma = R => [R.rows.map(x => x.a).join('-'), R.mat.id].join();
// la malla de un tamiz: una tela de alambre dibujada con tantos hilos como los que caben con esa abertura
let tela = null;
function malla8(a) { if (!tela) { const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'); k.fillStyle = '#000'; k.fillRect(0, 0, 64, 64); k.fillStyle = '#fff'; k.fillRect(0, 0, 14, 64); k.fillRect(0, 0, 64, 14); tela = new T.CanvasTexture(c); tela.wrapS = tela.wrapT = T.RepeatWrapping; tela.anisotropy = 8; } const m = tela.clone(); m.needsUpdate = true; const n = entre(2 * RI / (a / 1e4 * 1.25), 2, 54); m.repeat.set(n, n); return new T.MeshStandardMaterial({ color: 0xd7dfe6, metalness: .7, roughness: .4, side: T.DoubleSide, alphaMap: m, transparent: true, depthWrite: false }); }
export function armar(R) {
  const Q = taller(K), P = Q.parte, geo = geoMat(R.mat.id), mg = matGrano(), n = R.rows.length, h = Math.min(5.08, 38 / (n + 1)), y0 = 30, top = y0 + (n + 1) * h, yb = top + 1.7, zt = -23;
  /* la caja con el motor, el temporizador, los botones y la placa */
  P('caja', caja(52, 24.5, 48, MM.pintura, 0, 14, -6), caja(53, 1.6, 49, MM.pinturaOsc, 0, 26.4, -6)); [[-22, -26], [22, -26], [-22, 14], [22, 14]].forEach(([x, z]) => P('caja', cil(2.4, 1.8, MAT.caucho, x, .9, z, 20)));
  P('caja', caja(43, 19, .5, MM.pinturaOsc, 0, 14, 18.2), pernos([[-20, 6], [20, 6], [-20, 22], [20, 22]], 18.6, .6)); for (let i = 0; i < 6; i++) P('caja', caja(.4, .8, 26, MAT.oscuro, 26.1, 7 + i * 1.7, -10));
  const lcd = document.createElement('canvas'); lcd.width = 256; lcd.height = 112; const lx = new T.CanvasTexture(lcd); lx.colorSpace = T.SRGBColorSpace; const pan = malla(new T.PlaneGeometry(15, 6.6), new T.MeshBasicMaterial({ map: lx }), -8, 16, 19.05, false); P('temporizador', caja(17, 8.4, .8, MAT.oscuro, -8, 16, 18.6), pan);
  [[5, MAT.azul], [11, MAT.rojo]].forEach(([x, m]) => P('caja', cz(2, .8, MAT.acero, x, 16, 18.8, 24), cz(1.5, 1.4, m, x, 16, 19.2, 24))); P('caja', caja(4, 6, .8, MAT.oscuro, 17, 16, 18.8), caja(1.4, 2.6, 1.8, MM.filo, 17, 16.6, 19.4));
  /* la torre, la corredera y el martillo */
  P('torre', caja(16, yb + 24 - 27, 12, MM.pintura, 0, (27 + yb + 24) / 2, -25), caja(17.4, 2, 13.4, MM.pinturaOsc, 0, yb + 25, -25), caja(3.6, yb - 34, .5, MAT.oscuro, 0, (yb + 40) / 2 + 2, -18.8), pernos([[-6.4, yb + 21], [6.4, yb + 21], [-6.4, 31], [6.4, 31]], -18.6, .7)); const zp = -15.4, yp = yb + 12.5; P('torre', caja(7, 7, 3.4, MM.desgaste, 0, yp, -17.4), cx(1.4, 11, MAT.acero, 0, yp, zp, 20)); [-1, 1].forEach(s => P('torre', caja(1.4, 5, 6, MM.desgaste, s * 4.2, yp, -15.4)));
  const mar = new T.Group(); mar.position.set(0, yp, zp); P('martillo', mar); mar.add(caja(4.4, 2.6, 24, MM.fundido, 0, 0, 11), cx(2.4, 6, MM.fundido, 0, 0, 0, 24), cil(3.6, 6.4, MM.desgaste, 0, -4.6, 15.4, 32), cil(2.6, 2.4, MM.filo, 0, -8.8, 15.4, 28), cil(1.3, 2, MAT.acero, 0, 1.9, 15.4, 6));
  /* lo que se mueve con la órbita: el plato, las varillas con sus perillas, la barra y la pila */
  const pl = new T.Group(); P('pila', pl); pl.add(cil(4.2, 2, MAT.acero, 0, 28.2, 0, 28), caja(40, 1.3, 25, MM.desgaste, 0, y0 - .7, 0)); P('caja', malla(new T.CylinderGeometry(4.8, 8.4, 1.6, 36), MAT.caucho, 0, 27.4, 0));
  [-1, 1].forEach(s => pl.add(cil(.85, yb + 6 - y0, MAT.acero, s * 17, (yb + 6 + y0) / 2, 0, 16), cil(1.6, 1.1, MAT.acero, s * 17, y0 + .5, 0, 6), cil(2.2, 1.6, MAT.oscuro, s * 17, yb + 2.4, 0, 14), caja(13.4, 1.2, 3.2, MM.desgaste, s * 12.2, yb + .9, 0))); const cor = malla(new T.TorusGeometry(4.8, .9, 10, 40), MM.desgaste, 0, yb + .9, 0); cor.rotation.x = PI / 2; pl.add(cor);
  const aro8 = (y, r = RO, g = .32) => { const m = malla(new T.TorusGeometry(r, g, 10, 64), MAT.acero, 0, y, 0); m.rotation.x = PI / 2; return m; }, medio = (y, l, r = RO) => { const a = malla(new T.CylinderGeometry(r, r, l, 40, 1, true, PI / 2, PI), MAT.lamina, 0, y + l / 2, 0), b = malla(new T.CylinderGeometry(r, r, l, 40, 1, true, -PI / 2, PI), MM.puerta, 0, y + l / 2, 0, false); b.renderOrder = 6; return [a, b]; };
  // de abajo arriba: el fondo y los tamices; el nivel 0 de la lista es el más grueso, que va arriba
  pl.add(cil(RO, .4, MAT.acero, 0, y0 + .2, 0, 56), ...medio(y0, h), aro8(y0 + h - .2)); const N = [], CAP = 130, base = i => y0 + (n - i) * h; for (let i = 0; i < n; i++) { const y = base(i), m = malla(new T.CircleGeometry(RI, 56), malla8(R.rows[i].a), 0, y + .5, 0, false); m.rotation.x = -PI / 2; m.renderOrder = 3; pl.add(...medio(y, h), aro8(y + h - .2), aro8(y + .15, RO, .16), m); }
  pl.add(cil(RO + .3, .7, MM.desgaste, 0, top + .3, 0, 56), cil(5, 1, MM.desgaste, 0, top + 1.1, 0, 40), cil(1.9, 2.4, MAT.tela, 0, top + 2.6, 0, 24));
  /* lo retenido: un lecho por tamiz, con sus granos encima */
  const perfil = [[.001, 1], [.35, .97], [.7, .84], [.9, .62], [1, .42], [1, 0]].map(p => new T.Vector2(...p)), nuc = matGrano(); nuc.flatShading = false; for (let i = 0; i <= n; i++) { const m = malla(new T.LatheGeometry(perfil, 40), nuc, 0, base(i) + (i < n ? .55 : .42), 0, false); pl.add(m); N.push(m); }
  const M = granos(CAP * (n + 1) + 70, geo, mg); pl.add(M); let t = 20, H = [], RG = [], VOL = [], C = null, ult = ''; const alto = u => u < .35 ? 1 - .086 * u : u < .7 ? .97 - .37 * (u - .35) : u < .9 ? .84 - 1.1 * (u - .7) : .62 - 2 * (u - .9);
  const A = { G: Q.G, Q, n, h, base, top, yb, yp };
  A.poner = (R, st, q, e) => {
    const c = colorMat(R), k = tono(c, 0, .82); C = c; nuc.color.setRGB(k[0] / 255, k[1] / 255, k[2] / 255, T.SRGBColorSpace); const ret = [...R.rows.map(x => x.ret), R.fondo];
    H = ret.map(v => v < .05 ? 0 : Math.max(.28, h * .84 * Math.min(1, Math.pow(v / 55, .8)))); RG = ret.map((v, i) => { const a = i < n ? R.rows[i].a : R.rows[n - 1].a * .5, b = i ? R.rows[i - 1].a : R.rows[0].hi || a * 1.4; return entre(Math.sqrt(a * b) / 2e4, .2, Math.min(2.1, h * .42)); }); VOL = ret.map(v => PI * RI * RI * h * .84 * Math.pow(v / 55, .8)); A.mover(0);
  };
  A.mover = dt => {
    t += dt; const c = t % 24, av = c < 13 ? 1 - Math.pow(1 - c / 13, 2) : 1, w = 278 / 60 * 2 * PI / LENTO * t; pl.position.set(.72 * Math.sin(w), 0, .28 * Math.sin(2 * w));
    // el martillo sube y cae: un golpe cada 60/150 s, cinco veces más despacio
    const g = (t * 150 / 60 / LENTO) % 1, s = g < .72 ? Math.sin(PI / 2 * g / .72) : Math.max(0, 1 - Math.pow((g - .72) / .16, 2)); mar.rotation.x = -.115 * s;
    H.forEach((v, i) => { const y = v * (av * .97 + .03); N[i].visible = v > .5; N[i].scale.set(RI - .15, Math.max(.01, y - RG[i] * .7), RI - .15); for (let j = 0; j < CAP; j++) { const k = i * CAP + j, r = RG[i] * (.75 + .5 * azar(k, 3.1)), lleva = Math.min(CAP * Math.min(1, 1 / RG[i] / RG[i]) + 3, Math.ceil(1.3 * VOL[i] / (4.19 * RG[i] ** 3)), Math.ceil(CAP * Math.min(1, v / .28))); if (!v || j >= lleva || (v < .5 && azar(k, 2.7) > av + .05)) { M.userData.quitar(k); continue; } const u = Math.sqrt((j + .5) / lleva), a = j * 2.39996 + i, R1 = (RI - r - .1) * u; M.userData.poner(k, R1 * Math.cos(a), base(i) + .55 + Math.max(r * .8, y * alto(u) - r * .2 + .12 * Math.abs(Math.sin(w * 1.7 + k)) * r), R1 * Math.sin(a), r, azar(k, 4.1) * 6, azar(k, 5.3) * 6, azar(k, 6.7) * 6); M.userData.color(k, tono(C, k)); } });
    // los que bajan: cada uno llega hasta el tamiz que le toca según la distribución
    const ac = []; let s0 = 0; R0().forEach(v => { s0 += v; ac.push(s0); }); for (let j = 0; j < 70; j++) { const k = CAP * (n + 1) + j, f = (azar(j, 1.9) + t * .16) % 1, z = azar(j + Math.floor(azar(j, 1.9) + t * .16) * 71, 7.7) * s0; let i = ac.findIndex(v => z <= v); if (i < 0) i = n; if (c > 14.5 || !H[i]) { M.userData.quitar(k); continue; } const a = azar(j, 2.3) * 2 * PI, q = (RI - 1.5) * Math.sqrt(azar(j, 4.9)), ya = top - .8, yf = base(i) + .6 + H[i] * av * .8, r = RG[i]; M.userData.poner(k, q * Math.cos(a), ya + (yf - ya) * f, q * Math.sin(a), Math.min(r, .9), a + 4 * f, 3 * f, 0); M.userData.color(k, tono(C, j)); }
    M.userData.listo(); const m = Math.floor(c / 24 * 10), seg = Math.floor((c / 2.4 % 1) * 6) * 10, tx = String(Math.min(10, m)).padStart(2, '0') + ':' + String(seg).padStart(2, '0'); if (tx !== ult) { ult = tx; const x = lcd.getContext('2d'); x.fillStyle = '#0c1a26'; x.fillRect(0, 0, 256, 112); x.fillStyle = '#FFF500'; x.font = '600 78px "ff-dax-pro", "Archivo Variable", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tx, 128, 60); lx.needsUpdate = true; }
  };
  const R0 = () => A.ret || R.rows.map(x => x.ret).concat(R.fondo), pon = A.poner; A.poner = (R, ...x) => { A.ret = [...R.rows.map(v => v.ret), R.fondo]; pon(R, ...x); }; return A;
}
export const alt = 'La tamizadora de golpeteo en tres dimensiones: la pila de tamices abierta por delante, con lo que retiene cada uno, el fondo, el martillo en su torre y la caja con el temporizador.';
export const focos = { todo: { dir: [-.42, .24, 1], margen: { x: 1.12, y: 1.05 } }, pila: { partes: ['pila'], dir: [-.2, .2, 1], margen: { x: 1.3, y: 1.08 } } };
export const escenas = { distribucion: 'pila', tamizadora: 'todo' };
export const irA = { pila: 'distribucion', martillo: 'tamizadora', torre: 'tamizadora', caja: 'tamizadora', temporizador: 'tamizadora' };
const ab = R => R.rows.map((x, i) => ({ ...x, i }));
export function rotulos(f, R, st, q, A) {
  const y = i => A.base(i) + A.h * .5, en = (i, s) => A.Q.en(s * RO, y(i), 0), pc = v => un(v, 1, '%'), n = R.rows.length;
  if (f === 'pila') { // los que más retienen, en su sitio, y el fondo
    const L = ab(R).sort((a, b) => b.ret - a.ret).slice(0, A.h > 4.5 ? 5 : 4).sort((a, b) => a.i - b.i).map(x => ({ en: en(x.i, x.i % 2 ? -1 : 1), lado: x.i % 2 ? 'i' : 'd', corre: .85, t: x.m, v: 'retiene ' + pc(x.ret) }));
    return [...L, { en: en(n, n % 2 ? -1 : 1), lado: n % 2 ? 'i' : 'd', corre: .85, t: 'Fondo', v: 'recibe ' + pc(R.fondo) }]; }
  const a = R.rows[0], z = R.rows[n - 1], m = ab(R).sort((p, q) => q.ret - p.ret)[0];
  return [{ en: A.Q.en(3.6, A.yp - 4, 0), lado: 'd', corre: 1.1, t: 'Martillo', v: '150 golpes por minuto' }, { en: en(0, -1), lado: 'i', corre: 1.2, t: 'Primer tamiz, ' + a.m, v: 'retiene ' + pc(a.ret) }, m.i > 0 && m.i < n - 1 && { en: en(m.i, 1), lado: 'd', corre: 1.2, t: 'El más cargado, ' + m.m, v: 'retiene ' + pc(m.ret) }, { en: en(n - 1, -1), lado: 'i', corre: 1.2, t: 'Último tamiz, ' + z.m, v: 'retiene ' + pc(z.ret) }, { en: en(n, 1), lado: 'd', corre: 1.2, t: 'Fondo', v: 'recibe ' + pc(R.fondo) }, { en: A.Q.en(-16.5, 16, 19), lado: 'i', corre: 1, t: 'Temporizador', v: 'ensayo de 10 min' }];
}
export const leyenda = R => 'Cámara lenta, 1/' + LENTO + (R.rows.at(-1).a < 4000 ? '; granos finos ampliados' : '') + (R.rows[0].a > 32000 ? ' y gruesos reducidos' : '');
export const nombres = {
  pila: R => ['Pila de ' + num(R.rows.length, 0) + ' tamices', 'Del ' + R.rows[0].m + ' arriba al ' + R.rows.at(-1).m + ' abajo, y el fondo'], martillo: () => ['Martillo', 'Golpea el corcho de la tapa y hace saltar las partículas'], torre: () => ['Torre', 'Guía el martillo'], caja: () => ['Caja', 'Lleva el motor y la excéntrica que mueve la pila'], temporizador: () => ['Temporizador', 'Cuenta los 10 min del ensayo']
};
