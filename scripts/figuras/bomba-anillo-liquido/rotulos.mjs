// Los rótulos y las descripciones de la bomba de anillo líquido, en español (la vista del libro web) y en inglés (la lámina
// de la edición impresa). Las dos nombran las mismas piezas.
//
// Cada rótulo: [ancla, vista ('fig' o 'det'), texto, x, y del texto (primer renglón, en unidades de la vista), lado:
// 'der' (la línea llega por la izquierda del texto) o 'izq', y, si nombra dos piezas, la segunda: [ancla, vista, x de donde
// sale su línea]]. Un texto con «\n» va en dos renglones.
export const ROTULOS = [
  ['CARCASA_A', 'det', 'Carcasa', 78, 28, 'izq'],
  ['LUMB_SUC', 'det', 'Lumbrera\nde succión', 70, 88, 'izq'],
  ['ANILLO', 'det', 'Anillo de agua', 78, 174, 'izq'],
  ['LUMB_DES', 'det', 'Lumbrera\nde descarga', 334, 56, 'der'],
  ['ROTOR_B', 'det', 'Rotor', 340, 128, 'der'],
  ['VACUOMETRO', 'fig', 'Vacuómetro', 92, 216, 'izq'],
  ['RETENCION', 'fig', 'Válvula de\nretención', 82, 243, 'izq'],
  ['SUCCION', 'fig', 'Succión', 78, 296, 'izq'],
  ['MOTOR', 'fig', 'Motor', 60, 372, 'izq'],
  ['ENFRIADOR', 'fig', 'Enfriador del\nagua de sello', 32, 424, 'izq'],
  ['FRIO0', 'fig', 'Agua de\nenfriamiento', -2, 526, 'izq', ['FRIO1', 'fig', 3]],
  ['VENTEO', 'fig', 'Venteo', 350, 240, 'der'],
  ['SEPARADOR', 'fig', 'Separador', 380, 330, 'der'],
  ['VISOR', 'fig', 'Visor\nde nivel', 390, 376, 'der'],
  ['REBOSE', 'fig', 'Rebose', 398, 440, 'der'],
  ['REPOSICION', 'fig', 'Reposición', 406, 541, 'der'],
  ['LINEA', 'fig', 'Agua de sello', 300, 608, 'der'],
  ['PERSONA', 'fig', 'Persona\nde 1,75 m', 414, 172, 'izq'],
];
export const ROTULOS_EN = [
  ['CARCASA_A', 'det', 'Casing', 74, 28, 'izq'],
  ['LUMB_SUC', 'det', 'Suction\nport', 70, 88, 'izq'],
  ['ANILLO', 'det', 'Water ring', 78, 174, 'izq'],
  ['LUMB_DES', 'det', 'Discharge\nport', 334, 56, 'der'],
  ['ROTOR_B', 'det', 'Rotor', 340, 128, 'der'],
  ['VACUOMETRO', 'fig', 'Vacuum gauge', 92, 216, 'izq'],
  ['RETENCION', 'fig', 'Check valve', 82, 248, 'izq'],
  ['SUCCION', 'fig', 'Suction', 78, 296, 'izq'],
  ['MOTOR', 'fig', 'Motor', 60, 372, 'izq'],
  ['ENFRIADOR', 'fig', 'Seal water\ncooler', 32, 424, 'izq'],
  ['FRIO0', 'fig', 'Cooling\nwater', -2, 526, 'izq', ['FRIO1', 'fig', 3]],
  ['VENTEO', 'fig', 'Vent', 350, 240, 'der'],
  ['SEPARADOR', 'fig', 'Separator', 380, 330, 'der'],
  ['VISOR', 'fig', 'Level\ngauge', 390, 376, 'der'],
  ['REBOSE', 'fig', 'Overflow', 398, 440, 'der'],
  ['REPOSICION', 'fig', 'Makeup', 406, 541, 'der'],
  ['LINEA', 'fig', 'Seal water', 300, 608, 'der'],
  ['PERSONA', 'fig', '1.75 m\nperson', 414, 172, 'izq'],
];
export const DESCRIPCION = 'Una bomba de vacío de anillo líquido de una etapa en isométrico, con su separador y el enfriador del agua de sello, montados sobre un patín de 1,08 m de largo y 0,84 m de ancho. ' +
  'La bomba está cortada por un plano perpendicular al eje: se le quitó el extremo que mira al lector, con la tapa y el cojinete de ese lado. Un círculo, arriba, amplía ese corte y lo muestra casi de frente. ' +
  'En el corte, el rotor de 16 álabes curvos queda más arriba que el centro de la carcasa, y un anillo de agua del mismo espesor se apoya en la carcasa. Arriba, el agua llega hasta el cubo del rotor; abajo queda entre los dos un espacio en forma de media luna, dividido en celdas por los álabes. ' +
  'Una flecha marca el giro, contrario al de las agujas del reloj. A la izquierda las celdas crecen, y detrás de ellas se ve la lumbrera de succión, larga; a la derecha se achican, y la lumbrera de descarga, corta, está arriba, donde casi se cierran. ' +
  'El gas llega por la izquierda, pasa por la válvula de retención y por el codo del vacuómetro, y entra a la bomba por arriba. Detrás están el acople con su guarda amarilla y el motor. ' +
  'Por la otra boquilla, el gas sale con agua y sube al separador, un tanque vertical cortado por el mismo plano: el agua cae en gotas al fondo y el gas sale por el venteo de la tapa. ' +
  'El nivel del agua queda a la altura del eje de la bomba. Lo fija la boca de un tubo parado, el rebose, que sale por el fondo, hace un sifón y sigue hacia la derecha. Afuera, a la derecha, está el visor de nivel. ' +
  'Del fondo del separador sale la línea del agua de sello, azul, que recibe la reposición por una te con su válvula de bola, cruza por delante de la bomba y entra al enfriador, un equipo de tubos y coraza acostado a la izquierda. De ahí sube y vuelve a la bomba. ' +
  'Dos bridas en la coraza del enfriador, con flechas grises, son la entrada y la salida del agua de enfriamiento. ' +
  'A la derecha, de pie en el piso, una persona de 1,75 m da la escala: el venteo, a 1,10 m del piso, le llega a la cintura.';
export const DESCRIPCION_EN = 'A single-stage liquid ring vacuum pump in isometric, with its separator and its seal water cooler, mounted on a skid 1.08 m long and 0.84 m wide. ' +
  'The pump is cut by a plane perpendicular to the shaft: the end that faces the reader was removed, with the cover and the bearing on that side. A circle at the top enlarges the cut and shows it almost from the front. ' +
  'In the cut, the rotor, with 16 curved blades, sits higher than the center of the casing, and a water ring of even thickness rests against the casing. At the top the water reaches the hub of the rotor; at the bottom a crescent-shaped space is left between the two, divided into cells by the blades. ' +
  'An arrow marks the rotation, counterclockwise. On the left the cells grow, and behind them is the suction port, which is long; on the right they shrink, and the discharge port, which is short, is at the top, where they are almost closed. ' +
  'The gas comes from the left, passes the check valve and the elbow with the vacuum gauge, and enters the pump from above. Behind the pump are the coupling, with its yellow guard, and the motor. ' +
  'Through the other nozzle the gas leaves with water and goes up to the separator, a vertical tank cut by the same plane: the water falls in drops to the bottom and the gas leaves through the vent on the top head. ' +
  'The water level is at the height of the pump shaft. It is set by the mouth of a standpipe, the overflow, which leaves through the bottom, makes a loop seal, and continues to the right. The level gauge is outside, on the right. ' +
  'The seal water line, in blue, leaves the bottom of the separator, takes in the makeup through a tee with its ball valve, crosses in front of the pump, and enters the cooler, a shell-and-tube unit lying on the left. From there it goes up and returns to the pump. ' +
  'Two flanges on the shell of the cooler, with gray arrows, are the inlet and the outlet of the cooling water. ' +
  'On the right, standing on the floor, a 1.75 m person gives the scale: the vent, 1.10 m above the floor, comes up to the waist.';
