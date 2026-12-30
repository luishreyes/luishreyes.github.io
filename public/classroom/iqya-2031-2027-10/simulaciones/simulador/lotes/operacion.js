import def from './escenas.js';
import * as alambique from './planta-alambique.js';
import * as columna from './planta-columna.js';
import * as aceite from './planta-aceite.js';
import { vol, gv, lit, horas, ent, rTx } from './piezas.js';
import M from './modelo.js';
const XL = window.XL, { num, un, NB } = XL;
// en «Las dos políticas» la planta muestra uno de los dos lotes: se escoge con el manejo del reflujo
const pol = def.partes.flatMap(p => p.escenas).find(e => e.id === 'politicas'); if (!pol.controles.includes('pol')) pol.controles = ['pol', ...pol.controles]; pol.mas = (pol.mas || []).filter(k => k !== 'pol');
const f = (ok, v, d) => ok ? num(v, d) : 'no hay';
export default {
  id: 'lotes', nombre: 'Destilación por lotes', def, rotuloEquipos: 'Equipo',
  equipos: [
    { id: 'alambique', nombre: 'Alambique', planta: alambique, parte: 'alambique',
      recorre: { lote: { clave: 'av', una: true, paso: .25, seg: 16, boton: 'Correr el lote', repetir: 'Repetir el lote', reloj: (R, st) => [horas(R.q.t), ' de ' + horas(R.o.t)], momento: (R, st) => R.q.psi <= 0 ? 'Cae la primera gota, después de ' + horas(R.o.tpre) + ' de calentar la carga.' : 'Sale ' + ['por el recibo de las cabezas', 'por el recibo del corazón', 'por el recibo de las colas'][R.q.psi < R.cor.pc ? 0 : R.q.psi < R.cor.ph ? 1 : 2] + '; se ha destilado el ' + num(100 * R.q.psi, 1) + NB + '% de los moles.' } },
      resumen: R => [{ et: 'Destilado', v: R.o.LD, t: num(R.o.LD, 2), u: 'L', d: 2, mas: true }, { et: 'Grado de lo juntado', v: vol(R.o.xb), t: num(vol(R.o.xb), 1), u: '% vol', d: 1, mas: true }, { et: 'Etanol recogido', v: 100 * (1 - R.o.queda), t: num(100 * (1 - R.o.queda), 0), u: '%', d: 0, mas: true }, { et: 'Duración', v: R.o.t, t: horas(R.o.t), u: '', d: 1, uD: 'h', mas: false }, { et: 'Calor', v: R.o.Qtot / 1000, t: num(R.o.Qtot / 1000, 2), u: 'MJ', d: 2, mas: false }] },
    { id: 'columna', nombre: 'Alambique con columna', planta: columna, parte: 'columna',
      tiempo: { escenas: ['politicas', 'costo'], en: columna.en, inicial: .6, seg: 18, boton: 'Correr el lote', repetir: 'Repetir el lote', etiqueta: 'Avance del lote', puede: (R, st) => columna.recorrido(R, st).q.cumple, reloj: (R, q, st) => [horas(q.t), ' de ' + horas(columna.recorrido(R, st).T) + ' desde que hierve'],
        momento: (R, q) => q.ok ? 'Gotea ' + gv(vol(q.xD)) + '. De cada ' + (q.R < 9.995 ? ent(q.R + 1) : num(q.R + 1, 0)) + ' moles que condensan, uno sale al recibo.' : 'La primera gota sale con ' + gv(vol(q.xD)) + ': con estos datos el lote no se puede hacer.' },
      recorre: { escalones: { clave: 'xw', una: true, inverso: true, seg: 14, boton: 'Agotar el calderín', repetir: 'Volver a empezar' } },
      resumen(R, st) { const q = st.pol === 'comp' ? R.pol.comp : R.pol.cte, L = q.cumple, e = L ? M.mjPorL(q, R.b) : NaN; return [{ et: 'Destilado de ' + gv(st.xDo, st.xDo % 1 ? 1 : 0), v: q.L, t: f(L, q.L, 2), u: L ? 'L' : '', d: 2, mas: true, alerta: !L }, { et: 'Etanol recogido', v: 100 * q.rec, t: f(L, 100 * q.rec, 0), u: L ? '%' : '', d: 0, mas: true }, { et: 'Duración', v: q.t, t: L ? horas(q.t) : 'no hay', u: '', d: 1, uD: 'h', mas: false }, { et: 'Calor por litro de etanol', v: e, t: f(L, e, 1), u: L ? 'MJ' : '', d: 1, mas: false }]; } },
    { id: 'aceite', nombre: 'Aceite al vacío', planta: aceite, parte: 'aceite', capitulo: ['35', 'vacio-azeotropos-y-destilacion-especial.html'],
      tiempo: { en: aceite.en, inicial: .6, seg: 18, boton: 'Correr el lote', repetir: 'Repetir el lote', etiqueta: 'Avance del lote', reloj: (R, q) => [horas(q.t), ' de ' + horas(R.a.h)], momento: (R, q) => 'Han salido ' + un(q.m, 0, 'kg') + ' de destilado, con ' + un(1000 * q.nl, q.nl < .00995 ? 1 : 0, 'g') + ' de linalol en total.' },
      resumen: (R, st) => [{ et: 'Linalol perdido', v: 100 * R.a.perd, t: num(100 * R.a.perd, R.a.perd < .1 ? 2 : 1), u: '%', d: 2, mas: false, alerta: 100 * R.a.perd > st.lim }, { et: 'Duración', v: R.a.h, t: num(R.a.h, 1), u: 'h', d: 1, mas: false }, { et: 'Calor del lote', v: R.a.MJ, t: num(R.a.MJ, 0), u: 'MJ', d: 0, mas: false }, { et: 'Calderín al final', v: R.a.Tf, t: num(R.a.Tf, 1), u: '°C', d: 1, mas: false, alerta: R.a.Tf > 90 }, { et: 'Empaque', v: (st.aN - 1) * M.HETP, t: num((st.aN - 1) * M.HETP, 2), u: 'm', d: 2 }] }
  ],
  insignia(R, st, q, eq) {
    if (eq === 'columna') { const z = q || { ok: R.i.posible, xD: R.i.xD, bajo: R.i.xD < R.b.xDo - 5e-4 }; return !z.ok ? ['mal', 'No llega a ' + gv(st.xDo)] : z.bajo ? ['ojo', 'Gotea ' + gv(vol(z.xD)) + ', menos de lo pedido'] : ['bien', 'Gotea ' + gv(vol(z.xD))]; }
    if (eq === 'aceite' && q) return q.T > 90 ? ['mal', 'Calderín a ' + un(q.T, 1, '°C')] : ['bien', 'Calderín a ' + un(q.T, 1, '°C')]; return null;
  }
};
