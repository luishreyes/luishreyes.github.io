/* Las medidas de la mezcladora de cintas y la cuenta de la mano de sus hélices. Unidades: 1 = 1 mm.
   x va a lo largo del eje (los extremos de la artesa en ±L/2), y hacia el lector y z hacia arriba desde el piso; el
   eje del rotor pasa por y = 0, z = ZA. Los ángulos φ del rotor van de +y hacia +z. */
const TAU = 2 * Math.PI;
export const D = 990, L = 1980, R = D / 2, XE = L / 2;        // interior de la artesa: medio cilindro y paredes rectas
export const HR = (Math.PI * D) / 8;                           // alto de las paredes rectas, del eje al borde
export const VOL = ((TAU / 8) * D * D * L) / 1e9;              // m³: π·D²·L/4
export const VLOTE = 1000 / 1100;                              // m³ del lote
export const NIVEL = ((VLOTE * 1e9) / L - (Math.PI * D * D) / 8) / D;   // el lote en reposo, por encima del eje
export const RPM = 27;
export const MZ = {
  AZ: 62, EL: 22, ZA: 1300, T: 10,                             // T: la lámina, dibujada más gruesa que la real
  rotor: {
    eje: 50, sentido: 1,                                       // sentido: +1, de +y hacia +z (por delante, sube)
    paso: (2 * (XE - 20)) / 3,                                   // vuelta y media en cada mitad
    fase: Math.PI / 2,                                         // en el centro, la cinta exterior va arriba y la interior abajo: el fondo queda a la vista
    ext: { r0: 414, r1: 489, t: 9 }, int: { r0: 190, r1: 250, t: 8 },
    brazo: { w: 46, t: 22 }, cubo: { r: 76, h: 64 },
  },
  tapa: { t: 10, y: 555, z0: -570 },
  cubierta: { z: 520, t: 8, y: 555 },
  nivel: NIVEL,
};
// el ángulo de una cinta a una distancia x del centro: la mano h (+1, derecha) es contraria en las dos mitades
export const mano = (cual, x) => { const s = MZ.rotor.sentido, afuera = x < 0 ? -s : s; return cual === "ext" ? afuera : -afuera; };
export const angulo = (cual, x) => (cual === "ext" ? MZ.rotor.fase : MZ.rotor.fase + Math.PI) + (mano(cual, x) * TAU * x) / MZ.rotor.paso;
/* La cuenta de la mano: en un punto fijo de la artesa (φ fijo), se sigue la cinta un instante. Con ω = sentido·2π·n, la
   cinta de mano h está en φ = φ₀ + h·2π·x/p + ω·t, y el corte con ese φ avanza a dx/dt = −h·ω·p/2π. */
export function avance(cual, x, dt = 1e-4) {
  const w = (MZ.rotor.sentido * TAU * RPM) / 60, h = mano(cual, x), p = MZ.rotor.paso, f = angulo(cual, x);
  // de la geometría, sin la fórmula: el x donde la cinta girada un dt vuelve a cortar el mismo φ
  const x2 = (() => { let a = x - 5, b = x + 5; const g = (q) => angulo(cual, q) + w * dt - f; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (g(a) * g(m) <= 0) b = m; else a = m; } return (a + b) / 2; })();
  return { v: (x2 - x) / dt / 1000, formula: (-h * w * p) / TAU / 1000, mano: h };
}
if (process.argv[1] && process.argv[1].endsWith("geo.mjs")) {
  console.log(`volumen ${VOL.toFixed(3)} m³ · paredes rectas ${HR.toFixed(0)} mm · lote ${VLOTE.toFixed(3)} m³ · nivel ${NIVEL.toFixed(0)} mm sobre el eje · llenado ${((VLOTE / VOL) * 100).toFixed(1)} %`);
  console.log(`punta de la cinta: ${((MZ.rotor.ext.r1 / 1000) * TAU * RPM / 60).toFixed(2)} m/s; con el radio de la artesa, ${((R / 1000) * TAU * RPM / 60).toFixed(2)} m/s; paso ${MZ.rotor.paso.toFixed(0)} mm`);
  for (const [c, n] of [["ext", "exterior"], ["int", "interior"]]) for (const x of [-500, 500]) {
    const a = avance(c, x); console.log(`cinta ${n}, x = ${x}: mano ${a.mano > 0 ? "derecha" : "izquierda"}, el frente avanza ${a.v.toFixed(3)} m/s (fórmula ${a.formula.toFixed(3)}): ${a.v * x < 0 ? "hacia el centro" : "hacia el extremo"}`);
  }
}
