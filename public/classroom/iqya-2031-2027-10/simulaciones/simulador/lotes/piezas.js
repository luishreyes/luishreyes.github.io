/* Lo que comparten las tres plantas de la destilación por lotes: el calderín de vidrio con su placa, los recibos, los
   colores del agua al etanol y las cuentas de cada instante. Todo sale del modelo. */
import { T, MAT, liquido, tenir, malla, cil, caja, aro, torno, abierto, caratula, burbujas, rampa, degradado } from '../piezas3d.js';
import M from './modelo.js';
const XL = window.XL, { num, un, NB } = XL;
export const entre = (x, a, b) => Math.max(a, Math.min(b, x));
export const vol = x => M.vol(x), gv = (v, d = 1) => num(v, d) + NB + '% vol', lit = v => un(v, v < 10 ? 2 : 1, 'L'), ent = (v, d = 1) => num(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : d);
export const horas = t => { const m = Math.round(t * 60), h = Math.floor(m / 60); return h ? h + NB + 'h' + (m % 60 ? ' ' + m % 60 + NB + 'min' : '') : m + NB + 'min'; };
export const rTx = R => R > 1000 ? 'total' : num(R, R < 9.995 ? 1 : 0);
// del agua (azul) al etanol (ámbar)
export const RAMPA = [[0, [64, 128, 214]], [18, [122, 176, 232]], [40, [234, 216, 146]], [65, [255, 210, 74]], [95, [255, 150, 26]]];
export const color = rampa(RAMPA), leyEtanol = `agua <i style="background:${degradado(RAMPA)}"></i> etanol`;

/* El calderín: placa, cuerpo de vidrio y tapa. poner({ nivel, color, kW, T, hierve }); mover(dt) */
export const CAL = { y0: .95, hv: 1.45, r: 1.25 };
export function calderin(tapa, alto) {
  const g = new T.Group(), { y0, hv, r } = CAL; g.userData.parte = 'calderin';
  for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3 + .5; g.add(cil(.06, .72, MAT.estructura, Math.cos(a) * 1.02, .36, Math.sin(a) * 1.02, 16), cil(.12, .05, MAT.estructura, Math.cos(a) * 1.02, .025, Math.sin(a) * 1.02, 24)); }
  g.add(cil(1.2, .16, MAT.oscuro, 0, .72, 0));
  const placa = new T.MeshStandardMaterial({ color: 0x5a1c10, emissive: 0xff4a1c, emissiveIntensity: .8, roughness: .6 }); [.35, .65, .95].forEach(q => g.add(aro(q, .045, placa, 0, .82, 0)));
  g.add(cil(r + .03, .1, MAT.cobre, 0, y0 - .05, 0), abierto(r, hv, MAT.vidrio, 0, y0 + hv / 2, 0), aro(r, .05, MAT.cobre, 0, y0, 0), aro(r, .05, MAT.cobre, 0, y0 + hv, 0), torno(tapa, MAT.cobre, 0, y0 + hv, 0));
  const liq = liquido(0x5b9be0, .82), masa = cil(r - .03, 1, liq, 0, 0, 0); masa.renderOrder = 1; g.add(masa);
  const her = burbujas(90, .034, 0xffffff, .75), marca = aro(r + .015, .014, MAT.amarillo, 0, y0 + 1.22, 0); g.add(her, marca);
  for (let i = 0; i <= 4; i++) g.add(caja(.16, .012, .012, MAT.blanco, -.2, y0 + .06 + i * .3, r + .01));
  const ter = caratula(-.86, y0 + hv + .42, 1.0, .21, -.6), vas = cil(.03, .5, MAT.acero, -.74, y0 + hv + .42, .84, 12); vas.rotation.set(Math.PI / 2, 0, .7); g.add(ter, vas);
  let sup = y0, boil = 0; g.userData.sup = () => sup;
  g.userData.poner = q => {
    const h = Math.max(.02, 1.2 * q.nivel); masa.scale.y = h; masa.position.y = y0 + .02 + h / 2; sup = y0 + .02 + h; tenir(liq, q.color); placa.emissiveIntensity = .15 + .9 * Math.min(1.6, q.kW); boil = q.hierve === false ? 0 : Math.min(1, .25 + .45 * q.kW);
    ter.userData.aguja.rotation.z = -entre((q.T - 85) / 30, -.5, .5) * 1.5 * Math.PI;
  };
  g.userData.mover = dt => her.userData.mover(dt, { x: 0, z: 0, r: r - .14, y0: y0 + .06, y1: sup, vel: .75 }, boil);
  return g;
}
// un recibo de vidrio con su escala; llenar(fracción, color)
export function recibo(x, y, z, r, h, base = true) {
  const g = new T.Group(), a = r + .1; if (base) { g.add(caja(2 * a, .08, 2 * a, MAT.estructura, x, y - .08, z)); [-1, 1].forEach(i => [-1, 1].forEach(j => g.add(caja(.06, y - .1, .06, MAT.estructura, x + i * (a - .05), (y - .1) / 2, z + j * (a - .05))))); }
  g.add(abierto(r, h, MAT.vidrio, x, y + h / 2, z), cil(r + .02, .05, MAT.blanco, x, y, z), aro(r, .028, MAT.acero, x, y + h, z)); for (let i = 1; i <= 5; i++) g.add(caja(i % 5 ? r * .3 : r * .5, .012, .012, MAT.blanco, x - r * .2, y + .03 + i * (h - .12) / 5, z + r + .005));
  const m = liquido(0xffb02e, .88), v = cil(r - .025, 1, m, x, 0, z); v.renderOrder = 1; g.add(v);
  g.userData.llenar = (f, c) => { const q = Math.max(.004, (h - .12) * Math.min(1, f)); v.scale.y = q; v.position.y = y + .03 + q / 2; v.visible = f > .002; if (c) tenir(m, c); }; return g;
}
// un recipiente que se dibuja a la vez con la carga: su nivel es la parte que queda
export const enfocar = { x: 1.1, y: 1.1 };
