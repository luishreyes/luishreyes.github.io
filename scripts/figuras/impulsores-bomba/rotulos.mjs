// Los nombres de los cuatro impulsores de bomba y de sus piezas, en español (el libro web) y en inglés (la edición
// impresa). Cada rótulo es [ancla, lado, texto]: el ancla es el punto que build.mjs deja en out/{impulsor}.json y el
// lado, la columna donde va el texto. Para traducir basta cambiar los textos: las anclas y los lados son los mismos.

export const IMPULSORES = [
  { id: 'cerrado', es: 'Cerrado', en: 'Closed' },
  { id: 'semiabierto', es: 'Semiabierto', en: 'Semi-open' },
  { id: 'abierto', es: 'Abierto', en: 'Open' },
  { id: 'axial', es: 'Axial', en: 'Axial-flow' },
];

export const ROTULOS = {
  cerrado: [
    ['MANO', 'izq', 'Mano'],
    ['ALABE', 'izq', 'Álabe'],
    ['TAPA_TRAS', 'izq', 'Tapa trasera'],
    ['OJO', 'der', 'Ojo'],
    ['TUERCA', 'der', 'Tuerca del impulsor'],
    ['ANILLO', 'der', 'Anillo de desgaste'],
    ['AGUJERO', 'der', 'Agujero de balance'],
    ['TAPA_DEL', 'der', 'Tapa delantera, cortada'],
  ],
  semiabierto: [
    ['MANO', 'izq', 'Mano'],
    ['ALABE', 'izq', 'Álabe'],
    ['TAPA_TRAS', 'izq', 'Tapa trasera'],
    ['TUERCA', 'der', 'Tuerca del impulsor'],
    ['ENTRADA', 'der', 'Borde de ataque'],
    ['CUBO', 'der', 'Cubo, en corte'],
    ['BORDE', 'der', 'Borde libre del álabe'],
    ['CHAVETA', 'der', 'Chaveta'],
    ['EJE', 'der', 'Eje'],
  ],
  abierto: [
    ['MANO', 'izq', 'Mano'],
    ['ALABE', 'izq', 'Álabe'],
    ['EJE', 'izq', 'Eje'],
    ['TUERCA', 'der', 'Tuerca del impulsor'],
    ['CUBO', 'der', 'Cubo, en corte'],
    ['NERVIO', 'der', 'Tapa trasera recortada'],
    ['BORDE', 'der', 'Borde libre del álabe'],
    ['CHAVETA', 'der', 'Chaveta'],
  ],
  axial: [
    ['CONO', 'izq', 'Cono de entrada, cortado'],
    ['ALABE', 'izq', 'Álabe torcido'],
    ['EJE', 'izq', 'Eje'],
    ['HOLGURA', 'izq', 'Holgura de 0,6 mm'],
    ['MANO', 'der', 'Mano'],
    ['CARCASA', 'der', 'Carcasa, mitad de atrás'],
    ['TUERCA', 'der', 'Tuerca del impulsor'],
    ['PUNTA', 'der', 'Perfil del álabe'],
    ['CUBO', 'der', 'Cubo'],
  ],
};

// los mismos rótulos en inglés, por ancla, para la lámina de la edición impresa
export const ROTULOS_EN = {
  cerrado: { OJO: 'Eye', TUERCA: 'Impeller\nnut', ALABE: 'Vane', TAPA_TRAS: 'Back\nshroud', ANILLO: 'Wear ring', AGUJERO: 'Balance\nhole', TAPA_DEL: 'Front shroud,\ncut away', MANO: 'Hand' },
  semiabierto: { TUERCA: 'Impeller nut', ENTRADA: 'Leading edge', ALABE: 'Vane', TAPA_TRAS: 'Back\nshroud', BORDE: 'Open vane\nedge', CUBO: 'Hub, sectioned', CHAVETA: 'Key', EJE: 'Shaft', MANO: 'Hand' },
  abierto: { TUERCA: 'Impeller\nnut', ALABE: 'Vane', NERVIO: 'Scalloped\nback shroud', BORDE: 'Open vane\nedge', CUBO: 'Hub,\nsectioned', CHAVETA: 'Key', EJE: 'Shaft', MANO: 'Hand' },
  axial: { CONO: 'Nose cone,\ncut away', CUBO: 'Hub', ALABE: 'Twisted\nblade', EJE: 'Shaft', TUERCA: 'Impeller\nnut', PUNTA: 'Blade\nsection', HOLGURA: '0.6 mm tip\nclearance', CARCASA: 'Casing,\nback half', MANO: 'Hand' },
};

// lo que cambia en la lámina: el lado de un rótulo o cuánto se corre, en puntos ({ lado, dx, dy })
export const AJUSTES_EN = {
  cerrado: { ANILLO: { dy: 8 } },
  semiabierto: { BORDE: { dy: -5 }, CHAVETA: { dy: -4 }, ENTRADA: { dy: 14 }, CUBO: { dx: -3 } },
  abierto: { CHAVETA: { dy: -6 }, NERVIO: { lado: 'izq' } },
  axial: { PUNTA: { dy: -8 } },
};

// lo que lee un lector de pantalla en cada vista
export const DESCRIPCION = {
  cerrado: 'Impulsor cerrado en isométrico, con el ojo hacia arriba. Seis álabes curvados hacia atrás van entre la tapa trasera y la tapa delantera; a la delantera se le quitó un sector frente al lector para verlos. En el centro, el ojo, con el anillo de desgaste sobre su cuello; adentro se ven los bordes de ataque, un agujero de balance en la tapa trasera y la tuerca del impulsor sobre el cubo. Mide 190 mm, como el impulsor de la bomba del caso, y va a la misma escala que el semiabierto y el abierto.',
  semiabierto: 'Impulsor semiabierto en isométrico: los mismos seis álabes del cerrado sobre la tapa trasera, sin tapa delantera, así su borde libre queda a la vista; ese borde pasa muy cerca de la carcasa. Al cubo se le quitó el cuarto que mira al lector para ver el eje y la chaveta; encima, la arandela, la tuerca del impulsor y la punta roscada del eje. Misma escala que el cerrado y el abierto.',
  abierto: 'Impulsor abierto en isométrico: los mismos seis álabes casi sin tapas; de la trasera solo queda un disco junto al cubo, con un nervio corto bajo cada álabe, y de ahí afuera los álabes van libres. Abajo se ven el cubo de atrás y el eje. Al cubo se le quitó el cuarto que mira al lector para ver la chaveta. Misma escala que el cerrado y el semiabierto.',
  axial: 'Impulsor de una bomba axial en isométrico, dentro de la mitad de atrás de su carcasa con bridas. Un cubo grande, de la mitad del diámetro, lleva cuatro álabes torcidos de perfil delgado, más inclinados junto al cubo que en la punta; las puntas pasan a 0,6 mm de la carcasa. Arriba, el cono de entrada, sin el cuarto de adelante, deja ver la arandela y la tuerca del impulsor; abajo sale el eje. El impulsor mide 300 mm y va a otra escala que los radiales.',
};
