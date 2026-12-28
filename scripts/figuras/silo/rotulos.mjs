// Los nombres de las piezas del silo (capítulo 8), en español, para la vista del libro. Cada rótulo: [ancla, vista ('fig',
// o 'd', el círculo del pie de la tolva), texto, x, y del texto, lado]. El lado dice por dónde llega la línea al texto:
// 'der' (el texto queda a la derecha de la línea) o 'izq'. Las anclas son puntos de build.mjs (out/fig_data.json y
// out/detalle_data.json); x, y van en las unidades de la vista.
export const ROTULOS = [
  // a la izquierda, de arriba abajo
  ['PV', 'fig', 'Válvula de presión\ny vacío', 252, 262, 'izq'],
  ['ANTENA', 'fig', 'Radar de nivel', 252, 372, 'izq'],
  ['TUBO', 'fig', 'Tubo de llenado', 252, 640, 'izq'],
  ['CELDA', 'fig', 'Celda de carga', 252, 965, 'izq'],
  ['CONEXION', 'fig', 'Conexión\ndel camión', 168, 1082, 'izq'],
  ['PIERNA', 'fig', 'Persona de 1,75 m', 150, 1412, 'der'],
  ['MOTOR', 'fig', 'Motorreductor', 384, 1452, 'izq'],
  // a la derecha
  ['SALIDA_AIRE', 'fig', 'Salida de aire', 748, 84, 'der'],
  ['FILTRO', 'fig', 'Filtro de mangas', 748, 190, 'der'],
  ['LSHH', 'fig', 'Interruptor de muy alto nivel', 748, 420, 'der'],
  ['POLVO', 'fig', 'Carbonato', 748, 800, 'der'],
  ['VIGA', 'fig', 'Viga anular', 748, 905, 'der'],
  ['CONO', 'fig', 'Tolva\ncónica', 748, 1016, 'der'],
  ['BOQUILLA', 'fig', 'Boquillas\nde aireación', 694, 1140, 'der'],
  ['TOLVA_BASCULA', 'fig', 'A la tolva báscula', 815, 1462, 'der'],
  // el círculo
  ['D_HOJA', 'd', 'Compuerta', 852, 965, 'izq'],
  ['D_TORNILLO', 'd', 'Tornillo alimentador', 1000, 1352, 'izq'],
];
export const DESCRIPCION = 'Silo de carbonato en isométrico, un cilindro de 3 m de diámetro y 4,77 m de alto sobre un cono de 24°, cortado por el plano vertical de su eje, sin la mitad que mira al lector, con una persona de 1,75 m junto a la conexión del camión como escala. El tubo de llenado sale de la conexión, sube por fuera del cilindro, da la vuelta sobre el techo y entra por el centro; el polvo cae en chorro sobre el lecho. En el techo están el filtro de mangas, también cortado, con el aire que sube, atraviesa la tela y sale por un codo; la válvula de presión y vacío; el radar de nivel, con su antena hacia adentro, y una boca de inspección. El interruptor de muy alto nivel va en la pared, junto al techo. El carbonato llena la tolva y parte del cilindro, con franjas planas en el cilindro que se hunden en el centro del cono. Una viga anular rodea la unión del cilindro con el cono y se apoya en columnas con celdas de carga; se ven dos de las cuatro. En la pared del cono hay dos boquillas de aireación con sus mangueras. Bajo la salida, la compuerta y el tornillo alimentador, con su motorreductor atrás, que lleva el polvo a la descarga sobre la tolva báscula; un tramo del tornillo se omite. Un círculo amplía el pie de la tolva: el polvo baja por toda la salida y las vueltas del tornillo se separan cada vez más hacia la descarga.';
export const ROTULOS_EN = [
  ['PV', 'fig', 'Pressure and\nvacuum valve', 252, 262, 'izq'],
  ['ANTENA', 'fig', 'Radar level gauge', 252, 372, 'izq'],
  ['TUBO', 'fig', 'Fill pipe', 252, 640, 'izq'],
  ['CELDA', 'fig', 'Load cell', 252, 965, 'izq'],
  ['CONEXION', 'fig', 'Truck\nconnection', 168, 1082, 'izq'],
  ['PIERNA', 'fig', '1.75 m person', 150, 1412, 'der'],
  ['MOTOR', 'fig', 'Gearmotor', 384, 1452, 'izq'],
  ['SALIDA_AIRE', 'fig', 'Air out', 748, 84, 'der'],
  ['FILTRO', 'fig', 'Bag filter', 748, 190, 'der'],
  ['LSHH', 'fig', 'High-high level switch', 748, 420, 'der'],
  ['POLVO', 'fig', 'Carbonate', 748, 800, 'der'],
  ['VIGA', 'fig', 'Ring beam', 748, 905, 'der'],
  ['CONO', 'fig', 'Conical\nhopper', 748, 1016, 'der'],
  ['BOQUILLA', 'fig', 'Aeration\nnozzles', 694, 1140, 'der'],
  ['TOLVA_BASCULA', 'fig', 'To the weigh hopper', 815, 1462, 'der'],
  ['D_HOJA', 'd', 'Slide gate', 852, 965, 'izq'],
  ['D_TORNILLO', 'd', 'Screw feeder', 1000, 1352, 'izq'],
];
export const DESCRIPCION_EN = 'A carbonate silo in isometric, a cylinder 3 m in diameter and 4.77 m tall on a 24° cone, cut by the vertical plane through its axis, without the half that faces the reader, with a 1.75 m person beside the truck connection for scale. The fill pipe leaves the connection, climbs outside the cylinder, turns over the roof, and enters at the center; the powder falls in a stream onto the bed. On the roof are the bag filter, also cut, with the air that rises, passes through the cloth, and leaves through an elbow; the pressure and vacuum valve; the radar level gauge, with its antenna pointing inside; and an inspection hatch. The high-high level switch is on the wall, next to the roof. The carbonate fills the hopper and part of the cylinder, with bands that are flat in the cylinder and sag at the center of the cone. A ring beam surrounds the joint of the cylinder and the cone and rests on columns with load cells; two of the four are shown. Two aeration nozzles with their hoses are on the cone wall. Under the outlet are the slide gate and the screw feeder, with its gearmotor at the back, which carries the powder to the discharge above the weigh hopper; part of the screw is left out. A circle enlarges the foot of the hopper: the powder moves down over the whole outlet, and the turns of the screw are farther and farther apart toward the discharge.';
