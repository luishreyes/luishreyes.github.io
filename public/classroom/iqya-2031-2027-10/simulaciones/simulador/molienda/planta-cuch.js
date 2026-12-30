/* El molino de cuchillas: un rotor con tres cuchillas que pasan rozando dos cuchillas fijas de la carcasa. La criba de
   abajo deja salir los trozos que caben. La carcasa se abre por el eje, como la de un molino real; la tapa es de vidrio. */
import { T, MAT, caja, cil, azar } from '../piezas3d.js';
import { MM, taller, prisma, sector, cz, tz, pernos, vuelta, plinto, chumacera, polea, correas, enCorrea, rMotor, motorZ, tolva, banda, monton, lleno, geoMat, matGrano, simular, granosSim, lluvia, criba, plano, px, entre, colorDe, rotulosDe, leyendaDe, nombresDe, tam, cap, kwMot } from './piezas.js';
const XL = window.XL, { un, num, NB } = XL, K = 1 / 34, S = .194, YC = 112, RC = 40, W = 28, PI = Math.PI;
const FIJAS = [.38 * PI, -.08 * PI], NK = 3, VEL = 8;   // las cuchillas fijas (ángulo hacia arriba), las del rotor y su giro, rad/s

/* La simulación del corte, en las mismas unidades de anima.js (y hacia abajo): los trozos caen, el rotor los arrastra, y
   uno que está frente a una cuchilla fija cuando pasa la del rotor se parte en dos; sale el que cabe por la criba. */
class Corte {
  constructor() { this.P = []; this.ang = 0; this.t = 0; this.sp = 0; this.kind = 'cuch'; this.geo = { cx: 450, cy: 249, Rc: RC / S, rr: 21 / S, hole: 4 }; }
  configure() { } feedR() { return 12; } prodR() { return 2.5; }
  step(d) {
    const dt = Math.min(d, 1 / 30) / 3, g = this.geo, P = this.P, rk = g.Rc * .955;
    for (let s = 0; s < 3; s++) {
      this.t += dt; const a0 = this.ang; this.ang += VEL * dt;
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; let x = p.x - g.cx, y = p.y - g.cy, d = Math.hypot(x, y) || 1, a = Math.atan2(y, x); p.vy += 900 * dt; p.vx *= 1 - .8 * dt; p.vy *= 1 - .8 * dt;
        // la cuchilla que viene detrás empuja el trozo hacia la pared con la rapidez de la punta
        const u = ((a - this.ang) % (2 * PI / NK) + 2 * PI / NK) % (2 * PI / NK), D = d * u; if (d > g.rr && d < rk + p.r && D < p.r + VEL * d * dt * 1.5) { const vt = VEL * d, tx = -y / d, ty = x / d, v0 = p.vx * tx + p.vy * ty; if (v0 < vt) { p.vx += (vt - v0) * tx + 40 * x / d; p.vy += (vt - v0) * ty + 40 * y / d; } }
        p.x += p.vx * dt; p.y += p.vy * dt; x = p.x - g.cx; y = p.y - g.cy; d = Math.hypot(x, y) || 1; a = Math.atan2(y, x);
        if (d + p.r > g.Rc) { if (a > .18 * PI && a < .82 * PI && p.r <= g.hole) { P.splice(i, 1); continue; } const m = (g.Rc - p.r) / d, vn = (p.vx * x + p.vy * y) / d; p.x = g.cx + x * m; p.y = g.cy + y * m; if (vn > 0) { p.vx -= 1.25 * vn * x / d; p.vy -= 1.25 * vn * y / d; } }
        else if (d - p.r < g.rr) { const m = (g.rr + p.r) / d, vn = (p.vx * x + p.vy * y) / d; p.x = g.cx + x * m; p.y = g.cy + y * m; if (vn < 0) { p.vx -= 1.2 * vn * x / d; p.vy -= 1.2 * vn * y / d; } }
        // el corte
        if (p.r > g.hole && d + p.r > g.Rc * .8) for (const f of FIJAS) { const da = Math.abs(Math.atan2(Math.sin(a + f), Math.cos(a + f))), pasa = ((-f - a0) % (2 * PI / NK) + 2 * PI / NK) % (2 * PI / NK) < VEL * dt * 1.5; if (pasa && da * d < p.r * 2.2 + 8) { const r = p.r * .74; P.push({ ...p, r, x: p.x + r * .7 * y / d, y: p.y - r * .7 * x / d, vx: p.vx * .4, _a: undefined }); p.r = r; p.vx *= .8; break; } }
      }
      // los trozos no se enciman
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j], x = b.x - a.x, y = b.y - a.y, q = (a.r + b.r) * .85; if (x > q || x < -q || y > q || y < -q) continue; const d = Math.hypot(x, y) || 1; if (d < q) { const m = (q - d) / d * .35; a.x -= x * m; a.y -= y * m; b.x += x * m; b.y += y * m; } }
      this.sp += dt; if (this.sp > .2 && P.length < 95) { this.sp = 0; const r = this.feedR() * (.75 + .5 * Math.random()); P.push({ x: g.cx - 88 + 60 * (Math.random() - .5), y: g.cy - g.Rc * .93, vx: 20, vy: 160, r }); }
    }
  }
}
export const firma = R => [R.motor, R.mat.id].join();
export function armar(R, st) {
  const Q = taller(K), P = Q.parte, geo = geoMat(R.mat.id), mg = matGrano(), arco = (a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => [(RC + .4) * Math.cos(a0 + (a1 - a0) * i / n), YC + (RC + .4) * Math.sin(a0 + (a1 - a0) * i / n)]), pl = (L, z0, z1, m, b) => prisma(L, z0, z1, m, [], b);
  /* el bastidor de perfiles: cuatro patas, los largueros y el pedestal de atrás */
  P('bastidor', plinto(-72, 72, -36, -14, 8), plinto(-72, 72, 14, 36, 8));
  [-1, 1].forEach(s => { [-24, 24].forEach(z => P('bastidor', caja(8, YC - 38, 8, MM.pintura, s * 58, 8 + (YC - 38) / 2, z), caja(17, 2.4, 14, MM.pintura, s * 58, 9.2, z))); P('bastidor', caja(10, 8, 64, MM.pintura, s * 58, YC - 27, 0), caja(5, 5, 42, MM.pintura, s * 58, 24, 0)); });
  /* la carcasa partida por el eje: dos bloques abajo, dos arriba, con sus bridas y sus pernos */
  const e = .012 * PI; [[1, -.18 * PI, -e, 56], [-1, -.82 * PI, -PI + e, 56]].forEach(([s, a0, a1]) => P('carcasa', pl([...arco(a0, a1), [s * 62, YC - .6], [s * 62, YC - 6], [s * 56, YC - 8], [s * 56, YC - 23], [s * 37, YC - 25]], -W - 2, W + 2, MM.pintura)));
  P('carcasa', pl([...arco(e, .47 * PI, 20), [3.8, YC + 47], [40, YC + 47], [55, YC + 30], [56, YC + 8], [62, YC + 6], [62, YC + .6]], -W - 2, W + 2, MM.pintura), pl([...arco(PI - e, .8 * PI), [-32.6, YC + 47], [-44, YC + 47], [-55, YC + 30], [-56, YC + 8], [-62, YC + 6], [-62, YC + .6]], -W - 2, W + 2, MM.pintura));
  P('carcasa', pernos([-1, 1].flatMap(s => [-20, 0, 20].map(z => [s * 59, YC + 6.8, z])), 0, 1.6)); P('carcasa', prisma([[-56, YC - 44], [56, YC - 44], [56, YC + 30], [40, YC + 47], [-44, YC + 47], [-56, YC + 30]], -W - 5, -W - 2, MM.pinturaOsc, [[0, YC, 8]]), tz([[8, -W - 2], [RC, -W - 2], [RC, -W - 1.2], [8, -W - 1.2]], MM.interior, 0, YC));
  const tapa = cz(RC + 1, .8, MM.puerta, 0, YC, W + 3, 64); tapa.renderOrder = 6; P('carcasa', tapa, tz([[RC + .4, W + 2], [RC + 3.4, W + 2], [RC + 3.4, W + 4], [RC + .4, W + 4], [RC + .4, W + 2]], MM.desgaste, 0, YC), pernos(vuelta(14, RC + 7, 0, YC, .22).filter(p => p[1] > YC - 22 && !(p[0] < 0 && p[1] > YC + 38)), W + 2.6, 1.5));
  const cr = criba(RC + .8, 1.18 * PI, 1.82 * PI, -W, W, 0, YC, 4); P('criba', cr); [-W, 0, W].forEach(z => P('criba', sector(RC + (z ? .2 : 1.2), RC + 3, 1.18 * PI, 1.82 * PI, z - .9, z + .9, MM.desgaste, 0, YC)));
  /* las cuchillas fijas, atornilladas a la carcasa */
  FIJAS.forEach(a => { const g = new T.Group(); g.position.y = YC; g.rotation.z = a; g.add(prisma([[RC - .8, -1.3], [RC + 11, -4], [RC + 11, 3], [RC + 2, 2.4]], -W, W, MM.filo)); g.add(caja(7, 4, 2 * W + 6, MM.fundido, RC + 9.5, 1.4, 0)); P('fijas', g); });
  /* el rotor: un cuerpo de tres lóbulos con sus cuchillas y sus portacuchillas */
  const rot = new T.Group(); rot.position.y = YC; P('rotor', rot); const Lb = []; for (let h = 0; h < NK; h++) for (const [r, a] of [[37 * .9, .02], [35.2, .1], [29, .3], [21, .75], [18, 1.3], [20, 1.72]]) Lb.push([r * Math.cos(h * 2 * PI / NK - a + .02), r * Math.sin(h * 2 * PI / NK - a + .02)]);
  rot.add(prisma(Lb.reverse(), -W + 1.5, W - 2.5, MM.rotor, [], .6), cz(6.5, 122, MAT.acero, 0, 0, -36), cz(10, 3, MAT.acero, 0, 0, W - 1.5, 6));
  for (let h = 0; h < NK; h++) { const g = new T.Group(); g.rotation.z = -h * 2 * PI / NK; g.add(prisma([[23, 1.2], [38.6, .4], [38.6, -.6], [34, -2.6], [23, -2.6]], -W + 1.5, W - 2, MM.filo)); [-18, -6, 6, 18].forEach(z => { const b = cil(1.3, 1.8, MAT.oscuro, 28, 2, z, 6); g.add(b); }); rot.add(g); }
  /* la garganta y la tolva de alimentación */
  const g0 = { x0: -32, x1: 3, z0: -W, z1: W }, gA = { x0: -66, x1: 30, z0: -38, z1: 38, y: YC + 88 }; P('tolva', tolva({ ...g0, y: YC + 47 }, { ...g0, y: YC + 56 }, { vidrio: 1, pie: 1 }), tolva({ ...g0, y: YC + 56 }, gA, { vidrio: 1 }), caja(4, 34, 4, MM.pintura, 20, YC + 62, -32));
  const he = lleno(170, geo, mg, { ...g0, y: YC + 56 }, gA, .5, 9), ca = lluvia(14, geo, mg); P('tolva', he, ca);
  /* la tolva de descarga, la banda y el montón */
  P('descarga', tolva({ x0: -12, x1: 12, z0: -14, z1: 14, y: 40 }, { x0: -37, x1: 37, z0: -W, z1: W, y: 62 }, { vidrio: 1, mat: MM.interior }), tolva({ x0: -37, x1: 37, z0: -W, z1: W, y: 62 }, { x0: -37, x1: 37, z0: -W, z1: W, y: YC - 25 }, { vidrio: 1, mat: MM.interior }));
  const bd = banda({ eje: 'x', a: 26, b: -122, y: 31, w: 24, r: 3.6, n: 110, geo, mat: mg }), mt = monton(170, geo, mg, { x: -146, z: 0, rx: 27, rz: 25, y: 0, h: 18, max: 3.4 }), ll = lluvia(46, geo, mg), fin = lluvia(14, geo, mg); P('producto', bd, mt, ll, fin);
  /* la transmisión: un volante grande, las correas y el motor a su tamaño */
  P('bastidor', plinto(-28, 28, -108, -42, 8), prisma([[-24, 8], [24, 8], [17, YC - 15], [-17, YC - 15]], -98, -46, MM.pinturaOsc, [], 1)); [-54, -90].forEach(z => P('bastidor', chumacera(0, YC, z, 7.4, 15, 10)));
  const rm = rMotor(R.motor), xm = 80 + rm, ym = 8 + rm * 1.13, zp = -110, r1 = 27, r2 = entre(rm * .5, 7, 15), po = polea(0, YC, zp, r1, 14, { radios: 5, n: 4 }), pm = polea(xm, ym, zp, r2, 14, { n: 4 }), mo = motorZ(xm, ym, 0, rm, -1); mo.position.z = zp + rm * .9 + mo.userData.l / 2;
  P('transmision', po, pm, correas([0, YC], r1, [xm, ym], r2, zp, 13, 4)); P('motor', mo, plinto(xm - rm * 1.2, xm + rm * 1.2, mo.position.z - rm * 1.6, mo.position.z + rm * 1.6, 8));
  const sims = simular('cuch', 5, R, st, () => { }, 260, () => new Corte()), gs = granosSim(sims, W - 2, S, plano(450, 249, S, 0, YC), geo, mg, 110); P('carga', gs);
  const zm = mo.position.z, A = { G: Q.G, Q, p: { ent: { en: Q.en(-52, YC + 76, 34), lado: 'i', corre: 1 }, sal: { en: Q.en(-90, 33, 6), lado: 'i', corre: 1.3 }, cam: { en: Q.en(-31, YC + 4, W), lado: 'i', corre: 1.4 }, mot: { en: Q.en(xm + rm * .75, ym + rm * .75, zm + rm), lado: 'd', corre: .3 }, motA: { en: Q.en(xm, ym + rm * 1.3, zm), lado: 'i', corre: 1.6 }, boca: { en: Q.en(-6, YC + 52, W), lado: 'd', corre: 1.7 }, cap: { en: Q.en(20, YC + 82, 36), lado: 'd', corre: .7 }, tra: { en: Q.en(...enCorrea([0, YC], r1, [xm, ym], r2), zp), lado: 'd', corre: 1.4 }, criba: { en: Q.en(-29, YC - 28, W), lado: 'i', corre: 1.5 }, fija: { en: Q.en(43, YC - 9, W), lado: 'd', corre: 1.2 } } };
  A.poner = (R, st, q, e) => {
    const rF = entre(px(R.F80, S), 5, 20), rP = entre(px(R.P80, S), 2, 10), C = colorDe(R, e), rf = rF * S, rp = rP * S;
    simular('cuch', 5, R, st, a => { a.feedR = () => rF; a.prodR = () => rP; a.geo.hole = rP * 1.3; }); cr.userData.paso(entre(rp * 5, 3, 14)); gs.userData.sim.poner({ color: C, rF, rP });
    he.userData.monton.poner({ r: rf, color: C(0) }); ca.userData.lluvia.poner({ r: rf, color: C(0), v: .9, desde: i => [-15 + 18 * (azar(i, 5.1) - .5), YC + 56, 40 * (azar(i, 6.3) - .5)], hasta: i => [-16 + 20 * (azar(i, 5.1) - .5), YC + 38, 42 * (azar(i, 6.3) - .5)] });
    const an = i => (1.24 + .52 * azar(i, 4.7)) * PI; ll.userData.lluvia.poner({ r: rp, color: C(1), v: 1.2, desde: i => [(RC + 2) * Math.cos(an(i)), YC + (RC + 2) * Math.sin(an(i)), 46 * (azar(i, 7.3) - .5)], hasta: i => [18 * (azar(i, 5.9) - .5), 32, 18 * (azar(i, 7.3) - .5)] });
    fin.userData.lluvia.poner({ r: rp, color: C(1), v: 1.1, desde: i => [-124, 31, 16 * (azar(i, 5.9) - .5)], hasta: i => [-139 - 9 * azar(i, 2.7), 13, 16 * (azar(i, 5.9) - .5)] }); bd.userData.banda.poner({ r: rp, color: C(1), u0: .22, v: 15 }); mt.userData.monton.poner({ r: rp, color: C(1) }); A.gira();
  };
  A.gira = () => { const a = sims[0].ang; rot.rotation.z = -a; po.rotation.z = -a; pm.rotation.z = -a * r1 / r2; };
  A.mover = dt => { if (dt > 0) sims.forEach(a => { a.ang = sims[0].ang - (a === sims[0] ? 0 : VEL * Math.min(dt, 1 / 30)); a.step(dt); }); A.gira(); gs.userData.sim.mover(); [ca, ll, fin].forEach(m => m.userData.lluvia.mover(dt)); bd.userData.banda.mover(dt); };
  return A;
}
export const alt = 'El molino de cuchillas en tres dimensiones, con la tapa de vidrio: la tolva, el rotor de tres cuchillas, las dos cuchillas fijas, la criba, la banda del producto y el motor.';
export const focos = {
  todo: { dir: [-.36, .28, 1], margen: { x: 1.1, y: 1.05 } }, dentro: { partes: ['carcasa', 'rotor', 'criba', 'fijas', 'tolva'], dir: [-.26, .2, 1], margen: { x: 1.25, y: 1.05 } }, atras: { partes: ['motor', 'transmision', 'bastidor', 'carcasa'], dir: [1, .42, -.62], margen: { x: 1.2, y: 1.12 } }
};
export const escenas = { maquina: 'todo', seleccion: 'todo', bond: 'dentro', motor: 'atras', calor: 'todo' };
export const irA = { motor: 'motor', transmision: 'motor', rotor: 'maquina', criba: 'maquina', fijas: 'maquina', carcasa: 'maquina', tolva: 'seleccion', producto: 'calor' };
export function rotulos(f, R, st, q, A, e) {
  if (e !== 'maquina') return rotulosDe(e, R, st, A.p);
  return [{ ...A.p.ent, t: 'Alimentación, F₈₀', v: tam(R.F80) }, { ...A.p.cam, t: 'Rotor de cuchillas', v: R.mill.mech.toLowerCase() }, { ...A.p.fija, t: 'Cuchilla fija', v: 'el otro filo del corte' }, { ...A.p.criba, t: 'Criba', v: 'retiene lo más grueso' }, { ...A.p.sal, t: 'Producto, P₈₀', v: tam(R.P80) }, { ...A.p.mot, t: 'Motor', v: kwMot(R.motor) }];
}
export const leyenda = (R, st, f, q, e) => leyendaDe(e, 'Rotor en cámara lenta' + (px(R.P80, S) < 2 ? '; producto ampliado' : ''));
export const nombres = {
  ...nombresDe, rotor: () => ['Rotor de cuchillas', 'Tres cuchillas que pasan rozando las fijas'], fijas: () => ['Cuchillas fijas', 'El otro filo del corte; van atornilladas a la carcasa'], carcasa: () => ['Carcasa', 'Se abre por el eje para cambiar las cuchillas; la tapa de adelante es de vidrio'], criba: R => ['Criba', 'Deja salir los trozos que caben: P₈₀ de ' + tam(R.P80)],
  descarga: () => ['Tolva de descarga', 'Recoge lo que pasa la criba'], transmision: () => ['Poleas y correas', 'Llevan la potencia del motor al eje del rotor'], bastidor: () => ['Bastidor', 'Sostiene la carcasa y las chumaceras del eje'], carga: R => ['Material', R.mat.name]
};
