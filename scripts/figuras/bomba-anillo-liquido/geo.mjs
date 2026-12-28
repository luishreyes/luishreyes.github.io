/* Medidas del paquete de la bomba de vacío de anillo líquido (capítulo 12 del libro de operaciones unitarias).
   Unidades: 1 = 1 mm. z hacia arriba, desde el piso; el eje de la bomba va a lo largo de x, con el motor hacia −x y el
   extremo libre hacia el lector (+x); el ancho del patín, a lo largo de y, con el enfriador hacia +y y el separador hacia −y.
   Las medidas del caso y la fuente de cada proporción están en notas/figuras-isometricas.md del libro. Lo que ninguna
   fuente da (el patín, los soportes, las alturas) es dibujo: una elección del orden de los paquetes de ese tamaño.
   Las bridas siguen ASME B16.5, clase 150, como en las demás figuras.
   node geo.mjs imprime la geometría del anillo: el área de la celda contra el ángulo, el volumen por vuelta y las
   lumbreras. */
export const BAL = {
  AZ: 32, EL: 25,
  K: 0.3,                                   // unidades de pantalla por mm en la vista entera
  zA: 410, yA: 100,                         // el eje del rotor y del motor
  xCorte: 300,                              // el plano del corte: perpendicular al eje, cerca de la placa de lumbreras
  /* el rotor: radio, radio del cubo, eje, álabes (número, espesor), su largo y cuánto se adelanta la punta */
  rot: { R: 105, Rh: 42, eje: 17, n: 16, t: 4, L: 106, adelanto: 17 },
  e: 27,                                    // la excentricidad: el centro de la carcasa, debajo del centro del rotor
  holgura: 2,                               // entre la punta del álabe y la carcasa, arriba
  cas: { pared: 11, brida: 166, bridaT: 10 },
  /* a lo largo del eje, desde el motor: la caja de cojinetes, el cabezal con sus dos cámaras, la placa de lumbreras y la
     brida de la carcasa */
  x: { cojinete: [46, 150], cabezal: [150, 262], placa: [262, 272], brida: [272, 282] },
  lumb: { suc: [48, 154], des: [280, 316], hub: 1, agua: 2 },   // en grados desde arriba, en el sentido del giro, medidos en
                                                               // el cubo: los bordes siguen la curva de los álabes
  boq: { x: 198, dy: 80, cara: 610 },       // las boquillas del cabezal, DN 50, y la altura de su cara
  motor: { R: 128, x0: -440, x1: -72, cowl: -545, de: -62, feet: [-370, -160], altura: 132 },
  cpl: { m: [-38, -8], b: [2, 32], R: 40, guarda: [-52, 38] },
  patin: { x0: -600, x1: 480, y0: -430, y1: 405, h: 100, b: 50, tw: 6, tf: 8.5, deck: 6 },
  banco: { x0: -520, x1: 262, y: 118, h: 100, b: 45 },   // dos canales C 100 a lo largo, a cada lado del eje
  suc: { z: 762, xv: [-196, 7], xg: 101, x0: -330, post: 68 },
  sep: { x: 300, y: -230, R: 150, t: 5, z0: 310, z1: 860, h: 75, nivel: 402, zin: 738, vent: 1040, patas: [205, 318] },
  rebose: { u: 78, v: -34, r: 16.7 },
  enf: { y: 310, z: 198, R: 70.65, x0: -400, fr: [-332, -314], ft: [160, 178], x1: 300, nz: [-250, 96], zin: 163 },
  linea: { x: 424, z: 163, r: 16.7 },
  persona: { x: 250, y: -1035, rumbo: 80 },
  fase: 15,                                 // dónde quedó un álabe, desde arriba: así una celda queda frente a la lumbrera de descarga
  detalle: { r: 156, M: 2.6, AZ: -4, EL: 3 },
};
{
  const b = BAL;
  b.rc = b.rot.R + b.e + b.holgura;         // el radio interior de la carcasa
  b.ri = b.rot.Rh + b.e;                    // la superficie interior del anillo, concéntrica con la carcasa: toca el cubo arriba
  b.zC = b.zA - b.e;                        // el centro de la carcasa
  b.ro = b.rc + b.cas.pared;
}
export const DN = {
  15: { ro: 10.65, ri: 7.9, fl: 44.45, ft: 11.2, bc: 30.15, nb: 4 },
  25: { ro: 16.7, ri: 13.3, fl: 54, ft: 14.2, bc: 39.7, nb: 4 },
  50: { ro: 30.15, ri: 26.25, fl: 76.2, ft: 19.1, bc: 60.35, nb: 4 },
};
const D2R = Math.PI / 180;
/* ---------- el anillo ----------
   φ es el ángulo desde arriba, en el sentido del giro. La superficie del agua se toma como un cilindro concéntrico con la
   carcasa; vista desde el centro del rotor está a rg(φ). */
export const rg = (f) => { const { e, ri } = BAL, c = Math.cos(f * D2R), s = Math.sin(f * D2R); return -e * c + Math.sqrt(ri * ri - e * e * s * s); };
// el espacio de gas entre el cubo y el agua, por radián, en mm²
export const area = (f) => 0.5 * (rg(f) ** 2 - BAL.rot.Rh ** 2);
// el ángulo que se adelanta el álabe a un radio r (radial en el cubo y curvado hacia el giro en la punta), en grados
export const curva = (r) => BAL.rot.adelanto * Math.max(0, (r - BAL.rot.Rh) / (BAL.rot.R - BAL.rot.Rh)) ** 2;
/* el área de gas de una celda, sin el álabe: el cubo va del ángulo f − paso/2 a f + paso/2 y los lados siguen los álabes */
export function celda(f) {
  const { Rh, n, t } = BAL.rot, paso = 360 / n, dr = 0.05;
  let a = 0;
  for (let r = Rh + dr / 2; r < BAL.rot.R; r += dr) {
    const c = curva(r), medio = (t / (2 * r)) / D2R, m = 40, da = (paso - 2 * medio) / m;
    for (let i = 0; i < m; i++) { const g = f - paso / 2 + medio + c + (i + 0.5) * da; if (rg(g) > r) a += r * dr * da * D2R; }
  }
  return a;
}
export function anillo() {
  const { L, n } = BAL.rot, tabla = [];
  for (let f = 0; f <= 360; f += 15) tabla.push([f, rg(f) - BAL.rot.Rh, area(f), celda(f)]);
  const max = Math.max(...Array.from({ length: 41 }, (_, i) => celda(150 + i)));
  return { tabla, max, vuelta: (max * n * L) / 1e6, sinAlabes: (area(180) * 2 * Math.PI * L) / 1e6 };
}
if (process.argv[1] && process.argv[1].endsWith("geo.mjs")) {
  const { tabla, max, vuelta, sinAlabes } = anillo(), { rot: R, lumb } = BAL;
  console.log(`rotor R ${R.R}, cubo ${R.Rh}, L ${R.L}, e ${BAL.e}; carcasa ${BAL.rc}; superficie del agua ${BAL.ri}; punta en el agua, abajo: ${(R.R - rg(180)).toFixed(1)} mm`);
  console.log(`velocidad de la punta a 1750 r/min: ${((2 * Math.PI * R.R * 1750) / 60000).toFixed(1)} m/s`);
  console.log("φ (°)  luz (mm)  área (mm²/rad)  celda (mm²)  máx/celda");
  for (const [f, g, a, c] of tabla) console.log(String(f).padStart(5), g.toFixed(1).padStart(8), a.toFixed(0).padStart(10), c.toFixed(0).padStart(12), c > 1 ? (max / c).toFixed(1).padStart(10) : "");
  console.log(`celda más grande ${max.toFixed(0)} mm²; volumen por vuelta ${vuelta.toFixed(2)} L (sin álabes ${sinAlabes.toFixed(2)}); a 1750 r/min ${(vuelta * 1.75 * 60).toFixed(0)} m³/h`);
  const paso = 360 / R.n;
  console.log(`succión: abre en ${lumb.suc[0]}°, y la celda que la deja (de ${lumb.suc[1]}° a ${lumb.suc[1] + paso}°) tiene ${celda(lumb.suc[1] + paso / 2).toFixed(0)} mm²`);
  console.log(`descarga: la celda que llega a ${lumb.des[0]}° (de ${lumb.des[0] - paso}° a ${lumb.des[0]}°) tiene ${celda(lumb.des[0] - paso / 2).toFixed(0)} mm², la más grande entre ${(max / celda(lumb.des[0] - paso / 2)).toFixed(1)}; la que la deja, ${celda(lumb.des[1] + paso / 2).toFixed(0)} mm²`);
}
