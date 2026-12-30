import type { Course, Presentation, Reading } from '../classroom';
import { pou202620Course } from './pou-2026-20';

// ── POU · semestre 2027-10 ──────────────────────────────────────
// Proyecto del semestre: planta de aceite esencial de cáscara de cítricos.
// Reemplaza al proyecto de pectina de 2026-20, donde la destilación solo
// recuperaba el solvente. Aquí la destilación hace el producto dos veces:
// el arrastre de vapor lo extrae y la rectificación al vacío lo especifica.
//
// SOLO EQUIPO DOCENTE. La tarjeta aparece en el índice del aula, pero la reja
// (`staffOnlyAccess`) tiene una sola puerta, la de profesor. Es una vista
// previa mientras se arma el semestre.
//
// PENDIENTE antes de abrirlo a estudiantes:
//   · El material de las 16 semanas ya es propio de 2027-10 (30 dic 2026): guías
//     de lectura que remiten al libro, presentaciones, talleres, laboratorios,
//     simuladores y la guía del documento final y el póster. Falta la lista
//     de equipos de la presentación de equipos.
//   · El equipo docente ya está (21 nov 2026): Andrés F. Infante sigue de
//     asistente y Eduardo Perea Castillo es el monitor. Las fechas
//     ya siguen el calendario académico de 2027-10 (clases del 25 de enero al
//     22 de mayo, receso del 22 al 27 de marzo): el `cronograma` lo escribe
//     scripts/pou-2027-10-cronograma.mjs, que también llena la tabla de sesiones
//     del programa y el cronograma interactivo.
//   · Evaluación rediseñada (21 nov 2026): quices con LockDown Browser, tres
//     exámenes en papel (un punto individual y uno adicional en pareja), tres laboratorios
//     y cinco talleres dentro de la sesión. Lo que da Fenómenos de Transporte
//     Macroscópicos (Bernoulli, LMTD, NTU, McCabe-Thiele) no se enseña de nuevo.
// Material ya reescrito para aceite esencial: vive en /classroom/iqya-2031-2027-10/.
// Cada semana que se migra suma aquí sus ids y slugs.
const PRESENTACIONES_PROPIAS = new Set([
  'presentacion-del-curso', 'trabajo-en-equipo',
  'diagramas-ingenieria', 'pid-instrumentacion',
  'propiedades-solidos-particulados', 'reduccion-de-tamano',
  'arrastre-de-vapor', 'bombas', 'valvulas-control-vacio',
  'agitacion-y-mezclado', 'condensacion-y-decantacion', 'refrigeracion',
  'filtracion-y-winterizacion', 'servicios-e-integracion-energetica',
  'destilacion-por-lotes', 'vacio-y-azeotropos', 'platos-y-empaques', 'comunicacion-visual-y-poster',
]);
const LECTURAS_PROPIAS = new Set([
  'lectura-01-operaciones-unitarias',
  'lectura-02-diagramas-ingenieria', 'taller-01-analisis-de-pfd',
  'lectura-03-reduccion-tamano', 'taller-02-analisis-granulometrico',
  // Material permanente
  'programa-del-curso', 'cronograma-interactivo', 'bitacoras-de-calculo', 'informe-final',
  'trabajo-en-equipo', 'contrato-de-equipo', 'busqueda-bibliografica',
]);

// Resúmenes de lecturas y talleres que cambiaron de caso para aceite esencial.
const RESUMENES: Record<string, string> = {
  'programa-del-curso':
    'El programa completo de IQYA-2031 para 2027-10: horarios y equipo, descripción y metodología (PO-PBL y aula invertida), el reto de la planta de aceite esencial, resultados ABET, los ocho módulos, el programa clase por clase, la distribución de la nota, cómo funcionan quices, exámenes, talleres, laboratorios, sustentaciones y póster, las fechas clave, la escala AIAS de uso de IA y las políticas del curso.',
  'cronograma-interactivo':
    'El calendario de 2027-10, semana por semana. Arriba, qué sigue: el próximo quiz, taller, laboratorio, examen y entrega, con cuenta regresiva. Abajo, las 16 semanas con quices, talleres, laboratorios, exámenes, entregas de bitácora, coevaluaciones y retroalimentaciones. Se filtra por tipo y resalta la semana actual.',
  'bitacoras-de-calculo':
    'Qué va en cada una de las cuatro bitácoras de la planta de aceite esencial y cómo se califican: materia prima y diagrama de bloques; PFD, bombas, válvulas y agitación; arrastre de vapor con los datos del piloto y del Laboratorio 1, condensación, winterización y servicios; y la rectificación por lotes al vacío con el costo de la planta. Con la estructura de una bitácora, el formato, el manejo de fuentes, los errores comunes y las fechas de entrega.',
  'informe-final':
    'Qué llevan el documento final (10 % de la nota) y el póster (5 %), y cómo se califican: las doce secciones del documento, con la bitácora y las partes del libro que corresponden a cada una, los anexos, el formato, la lista de revisión, la composición y los tamaños del póster, y la sesión de la semana de finales con la rúbrica del póster por niveles.',
  'busqueda-bibliografica':
    'Once plataformas para encontrar, leer y sintetizar literatura científica: Google Scholar, Web of Science y Scopus, y ocho herramientas de IA (ChatGPT, Gemini, Gemini Notebook, Claude, Perplexity, SciSpace, Consensus y Connected Papers) con sus modelos y planes de noviembre de 2026. Trae estrategias de búsqueda con el caso del arrastre de vapor, un flujo de trabajo para el proyecto y la escala AIAS del curso: en las entregas se puede buscar y leer fuentes con IA, declarándolo.',
  'taller-01-analisis-de-pfd':
    'Se hace en papel, en la sesión del jueves 4 de febrero, en parejas que asigna el profesor. Cada pareja recibe su propio plano de una planta de ron a partir de melaza, con quince errores de dibujo y de ingeniería, una hoja de respuesta con el enunciado y la hoja de consulta con las reglas del capítulo 2 del libro. La pareja dibuja el diagrama de bloques, sigue la melaza hasta el ron, encuentra y corrige ocho errores, explica el reflujo de la columna y dibuja el fermentador como en un P&ID; al final, cada uno responde solo un boleto de salida sobre un plano limpio. La página trae un plano de práctica con su visor.',
  'taller-02-analisis-granulometrico':
    'Se resuelve en un cuaderno de Google Colab dentro de la sesión del jueves 11 de febrero, en parejas que asigna el profesor, y cada pareja trabaja con sus propios datos, que salen del número que recibe al comenzar. En la Parte A compara una arena para el lecho de un filtro rápido con tres criterios de la planta y, si no los cumple, dice qué operación la corrige; en la Parte B compara un molino de martillos y uno de rodillos para el maíz de un alimento balanceado, recomienda uno y dice qué concede. El cuaderno trae los símbolos, las funciones y un ejemplo resuelto con harina de trigo, que se corre antes de clase, y se sube a Bloque Neón en la sesión. Al final, cada uno responde solo un boleto de salida en papel.',
};

// Las guías permanentes en el orden en que se usan. La de las sustentaciones es de 2027-10.
const ORDEN_GUIAS: Record<string, number> = {
  'programa-del-curso': 1, 'trabajo-en-equipo': 3, 'contrato-de-equipo': 4,
  'bitacoras-de-calculo': 5, 'informe-final': 7, 'busqueda-bibliografica': 8,
};

// Lecturas reescritas para 2027-10: su tiempo real de lectura y la fecha de la revisión.
const REVISADAS: Record<string, { readingMinutes: number; date: string; tags?: string[]; title?: string }> = {
  'informe-final': {
    title: 'Documento final y póster', readingMinutes: 15, date: '2026-12-30',
    tags: ['documento final', 'póster', 'estructura', 'evaluación'],
  },
  'busqueda-bibliografica': { readingMinutes: 35, date: '2026-11-21' },
  'taller-01-analisis-de-pfd': {
    readingMinutes: 15, date: '2026-12-30',
    tags: ['PFD', 'P&ID', 'errores de dibujo', 'Turton', 'ISA-5.1', 'taller en papel'],
  },
  'taller-02-analisis-granulometrico': {
    readingMinutes: 10, date: '2026-12-30',
    tags: ['tamizado', 'distribución de tamaño', 'D80', 'molienda', 'Colab', 'datos por pareja'],
  },
};

// Guías de lectura de 2027-10 (decisión del profesor, 22 nov 2026): la lectura de cada
// semana son secciones del libro en libro.luishreyes.com, que pide usuario y clave; nada
// del libro va a este sitio. Las guías ocupan las entradas de las lecturas de cada
// semana; las lecturas largas de antes quedan en sus carpetas, sin entrada en el Material.
const GUIA = '/classroom/iqya-2031-2027-10/lecturas/Guias/';
const GUIAS_LECTURA: Record<string, Partial<Reading>> = {
  'lectura-01-operaciones-unitarias': {
    title: 'Guía de lectura · Semana 1: las operaciones unitarias',
    summary:
      'Qué leer del capítulo 1 del libro (secciones 1.1, 1.3, 1.4 y 1.5): qué es una operación unitaria, cómo se clasifica, qué diferencia aprovecha cada separación y la planta de aceite esencial como secuencia de operaciones. Con las preguntas de la semana y lo que pasa en clase. El quiz de práctica del jueves sale de ahí.',
    date: '2026-11-22', readingMinutes: 45,
    tags: ['guía de lectura', 'libro', 'operaciones unitarias', 'clasificación', 'aceite esencial'],
    href: GUIA + 'Guia_Semana_01.html',
  },
  'lectura-02-diagramas-ingenieria': {
    title: 'Guía de lectura · Semana 2: los diagramas de ingeniería',
    summary:
      'Qué leer del capítulo 2 del libro (secciones 2.2 a 2.5 y dos apartados de «Para consultar»): los tres diagramas de una planta, el diagrama de bloques, el PFD con sus códigos, corrientes, servicios, lazos y alivios, y el P&ID con la etiqueta de cada instrumento, el estudio de riesgos y los típicos. Con las preguntas de la semana. De ahí salen el Quiz 1 y lo que pide el Taller 1.',
    date: '2026-11-22', readingMinutes: 65,
    tags: ['guía de lectura', 'libro', 'PBD', 'PFD', 'P&ID', 'ISA-5.1', 'Turton'],
    href: GUIA + 'Guia_Semana_02.html',
  },
  'lectura-03-reduccion-tamano': {
    title: 'Guía de lectura · Semana 3: sólidos particulados',
    summary:
      'Qué leer de los capítulos 5, 6 y 7 del libro (cinco secciones y un apartado de «Para consultar»): la distribución de tamaños y sus modelos, el análisis por tamizado paso a paso, las máquinas de reducción de tamaño y cómo se trata la cáscara húmeda. Con las preguntas de la semana. De ahí salen el Quiz 2 y lo que pide el Taller 2.',
    date: '2026-11-22', readingMinutes: 50,
    tags: ['guía de lectura', 'libro', 'distribución de tamaños', 'tamizado', 'molienda', 'cáscara'],
    href: GUIA + 'Guia_Semana_03.html',
  },
  'lectura-05-bombas': {
    week: 6, order: 5,
    title: 'Guía de lectura · Semana 6: bombas',
    summary:
      'Qué leer del capítulo 11 del libro: las familias de bombas por dentro, la carta del fabricante y dónde debe trabajar una bomba, las leyes de afinidad y lo que cuesta cada manera de regular, el arreglo en serie y en paralelo, los líquidos viscosos, las de desplazamiento positivo con su válvula de alivio y la selección con su hoja de datos. Con las preguntas de la semana. De ahí sale el Quiz 4.',
    date: '2026-11-22', readingMinutes: 35,
    tags: ['guía de lectura', 'libro', 'bombas', 'curvas características', 'leyes de afinidad', 'desplazamiento positivo', 'hoja de datos'],
    href: GUIA + 'Guia_Semana_06_Bombas.html',
  },
  'lectura-06-agitacion': {
    week: 7, order: 7,
    title: 'Guía de lectura · Semana 7: agitación y escalado',
    summary:
      'Qué leer de los capítulos 14 y 15 del libro: el tanque y sus bafles, los impulsores y cuál escoger, el número de potencia y el motor, el caudal que bombea un impulsor y los remolinos más pequeños, los sólidos que se hunden y los que flotan, el tamaño de las gotas y las reglas para escalar un tanque agitado. Con las preguntas de la semana. De ahí sale el Quiz 6, y es la base del Laboratorio 2.',
    date: '2026-11-22', readingMinutes: 65,
    tags: ['guía de lectura', 'libro', 'agitación', 'impulsores', 'número de potencia', 'gotas', 'escalado'],
    href: GUIA + 'Guia_Semana_07.html',
  },
  // El banner es la columna del alambique del capítulo 31 del libro, una figura propia, sin sus rótulos.
  'lectura-12-destilacion-por-lotes': {
    week: 13, order: 13,
    title: 'Guía de lectura · Semana 13: destilación por lotes',
    summary:
      'Qué leer del capítulo 31 del libro (secciones 31.1 a 31.4 y 31.6): cómo cambian el líquido y el destilado de un alambique mientras trabaja, la ecuación de Rayleigh y su integral con trapecios, el calor y el tiempo del lote, los cortes, y la columna sobre el calderín con sus escalones, el reflujo mínimo y las dos maneras de manejar el reflujo. Con las preguntas de la semana. De ahí sale el Quiz 11, y es la base del Laboratorio 3 y de la rectificación en la Bitácora 4.',
    date: '2026-12-29', readingMinutes: 55,
    tags: ['guía de lectura', 'libro', 'destilación por lotes', 'ecuación de Rayleigh', 'cortes', 'reflujo', 'rectificación por lotes'],
    href: GUIA + 'Guia_Semana_13.html',
    bannerImg: '/classroom/iqya-2031-2027-10/lecturas-banners/destilacion-por-lotes.jpg',
  },
  'lectura-14-comunicacion-visual': {
    week: 16, order: 16,
    title: 'Guía de lectura · Semana 16: figuras y póster',
    summary:
      'Qué leer del apéndice de comunicación visual del libro para las figuras del documento final y el póster: la gráfica según la pregunta, los ejes, las medidas y el modelo, el color, el pie y las tablas. Trae once preguntas para revisar tres figuras de sus bitácoras y las secciones que cubre el Examen 3. No hay quiz.',
    date: '2026-12-30', readingMinutes: 20,
    tags: ['guía de lectura', 'libro', 'comunicación visual', 'figuras', 'póster', 'documento final'],
    href: GUIA + 'Guia_Semana_16.html',
    bannerImg: '/classroom/iqya-2031-2026-20/lecturas-banners/l14.jpg',
  },
};

// Lecturas de pectina que no tienen lugar en 2027-10: el mezclado y el escalado
// (Lectura 07) entran en la guía de la semana 7, con el capítulo 15 del libro.
// Lo demás que sale lo decidió el profesor el 22 nov 2026: el equilibrio, el
// flash y McCabe-Thiele los da Fenómenos de Transporte Macroscópicos; los
// intercambiadores no tienen sesión propia (de ellos se queda el simulador, en
// la semana 9, para el condensador), y los talleres de pectina dan paso a los
// cinco de 2027-10.
const LECTURAS_RETIRADAS = new Set([
  'lectura-07-mezclado',
  'lectura-08-intercambiadores-de-calor', 'lectura-10-equilibrio-de-fases',
  'lectura-11-destilacion-flash', 'lectura-13-destilacion-continua',
  'taller-03-seleccion-de-bombas', 'taller-04-suspension-de-solidos',
  'taller-05-intercambiador-tubo-coraza', 'taller-06-filtracion-de-levadura',
  'taller-07-rachford-rice', 'taller-08-rayleigh', 'taller-09-mccabe-thiele',
]);
const PRESENTACIONES_RETIRADAS = new Set([
  'intercambiadores-i', 'intercambiadores-ii',
  'equilibrio-de-fases', 'destilacion-flash', 'destilacion-continua',
  // La de agitación y mezclado de 2027-10 junta en una las dos de pectina.
  'mezclado-de-fluidos',
  // La de platos y empaques junta el diseño de platos, las eficiencias y el empaque.
  'eficiencias-en-destilacion',
]);
// El simulador del ecofiltro es una actividad de flujo de fluidos. Siguen en
// la página pública de estrategias de docencia, que junta los de todos los
// semestres.
const SIMULADORES_RETIRADOS = new Set([
  'explorador-bernoulli', 'explorador-equilibrio-flash', 'explorador-ecofiltro',
]);
// El simulador de operaciones unitarias (simulaciones/Simulador.html): una sola página con el selector de la operación.
// Cada operación conserva su entrada, su semana y su llave de publicación, y abre la página en lo suyo.
const SIMULADOR: Record<string, { title: string; file: string; bannerImg: string; week?: number; sessionNumber?: number; description: string; tags: string[] }> = Object.fromEntries(
  ([
    ['explorador-bernoulli', 'tuberia', 'Simulador de flujo en tuberías', undefined, undefined,
      'La línea de agua de servicios del capítulo 10 del libro, en tres dimensiones: los dos tanques, la bomba, la tubería con sus codos y sus válvulas y el líquido que la recorre. Muestra en qué se va la cabeza de la bomba, el régimen y el factor de fricción de cada tramo, el diámetro que deja la velocidad en su intervalo, el cruce de las dos curvas, dos bombas en serie o en paralelo, la válvula contra el variador y el NPSH de la succión.',
      ['Bernoulli', 'pérdidas', 'factor de fricción', 'diámetro', 'curva del sistema', 'serie y paralelo', 'variador', 'NPSH']],
    ['explorador-bombas-centrifugas', 'bombas', 'Simulador de bombas', 6, 11,
      'La línea de agua de servicios del capítulo 11 del libro con su bomba centrífuga abierta: el impulsor gira, el líquido lleva el color de su presión y las burbujas salen cuando falta NPSH. Tiene la carta del fabricante, la válvula, el variador y el recorte con la potencia que pide cada uno, dos bombas en serie o en paralelo, la cavitación, la corrección por viscosidad y la selección con su motor.',
      ['bombas', 'curva característica', 'punto de operación', 'NPSH', 'cavitación', 'leyes de afinidad', 'variador', 'serie y paralelo', 'viscosidad']],
    ['explorador-agitacion', 'agitacion', 'Simulador de agitación', 7, 13,
      'Abre en el tanque de lavado de la planta de aceite esencial, donde la cáscara flota: súbale la velocidad hasta hundirla y mire la potencia que cuesta. En el mismo tanque se cambian el impulsor, los bafles, la velocidad y el líquido, y se agregan sólidos, gotas o gas. Calcula la potencia y el motor, el tiempo de mezcla, la suspensión, el tamaño de las gotas, el régimen del gas, el escalado y el calentamiento por la camisa, con las correlaciones de los capítulos 14 y 15 del libro. Entre los casos están el vaso del Laboratorio 2 con sus dos impulsores, el reactor y la marmita de puré de esos capítulos.',
      ['agitación', 'número de potencia', 'tiempo de mezcla', 'Zwietering', 'Joosten', 'emulsiones', 'kLa', 'escalado', 'camisa de vapor']],
    ['explorador-molienda', 'molienda', 'Simulador de molienda y tamizado', 5, 5,
      'Seis máquinas de reducción de tamaño abiertas para verlas trabajar, movidas por la misma simulación de partículas: mandíbulas, rodillos, martillos, bolas, discos y cuchillas. Arranca con la cáscara cítrica húmeda en el molino de cuchillas, que no tiene índice de Bond y se calcula por consumo específico. Con los demás materiales calcula la energía con la ley de Bond, el motor y el calor que se queda en el producto, y dice qué máquinas aceptan la alimentación. Al final van la distribución de tamaños y la tamizadora de golpeteo.',
      ['molienda', 'ley de Bond', 'consumo específico', 'velocidad crítica', 'motor', 'balance térmico', 'Rosin-Rammler', 'tamizado']],
    ['explorador-filtracion', 'filtracion', 'Simulador de filtración', 10, 20,
      'Abre en la winterización del aceite del capítulo 18 del libro: el enfriado, el reposo del lote en TK-201 y el filtro de placas F-201, con el agua que sale de solución, las gotas que alcanzan a caer y el área de placa por los tres criterios. Siguen la torta y la recta de Ruth en una celda de ensayo, la prensa de cámaras con el lodo de alumbre, que se llena a caudal y después a presión constante, y el tambor rotatorio al vacío.',
      ['filtración', 'winterización', 'filtro de placas', 'reposo', 'ley de Stokes', 'agua disuelta', 'recta de Ruth', 'torta compresible', 'filtro prensa', 'tambor rotatorio']],
    ['explorador-intercambiadores', 'intercambiadores', 'Simulador de intercambiadores y condensación', 9, 18,
      'Abre en el tren de condensación del arrastre, E-201 y E-202, con el modelo del capítulo 23 del libro: la curva de condensación, las dos zonas de E-201, el subenfriador, los coeficientes con sus caídas de presión y el venteo del aire con lo que se lleva de aceite. Las salidas las da el equipo instalado, y lo que pide el proceso va aparte. Trae también los otros cuatro equipos del capítulo 22, abiertos para ver por dónde va cada fluido: tubos y coraza, placas, doble tubo y aeroenfriador.',
      ['condensador', 'E-201', 'E-202', 'arrastre de vapor', 'curva de condensación', 'incondensables', 'ε-NTU', 'Bell-Delaware', 'tubos y coraza', 'placas', 'doble tubo', 'aeroenfriador']],
    ['explorador-equilibrio-flash', 'flash', 'Simulador de equilibrio y flash', undefined, undefined,
      'Los capítulos 29 y 30 del libro en tres equipos. En un matraz con su condensador se ve el equilibrio entre un líquido y su vapor: el diagrama de temperatura y composición, el azeótropo del etanol con cuatro modelos, el agua y el limoneno que hierven juntos por debajo de 100 °C, y la volatilidad relativa de un aceite al vacío. Después, el preflash del licor de la pectina, con calentador o solo por la válvula, su fracción vaporizada y su calor. Al final, el separador V-103 de la planta de benceno, con la ecuación de Rachford-Rice paso a paso y el tamaño del tambor, horizontal o vertical.',
      ['equilibrio de fases', 'Raoult', 'Wilson', 'azeótropo', 'líquidos inmiscibles', 'flash', 'Rachford-Rice', 'tambor separador']],
    ['explorador-mccabe-thiele', 'continua', 'Simulador de destilación continua', 13, 25,
      'La columna del capítulo 33 del libro, que recupera el etanol del licor de la pectina, completa y abierta para ver sus platos: los dos balances, la condición de la alimentación y la recta q, el reflujo mínimo con su pellizco, los escalones de McCabe y Thiele marcados a la vez en la columna y en el diagrama, el reflujo de diseño con el vapor y el agua que pide, y los platos reales con la altura. Tiene también una columna de mosto, con rehervidor o con vapor vivo, y la de benceno y tolueno del capítulo 2. En POU sirve para repasar McCabe-Thiele antes de llevarlo al lote de la Bitácora 4.',
      ['destilación continua', 'McCabe-Thiele', 'recta q', 'reflujo mínimo', 'pellizco', 'etapas de equilibrio', 'Fenske', 'O’Connell', 'vapor vivo']],
    ['explorador-destilacion-lotes', 'lotes', 'Simulador de destilación por lotes', 13, 25,
      'Abre en el alambique de 10 L del capítulo 31 del libro y corre el lote: lo que queda en el calderín, lo que gotea y lo que se junta en cada recibo, la integral de Rayleigh con trapecios, el calor, el tiempo y los cortes. Después le pone una columna a la misma carga, con los escalones de cada instante y las dos maneras de manejar el reflujo. Termina en el lote del aceite esencial al vacío del capítulo 35: cuánto linalol se va con el limoneno según el reflujo y las etapas. Los dos modos del Laboratorio 3 están entre los casos.',
      ['destilación por lotes', 'ecuación de Rayleigh', 'alambique', 'cortes', 'reflujo constante', 'composición constante', 'McCabe-Thiele', 'aceite esencial al vacío']],
    ['explorador-torre-de-platos', 'platos', 'Simulador de platos y empaques', 15, 29,
      'La columna de etanol y agua de los capítulos 36 y 37 del libro, primero con platos perforados y después con empaque: qué límite aparece cuando cambia la carga (lloriqueo, arrastre, inundación o bajante), qué diámetro pide, cuánto calienta el rehervidor la caída de los 43 platos, cuántos platos reales hacen falta y cuántos metros de lecho hacen lo mismo. Las dos últimas escenas pasan a la columna del aceite esencial al vacío, donde la caída de presión decide si el calderín queda por debajo de los 90 °C, como en el Taller 5.',
      ['platos perforados', 'ventana de operación', 'inundación', 'lloriqueo', 'carta de Fair', 'eficiencia de Murphree', 'empaque', 'HETP', 'caída de presión', 'columna al vacío']],
    ['explorador-ecofiltro', 'ecofiltro', 'Simulador del ecofiltro', undefined, undefined,
      'El biopercolador de una central hidroeléctrica colombiana, que retira el sulfuro de hidrógeno (H₂S) que suelta el agua de un río contaminado. En la primera parte usted opera el ventilador durante una semana en la que la carga cambia hora por hora, a mano o con un control automático, y ve si el tanque queda en succión o bota gas, qué presiones hay a lo largo del tren y a dónde fue el H₂S. En la segunda se abre la torre: los perfiles del lecho, lo que frena la remoción, el ventilador, el balance de azufre y lo que haría falta para llegar a 20 ppm. El modelo es el de la tesis de maestría de Jesús Rafael Acevedo Mastrogiacomo.',
      ['actividad de clase', 'biopercolador', 'H₂S', 'ventiladores', 'curva del sistema', 'control automático', 'transferencia de masa', 'biopelícula', 'balance de azufre']],
  ] as [string, string, string, number | undefined, number | undefined, string, string[]][]).map(([id, op, title, week, sessionNumber, texto, tags]) => [
    id,
    { title, file: `Simulador.html#${op}`, bannerImg: `/classroom/iqya-2031-2027-10/simuladores-banners/${id}.jpg`, week, sessionNumber, description: texto, tags },
  ]),
);
// La semana de 2027-10 de lo heredado que se queda, según su cronograma.
const SEMANA_2027: Record<string, number> = {
  'explorador-graficos': 16,
};
// La sesión de 2027-10 de lo que conserva la entrada de 2026-20. El Explorador de gráficos
// es de la semana 16, sin sesión: se estudia por cuenta propia.
const SESION_2027: Record<string, number | undefined> = {
  'diagramas-ingenieria': 3, 'pid-instrumentacion': 3, 'manual-diagramas': 3,
  'propiedades-solidos-particulados': 5, 'reduccion-de-tamano': 5,
  'explorador-graficos': undefined,
};
const sesion2027 = (id: string, heredada?: number) => (id in SESION_2027 ? SESION_2027[id] : heredada);

// Descripciones que en 2026-20 hablaban de la planta de pectina.
const DESCRIPCIONES: Record<string, string> = {
  'presentacion-del-curso':
    'La sesión inaugural completa: bienvenida y la planta de aceite esencial, equipo docente, objetivos y resultados ABET, las ocho estaciones del proceso, metodología, módulos y ritmo del semestre, evaluación, uso de IA y expectativas.',
  'diagramas-ingenieria':
    'El diagrama de bloques y el PFD, con la planta de benceno del capítulo 2 del libro y sus figuras: los tres diagramas, los símbolos de la ISO 10628-2, los códigos de los equipos, las corrientes, la tabla de corrientes y sus tres comprobaciones, el balance con cierre de ±1 %, los servicios, los lazos de control, las plantas por lotes, las reglas del dibujo y el PFD de su planta en las bitácoras.',
  'pid-instrumentacion':
    'El P&ID del separador de alta V-102 de la planta de benceno, con las figuras y las animaciones del capítulo 2 del libro: la identificación de las líneas y su clase, la etiqueta de un instrumento y las letras de la ISA-5.1, globos, válvulas y líneas, un lazo del PFD al P&ID, la presión de ajuste de la PSV, un estudio de riesgos, los típicos, la lista de revisión y lo que agrega una planta de alimentos. Con el recuadro interactivo para leer los códigos del plano.',
  'propiedades-solidos-particulados':
    'Cómo se describe un sólido de millones de granos, con la caliza molida del capítulo 5 del libro y sus figuras: los diámetros equivalentes y la esfericidad, la difracción láser, el ensayo con la tamizadora de golpeteo y cuándo vale, la curva acumulada y sus tres modelos, el área que ponen los finos, las tres densidades, los índices de Carr y de Hausner, la explosividad de los polvos y el muestreo con el divisor de rifles. Con siete animaciones de los capítulos 5 y 6.',
  'reduccion-de-tamano':
    'Cómo se rompe un sólido y cuánta energía pide, con la planta de carbonato del capítulo 7 del libro y sus figuras: los mecanismos de rotura, las leyes de Rittinger, Kick y Bond con el índice de trabajo, las tres etapas, las máquinas por dentro, el molino de bolas, el circuito cerrado, el hierro y el calor que deja el molino, el corte de los alimentos, la pimienta y el calor, los fibrosos y la cáscara de naranja húmeda. Con seis animaciones del capítulo.',
  'arrastre-de-vapor':
    'Por qué el aceite de la cáscara sale con el vapor por debajo de 100 °C y por qué sale tan despacio, con el área 200 del capítulo 32 del libro y sus figuras: las tres formas del arrastre, el Clevenger del laboratorio, el equilibrio de dos líquidos inmiscibles y de un aceite de varios componentes, la hidrodifusión y la brecha con el equilibrio, los dos modelos de rendimiento y su ajuste, los criterios de corte del lote, el extractor por dentro, el escalado, el tiempo muerto, la batería de cuatro extractores, su P&ID y el balance del área. Con cuatro animaciones del capítulo.',
  'bombas':
    'Cómo se escoge una bomba, con la línea de agua de servicios del capítulo 11 del libro y sus figuras: las dos familias y lo que fija cada una, las ocho por dentro, la centrífuga y sus impulsores, la velocidad específica, la carta del fabricante y la ventana de operación, el punto de operación, la válvula, el variador y el recorte con las leyes de afinidad y lo que cuesta cada manera, la serie y el paralelo con sus riesgos, la corrección por viscosidad, la válvula de alivio, las reciprocantes y las rotatorias, y la selección con su hoja de datos. Con diez animaciones del capítulo.',
  'valvulas-control-vacio':
    'Qué válvula sirve para cada servicio y cómo se dimensiona la válvula de control de una línea con bomba, con la línea de agua del capítulo 13 del libro y la columna de rectificación del 12: las válvulas manuales por dentro y cuánto pierde cada una, la retención, la válvula de control con su posición de falla, el Cv, las características inherente e instalada y la cavitación; la válvula del caso con su carrera, su ganancia y su instalación, y los sistemas de vacío, con la carga de aire y limoneno y la elección para la columna. Con cinco animaciones y los cortes que se mueven de los capítulos.',
  'agitacion-y-mezclado':
    'Cómo se arma un tanque agitado y cómo se escala, con el reactor de extracción de los capítulos 14 y 15 del libro y sus figuras: las proporciones, los bafles y la altura que mueve cada impulsor, los siete impulsores en corte y en isométrico, el número de potencia, el motor, el caudal que bombea un impulsor y la escala de Kolmogorov, la suspensión de lo que se hunde y el arrastre de lo que flota, el tamaño de las gotas, el tiempo de mezcla y las reglas de escalado, con diez animaciones de los dos capítulos; cierra con el tanque de lavado de la Bitácora 2 y el Laboratorio 2.',
  'condensacion-y-decantacion':
    'Cómo condensa el vapor que sale de los extractores y cómo se separa el aceite del agua, con el tren de condensación de los capítulos 23 y 17 del libro y sus figuras: la película de condensado, los gases incondensables y el venteo, las disposiciones de un condensador, sus corazas, sus deflectores y el subenfriamiento, la curva de condensación del vapor con aceite, el rocío y la meseta, el agua de torre, E-201 por dentro y por zonas; después el florentino, con la regla del área, la gota de diseño, sus comprobaciones, la pierna del agua, el venteo y la seguridad, las gotas que no se juntan, los coalescedores, el hidrolato y el florentino en corte. Con siete animaciones de los dos capítulos.',
  'refrigeracion':
    'Cómo un refrigerante que hierve a baja presión enfría el aceite de la winterización, con el enfriador empacado de propano del capítulo 26 del libro y sus figuras: el frío en una planta de alimentos y la planta de frío de la juguera, los cuatro equipos del ciclo de compresión de vapor, el efecto refrigerante, la potencia y el COP, el ciclo en el diagrama presión-entalpía, la carga del lote y el ciclo del enfriador, el COP contra las dos temperaturas y el ciclo real; después los refrigerantes, con su clase de seguridad, su límite de concentración en Bogotá, su PCG y las reglas de cada país, el condensador en Bogotá con el evaporativo E-401 en isométrico, y los refrigerantes secundarios: el agua cerca de 0 °C, el propilenglicol y la diferencia de cada equipo. Con dos animaciones del capítulo; cierra con lo que pide la Bitácora 3.',
  'filtracion-y-winterizacion':
    'Cómo se le quita al aceite frío el agua que trae, con la winterización del capítulo 18 del libro y sus figuras: la filtración de torta y la de profundidad, la ecuación de la filtración con la resistencia de la torta y la de la tela, la recta de Ruth y su ensayo, los ensayos de Ruth y el escalado, la torta compresible y el efecto de la presión, la resistencia de algunas tortas, y como contexto la prensa de cámaras en isométrico, su ciclo y el tambor rotatorio a vacío, con dos videos; después la torta de ayuda filtrante, su resistencia, la precapa, la alimentación al cuerpo y el polvo, y el aceite frío: cómo retiene un filtro de profundidad, los cartuchos, las bolsas y las placas, el agua del aceite, el reposo del lote, el área de placa y la seguridad del filtro. Con seis animaciones del capítulo; cierra con lo que pide la Bitácora 3.',
  'servicios-e-integracion-energetica':
    'De dónde sale el calor que gasta la planta de aceite esencial y cuánto se puede recuperar, con sus servicios de los capítulos 28 y 27 del libro y sus figuras: la temperatura de cada servicio y el manómetro en Bogotá, la casa de calderas en isométrico, el calor, el gas y el costo del vapor, el diámetro de la línea y su condensado, las trampas, la presión que las hace drenar y el estancamiento, la torre de enfriamiento con su purga, su reposición y sus ciclos; después las corrientes calientes y frías, las curvas compuestas, el pliegue y sus tres reglas, y el agua de la caldera calentada con el vapor del arrastre, con cuatro animaciones. Cierra con lo que pide la Bitácora 3.',
  'destilacion-por-lotes':
    'Qué cambia en un alambique mientras trabaja y qué se gana cuando se le pone una columna, con el alambique de 10 L del capítulo 31 del libro y sus figuras: la destilación diferencial y la ecuación de Rayleigh, la integral con trapecios, la composición que gotea y la del recibo, la temperatura del calderín, el calor y el tiempo del lote, los cortes, la doble destilación, la columna sobre el calderín con sus escalones, el reflujo mínimo, y el reflujo constante frente a la composición constante. Cierra con lo que pide la Bitácora 4 y con el Laboratorio 3.',
  'vacio-y-azeotropos': 'Por qué el aceite se rectifica al vacío y cómo se diseña esa columna, con el lote de 500 kg del capítulo 35 del libro y sus figuras: la volatilidad relativa a baja presión, la temperatura máxima del calderín, las etapas que caben con platos y con empaque, el diámetro, la altura por el HETP, el linalol que se pierde, el aire que entra y el líquido del calderín. Después, los azeótropos y cuatro maneras de separarlos: dos columnas a dos presiones, la destilación extractiva, el arrastrador con decantador y el tamiz molecular. Cierra con lo que pide la Bitácora 4 y las secciones del capítulo en el libro en línea. Con tres animaciones.',
  'platos-y-empaques': 'Los platos y el empaque con la columna de etanol de los capítulos 36 y 37 del libro. Primero el plato perforado por dentro, sus áreas, los cuatro tipos de plato y los límites de la ventana de operación; con el parámetro de flujo y la carta de Fair salen la velocidad de inundación y el diámetro, y después la caída de presión, la eficiencia de Murphree y los platos reales. Sigue el empaque: el área y los factores, la caída del lecho, la inundación, el diámetro, el HETP y el distribuidor. Al final, la misma columna con los dos internos y la del aceite al vacío. Cierra con lo que pide la Bitácora 4 y con el Taller 5. Con cinco animaciones.',
  'comunicacion-visual-y-poster': 'Cómo se dibujan las figuras del documento final y cómo se arma el póster de la planta, con el apéndice de comunicación visual del libro y sus figuras antes y después de corregirlas: la gráfica según la pregunta, el origen de las barras, la escala logarítmica, las medidas y el modelo, las barras de error, el color, la prueba en gris, el pie y las cifras de una tabla. Después, un mismo resultado en tres soportes, el diagrama de flujo simplificado, el recorrido de tres minutos y la revisión con un asistente de IA. Con dos animaciones y la prueba de los cinco segundos; cierra con la lista de revisión, las secciones del libro y las últimas fechas.',
  'trabajo-en-equipo':
    'La sesión del quiz de práctica: qué distingue a un equipo que funciona, cuánto pesa el equipo en la nota, cómo la coevaluación convierte la nota del equipo en una nota individual para cada integrante, con un ejemplo que se mueve en vivo, y las ocho secciones del contrato que cada equipo firma en clase y sube a Bloque Neón.',
};

const REEMPLAZOS: Record<string, Presentation> = {
  'flujo-de-fluidos': {
    id: 'arrastre-de-vapor',
    week: 4,
    title: 'Arrastre de vapor',
    description: DESCRIPCIONES['arrastre-de-vapor'],
    sessionNumber: 7,
    file: 'Arrastre_de_Vapor/Presentacion_Arrastre_de_Vapor.html',
  },
  agitacion: {
    id: 'agitacion-y-mezclado',
    week: 7,
    title: 'Agitación y mezclado',
    description: DESCRIPCIONES['agitacion-y-mezclado'],
    sessionNumber: 13,
    file: 'Agitacion_y_Mezclado/Presentacion_Agitacion_y_Mezclado.html',
  },
  'bombas-centrifugas': {
    id: 'bombas',
    week: 6,
    title: 'Bombas',
    description: DESCRIPCIONES['bombas'],
    sessionNumber: 11,
    file: 'Bombas/Presentacion_Bombas.html',
  },
  // La de filtración de 2026-20 era de pectina y levadura; la de 2027-10 sigue la winterización del aceite.
  filtracion: {
    id: 'filtracion-y-winterizacion',
    week: 10,
    title: 'Filtración y winterización',
    description: DESCRIPCIONES['filtracion-y-winterizacion'],
    sessionNumber: 20,
    file: 'Filtracion_y_Winterizacion/Presentacion_Filtracion_y_Winterizacion.html',
  },
  // La de destilación diferencial de 2026-20 llegaba hasta el alambique; la de 2027-10 sigue con la columna y el reflujo.
  'destilacion-diferencial': {
    id: 'destilacion-por-lotes',
    week: 13,
    title: 'Destilación por lotes',
    description: DESCRIPCIONES['destilacion-por-lotes'],
    sessionNumber: 25,
    file: 'Destilacion_por_Lotes/Presentacion_Destilacion_por_Lotes.html',
  },
  // Las de diseño de platos y eficiencias de 2026-20 eran de la columna de pectina; la de 2027-10 junta
  // los platos, la eficiencia y el empaque de los capítulos 36 y 37.
  'diseno-de-platos': {
    id: 'platos-y-empaques',
    week: 15,
    title: 'Platos y empaques',
    description: DESCRIPCIONES['platos-y-empaques'],
    sessionNumber: 29,
    file: 'Platos_y_Empaques/Presentacion_Platos_y_Empaques.html',
  },
  'comunicacion-visual': {
    id: 'comunicacion-visual-y-poster',
    week: 16,
    title: 'Comunicación visual y póster',
    description: DESCRIPCIONES['comunicacion-visual-y-poster'],
    file: 'Comunicacion_Visual/Presentacion_Comunicacion_Visual.html',
  },
};

export const pou202710Course: Course = {
  ...pou202620Course,

  slug: 'iqya-2031-2027-10',
  term: '2027-10',
  // La tarjeta SÍ aparece en el índice del aula: el profesor necesita poder
  // entrar al curso desde ahí. Lo que restringe el acceso es la reja, no
  // esconder el curso.
  //
  // Solo entra el equipo docente: la reja muestra una sola puerta y pide
  // el código del equipo docente (`staffAccessHash`), el mismo del semestre
  // anterior. Un estudiante que
  // llegue a la tarjeta ve que el semestre se está armando y no pasa.
  staffOnlyAccess: true,
  identidad: 'uniandes',
  duration: '16 semanas y la de finales, con los pósters',

  // El horario de 2026-20 decía «BloqueNeón» y «Magistral»: en 2027-10 son clases.
  schedule: [
    { label: 'Clase', detail: 'Martes 11:00 a.m. a 12:20 p.m. · Salón según Bloque Neón' },
    { label: 'Clase', detail: 'Jueves 11:00 a.m. a 12:20 p.m. · Salón según Bloque Neón' },
  ],

  team: [
    pou202620Course.team[0],
    pou202620Course.team[1],
    { name: 'Eduardo Perea Castillo', role: 'Monitor', email: 'e.pereac@uniandes.edu.co' },
  ],

  // Los mismos objetivos del programa de 2027-10.
  objectives: [
    'Diseñar y dimensionar las operaciones unitarias de un proceso químico completo, que abarca el manejo de sólidos, el transporte de fluidos y la separación final por destilación.',
    'Elaborar e interpretar diagramas de ingeniería profesionales (PBD, PFD y P&ID) según estándares industriales.',
    'Calcular y especificar equipos de proceso con criterios técnicos, económicos y de sostenibilidad, a partir de catálogos y hojas de datos.',
    'Medir en el laboratorio los datos que pide el diseño y juzgar cuánto valen.',
    'Simular procesos completos en ASPEN Plus y validar con ellos los cálculos manuales.',
    'Documentar el diseño en bitácoras de cálculo profesionales y reportes ejecutivos.',
    'Trabajar en equipo, gestionando el tiempo y los recursos con eficacia.',
    'Aplicar pensamiento crítico al elegir alternativas de diseño y resolver problemas.',
    'Comunicar resultados técnicos a audiencias distintas mediante informes y presentaciones.',
  ],

  abet: {
    ...pou202620Course.abet,
    outcomes: pou202620Course.abet.outcomes.map((o, i) =>
      i === 0
        ? {
            ...o,
            indicators: o.indicators.map((ind) =>
              ind.startsWith('1.1.1')
                ? '1.1.1 Define el problema de diseño de la planta de aceite esencial, con sus dos destilaciones: el arrastre de vapor y la rectificación al vacío.'
                : ind,
            ),
          }
        : o,
    ),
  },

  // Ocho módulos. El 4, el 6 y parte del 8 cambiaron para no repetir lo que
  // da Fenómenos de Transporte Macroscópicos el mismo semestre.
  modules: [
    {
      title: 'Módulo 1 · Diagramas',
      topics: [
        'Introducción al proyecto y formación de equipos.',
        'Materia prima y alcance del proyecto.',
        'Diagramas de ingeniería: PBD, PFD y P&ID. El entregable es el PFD completo; el P&ID se practica en el Taller 1.',
        'Simbología: Turton e ISO 10628 para los equipos, ANSI/ISA-5.1 para los instrumentos.',
      ],
    },
    {
      title: 'Módulo 2 · Manejo de sólidos',
      topics: [
        'Caracterización y propiedades de sólidos.',
        'Distribución de tamaños de partícula.',
        'Teoría y equipos de reducción de tamaño.',
        'Desgarrado de la cáscara húmeda y potencia del molino de cuchillas.',
      ],
    },
    {
      title: 'Módulo 3 · Arrastre de vapor',
      topics: [
        'Equilibrio de líquidos inmiscibles.',
        'Relación de vapor e hidrodifusión del aceite en la cáscara.',
        'Diseño del extractor.',
        'Laboratorio 1: arrastre de vapor en Clevenger.',
      ],
    },
    {
      title: 'Módulo 4 · Bombas, válvulas y control',
      topics: [
        'Tipos y mecanismos de bombas: centrífugas y de desplazamiento positivo.',
        'Selección en catálogo, leyes de afinidad, bombas en serie y en paralelo, corrección por viscosidad.',
        'Válvulas según el servicio; válvula de control (Cv, característica y autoridad).',
        'Estrategia de control y sistemas de vacío para la columna.',
      ],
    },
    {
      title: 'Módulo 5 · Agitación',
      topics: [
        'Impulsores y número de potencia.',
        'Suspensión de sólidos y dispersión de gotas.',
        'Criterios de escalado del tanque de lavado y del tanque de enfriamiento.',
        'Laboratorio 2: tamaño de gota de una emulsión contra la velocidad de agitación.',
      ],
    },
    {
      title: 'Módulo 6 · Calor en la planta',
      topics: [
        'El condensador del arrastre: condensación con gases no condensables.',
        'Refrigeración por compresión de vapor: el enfriado de la winterización.',
        'Servicios de planta: vapor, trampas y agua de enfriamiento.',
        'Integración energética del proceso.',
      ],
    },
    {
      title: 'Módulo 7 · Separaciones mecánicas',
      topics: [
        'Decantación de aceite y agua en el florentino.',
        'Filtración de torta y resistencia del medio filtrante.',
        'Winterización: el enfriado y el filtro de profundidad del aceite.',
      ],
    },
    {
      title: 'Módulo 8 · Destilación del producto',
      topics: [
        'Destilación por lotes y políticas de reflujo.',
        'Vacío, efecto de la presión y azeótropos.',
        'Platos y empaques: inundación, diámetro, caída de presión y HETP.',
        'Laboratorio 3: destilación por lotes en modo de olla y en modo de reflujo.',
      ],
    },
  ],

  evaluation: [
    { component: 'Quices', percentage: 10, description: 'Individual · Trece, al empezar la clase, con LockDown Browser.' },
    { component: 'Exámenes', percentage: 25, description: 'Individual, con un punto adicional en pareja · Tres, en papel y con calculadora.' },
    { component: 'Laboratorios', percentage: 15, description: 'Equipo, con prelaboratorio y pregunta oral individuales · Tres prácticas con memorando.' },
    { component: 'Talleres en clase', percentage: 10, description: 'Parejas, con boleto de salida individual · Cinco, dentro de la sesión.' },
    { component: 'Bitácoras de cálculo', percentage: 15, description: 'En equipo, con coevaluación · Cuatro entregas durante el semestre.' },
    { component: 'Sustentaciones de seguimiento', percentage: 10, description: 'En equipo, con 40 de los 100 puntos individuales · Cuatro, una por bitácora.' },
    { component: 'Documento final', percentage: 10, description: 'En equipo, con coevaluación · Hasta 25 páginas.' },
    { component: 'Póster', percentage: 5, description: 'En equipo, con coevaluación y 30 de los 100 puntos individuales · La sesión de pósters es en la semana de finales.' },
  ],

  aias: {
    ...pou202620Course.aias!,
    levels: [
      { level: 1, title: 'Sin IA', description: 'No se permite uso de IA.', application: 'Quices, exámenes, prelaboratorios y talleres en papel.' },
      { level: 2, title: 'IA para ideas', description: 'IA para generar ideas y estructurar.', application: 'Taller 2, en Colab.' },
      { level: 3, title: 'IA para edición', description: 'IA para refinar y mejorar claridad.', application: 'Memorandos de laboratorio, bitácoras, documento final y póster.' },
      { level: 4, title: 'IA con evaluación', description: 'IA para tareas con evaluación crítica.', application: 'No aplica en este curso.' },
      { level: 5, title: 'Uso completo', description: 'IA integral a discreción.', application: 'No aplica en este curso.' },
    ],
  },

  coevaluation: {
    ...pou202620Course.coevaluation!,
    application: pou202620Course.coevaluation!.application.map((x) =>
      x.replace('la sustentación de pósters', 'la sesión de pósters')),
  },

  deliveries: {
    bitacoras: [
      { label: 'Entrega 1', date: 'Domingo 14 de febrero' },
      { label: 'Entrega 2', date: 'Domingo 14 de marzo' },
      { label: 'Entrega 3', date: 'Domingo 18 de abril' },
      { label: 'Entrega 4', date: 'Domingo 16 de mayo' },
    ],
    coevaluations: [
      { label: 'Coevaluación 1', date: 'Lunes 15 de febrero' },
      { label: 'Coevaluación 2', date: 'Lunes 15 de marzo' },
      { label: 'Coevaluación 3', date: 'Lunes 19 de abril' },
      { label: 'Coevaluación 4', date: 'Lunes 17 de mayo' },
      { label: 'Coevaluación 5', date: 'Semana de finales · documento y pósters' },
    ],
    feedback: [
      { label: 'Retroalimentación 1', date: 'Jueves 18 de febrero' },
      { label: 'Retroalimentación 2', date: 'Martes 30 de marzo' },
      { label: 'Retroalimentación 3', date: 'Jueves 22 de abril' },
      { label: 'Retroalimentación 4', date: 'Jueves 20 de mayo' },
    ],
  },

  // CRONOGRAMA_START
  // Escrito por scripts/pou-2027-10-cronograma.mjs: no editar a mano.
  cronograma: [
    { date: '2027-01-26', day: 'Martes', week: 1, topic: 'Presentación del curso', details: ['El reto: la planta de aceite esencial', 'Metodología, evaluación y uso de IA'], proyecto: 'Publicación del reto del semestre' },
    { date: '2027-01-28', day: 'Jueves', week: 1, topic: 'Equipos, coevaluación y contrato', details: ['Quiz de práctica con LockDown Browser, sin nota'] },
    { date: '2027-02-02', day: 'Martes', week: 2, topic: 'Diagramas de ingeniería: PBD, PFD y P&ID', details: ['Simbología de equipos e instrumentos', 'Codificación de equipos y corrientes'], quiz: 'Quiz 1' },
    { date: '2027-02-04', day: 'Jueves', week: 2, topic: 'Taller 1: análisis de un PFD con errores', details: ['Un plano distinto por pareja'], taller: 'Taller 1' },
    { date: '2027-02-09', day: 'Martes', week: 3, topic: 'Sólidos: caracterización, granulometría y reducción de tamaño', details: ['Distribuciones de tamaño', 'Desgarrado de la cáscara húmeda'], quiz: 'Quiz 2' },
    { date: '2027-02-11', day: 'Jueves', week: 3, topic: 'Taller 2: análisis granulométrico', details: ['En Colab, con datos por pareja'], taller: 'Taller 2', proyecto: 'Bitácora 1: domingo 14 de febrero · Coevaluación: lunes 15 de febrero' },
    { date: '2027-02-16', day: 'Martes', week: 4, topic: 'Arrastre de vapor', details: ['Equilibrio de líquidos inmiscibles', 'Relación de vapor e hidrodifusión', 'Diseño del extractor'], quiz: 'Quiz 3' },
    { date: '2027-02-18', day: 'Jueves', week: 4, topic: 'Retroalimentación 1', details: ['Sustentación de la Bitácora 1 por equipos, 20 minutos cada uno'] },
    { date: '2027-02-23', day: 'Martes', week: 5, topic: 'Laboratorio 1: arrastre de vapor', details: ['Primera mitad de los equipos', 'Clevenger con cáscara de naranja'], laboratorio: 'Laboratorio 1' },
    { date: '2027-02-25', day: 'Jueves', week: 5, topic: 'Laboratorio 1: arrastre de vapor', details: ['Segunda mitad de los equipos', 'Clevenger con cáscara de naranja'], laboratorio: 'Laboratorio 1' },
    { date: '2027-03-02', day: 'Martes', week: 6, topic: 'Bombas: tipos, mecanismos y selección', details: ['Centrífugas y de desplazamiento positivo', 'Leyes de afinidad, serie y paralelo', 'Corrección por viscosidad'], quiz: 'Quiz 4' },
    { date: '2027-03-04', day: 'Jueves', week: 6, topic: 'Válvulas, control y vacío', details: ['Válvulas según el servicio', 'Válvula de control: Cv, característica y autoridad', 'Sistemas de vacío para la columna'], quiz: 'Quiz 5', proyecto: 'Memorando del Laboratorio 1: domingo 7 de marzo' },
    { date: '2027-03-09', day: 'Martes', week: 7, topic: 'Agitación y escalado', details: ['Impulsores y número de potencia', 'Suspensión y dispersión de gotas', 'Criterios de escalado'], quiz: 'Quiz 6' },
    { date: '2027-03-11', day: 'Jueves', week: 7, topic: 'Laboratorio 2: agitación y emulsión', details: ['Todos los equipos', 'Tamaño de gota en el Mastersizer'], laboratorio: 'Laboratorio 2', proyecto: 'Bitácora 2: domingo 14 de marzo · Coevaluación: lunes 15 de marzo' },
    { date: '2027-03-16', day: 'Martes', week: 8, topic: 'Taller 3: hoja de datos de una bomba y su válvula de control', details: ['Con catálogos impresos'], taller: 'Taller 3' },
    { date: '2027-03-18', day: 'Jueves', week: 8, topic: 'Examen 1: arrastre de vapor, bombas, válvulas, control y vacío', details: ['En papel: primero individual y después en pareja'], examen: 'Examen 1', proyecto: 'Memorando del Laboratorio 2: domingo 21 de marzo' },
    { date: '2027-03-30', day: 'Martes', week: 9, topic: 'Retroalimentación 2', details: ['Sustentación de la Bitácora 2 por equipos, 20 minutos cada uno'] },
    { date: '2027-04-01', day: 'Jueves', week: 9, topic: 'Condensación y decantación', details: ['El condensador del arrastre', 'Gases no condensables y venteo', 'El decantador florentino'], quiz: 'Quiz 7' },
    { date: '2027-04-06', day: 'Martes', week: 10, topic: 'Refrigeración', details: ['Ciclo de compresión de vapor', 'El enfriado de la winterización'], quiz: 'Quiz 8' },
    { date: '2027-04-08', day: 'Jueves', week: 10, topic: 'Filtración y winterización', details: ['La torta y el medio filtrante', 'Filtración de profundidad'], quiz: 'Quiz 9' },
    { date: '2027-04-13', day: 'Martes', week: 11, topic: 'Taller 4: el filtro de la winterización y el florentino', details: ['Con datos por pareja'], taller: 'Taller 4' },
    { date: '2027-04-15', day: 'Jueves', week: 11, topic: 'Servicios de planta e integración energética', details: ['Vapor, trampas y agua de enfriamiento', 'Recuperación de calor'], quiz: 'Quiz 10', proyecto: 'Bitácora 3: domingo 18 de abril · Coevaluación: lunes 19 de abril' },
    { date: '2027-04-20', day: 'Martes', week: 12, topic: 'Examen 2: condensación, refrigeración, separaciones mecánicas y servicios', details: ['En papel: primero individual y después en pareja'], examen: 'Examen 2' },
    { date: '2027-04-22', day: 'Jueves', week: 12, topic: 'Retroalimentación 3', details: ['Sustentación de la Bitácora 3 por equipos, 20 minutos cada uno'] },
    { date: '2027-04-27', day: 'Martes', week: 13, topic: 'Destilación por lotes', details: ['Ecuación de Rayleigh', 'Políticas de reflujo'], quiz: 'Quiz 11' },
    { date: '2027-04-29', day: 'Jueves', week: 13, topic: 'Laboratorio 3: destilación por lotes', details: ['Primera mitad de los equipos', 'Air Still Pro en modo de olla y en modo de reflujo'], laboratorio: 'Laboratorio 3' },
    { date: '2027-05-04', day: 'Martes', week: 14, topic: 'Laboratorio 3: destilación por lotes', details: ['Segunda mitad de los equipos', 'Air Still Pro en modo de olla y en modo de reflujo'], laboratorio: 'Laboratorio 3' },
    { date: '2027-05-06', day: 'Jueves', week: 14, topic: 'Vacío y azeótropos', details: ['Efecto de la presión', 'Azeótropos y destilación especial'], quiz: 'Quiz 12', proyecto: 'Memorando del Laboratorio 3: domingo 9 de mayo' },
    { date: '2027-05-11', day: 'Martes', week: 15, topic: 'Platos y empaques', details: ['Inundación y diámetro', 'Caída de presión', 'HETP'], quiz: 'Quiz 13' },
    { date: '2027-05-13', day: 'Jueves', week: 15, topic: 'Taller 5: ¿platos o empaque para la columna al vacío?', details: ['Con la carta de Fair'], taller: 'Taller 5', proyecto: 'Bitácora 4: domingo 16 de mayo · Coevaluación: lunes 17 de mayo' },
    { date: '2027-05-18', day: 'Martes', week: 16, topic: 'Examen 3: destilación por lotes, vacío y azeótropos, platos y empaques', details: ['En papel: primero individual y después en pareja'], examen: 'Examen 3' },
    { date: '2027-05-20', day: 'Jueves', week: 16, topic: 'Retroalimentación 4', details: ['Sustentación de la Bitácora 4 por equipos, 20 minutos cada uno'] },
    { date: '2027-05-25', day: 'Martes', week: 17, topic: 'Sesión de pósters', details: ['Semana de finales: fecha y salón según la programación de finales', 'El PDF del póster se entrega la víspera'], proyecto: 'Documento final y póster · Coevaluación 5' },
  ],
  // CRONOGRAMA_END

  // Con el nuevo formato, exámenes y talleres se cierran en la sesión, los
  // laboratorios tienen reglas propias y la demora se penaliza en memorandos
  // y documento final.
  policies: [
    ...pou202620Course.policies.map((p) => ({
      ...p,
      items: p.items.map((it) =>
        it.startsWith('Correo del curso:')
          ? 'Correo del curso: lh.reyes@uniandes.edu.co, af.infante@uniandes.edu.co, e.pereac@uniandes.edu.co.'
          : it.startsWith('La asistencia a las sesiones magistrales')
          ? 'La asistencia a las clases es obligatoria (control diario).'
          : it.startsWith('Talleres y documento final')
          ? 'Memorandos de laboratorio y documento final: -1 unidad por cada 15 minutos de demora.'
          : it.startsWith('Las bitácoras y la entrega final')
          ? 'Las bitácoras, el documento final y el póster siguen el formato de sus guías.'
          : it.replace('BloqueNeón', 'Bloque Neón'),
      ),
    })),
    {
      category: 'Exámenes y talleres',
      items: [
        'Se entregan al final de la sesión, sin prórroga.',
        'Exámenes en papel, con calculadora científica no programable; sin computador, celular ni apuntes.',
        'La ausencia a un examen se maneja según el Reglamento General de Estudiantes de Pregrado.',
      ],
    },
    {
      category: 'Sustentaciones y póster',
      items: [
        'Quien falta sin una excusa válida tiene cero en esa sustentación o en el póster.',
        'Con excusa válida, conserva los puntos de su equipo y contesta sus preguntas en otra fecha que acuerda con el profesor.',
      ],
    },
    {
      category: 'Laboratorios',
      items: [
        'Sin prelaboratorio no se entra a la práctica.',
        'En el laboratorio se usan bata, gafas y zapato cerrado.',
        'El memorando parte de la hoja de datos firmada por el asistente; sin ella no se califica.',
      ],
    },
  ],

  community: pou202620Course.community.map((c) => ({
    ...c,
    items: c.items.map((it) =>
      it.startsWith('La fecha límite para retirarse')
        ? 'La fecha límite para retirarse del curso es la semana 11 (12 al 16 de abril), la misma semana del semestre que en 2026-20.'
        : it.startsWith('Para esa fecha se habrá publicado')
        ? 'Para esa fecha se habrá publicado cerca del 45 % de la nota.'
        : it === 'Informa al profesor en las primeras dos semanas.'
        ? 'Informe al profesor en las primeras dos semanas.'
        : it,
    ),
  })),

  tagline:
    'Diseñe una planta de aceite esencial a partir de cáscara de cítricos',
  description:
    'En este curso diseñará, dimensionará y simulará una planta de aceite esencial de grado alimentario a partir de cáscara de cítricos, el residuo que deja una juguera. Bajo el enfoque de Diseño Integrado de Productos y Procesos, cada operación unitaria llega la semana en que su equipo la necesita para cerrar un balance: manejo de sólidos, transporte de fluidos, agitación, intercambio de calor, filtración y, sobre todo, destilación, que aquí no recupera un solvente sino que hace el producto. El arrastre de vapor lo extrae de la cáscara y la rectificación al vacío decide su calidad. El modelo es híbrido: aula invertida con lecturas previas, quices al iniciar clase, talleres en pareja dentro de la sesión, tres laboratorios, tres exámenes en papel y trabajo autónomo en equipos de 4-5 personas a lo largo de las 16 semanas.',

  // Naranjas Ambersweet (Keith Weller, USDA ARS, dominio público), en blanco y negro.
  bannerUrl: '/classroom/iqya-2031-2027-10/banner.jpg',

  challenges: {
    label: 'Hervir a 97 lo que hierve a 176',
    term: '2027-10',
    eyebrow: 'Reto del semestre',
    description:
      'Diseñe y dimensione una planta que extrae aceite esencial de la cáscara que deja una juguera. Abra la guía completa del proyecto.',
    href: '/classroom/iqya-2031-2027-10/reto-aceite-esencial.html',
  },

  project: {
    ...pou202620Course.project!,
    title: 'Planta de aceite esencial de cáscara de cítricos',
    overview:
      'Diseño integral de una planta que toma la cáscara que deja una juguera, con 70 a 75 % de humedad y entre 0,5 y 3 % de aceite esencial en base húmeda, y la lleva hasta aceite rectificado. El proceso físico tiene siete pasos: lavado y acondicionamiento, desgarrado a 5 a 10 mm, arrastre de vapor, condensación, decantador florentino, winterización a 5 a 10 °C y rectificación al vacío entre 10 y 20 mbar. La decisión que se toma en el desgarrado reaparece en el rendimiento del arrastre, y la pureza que se le exija a la columna es una decisión económica, no un número dado.',
    rawMaterials: [
      { name: 'Cáscara de lima Tahití', outcome: 'Residuo de exportación colombiano · aceite destilado de grado comercial' },
      { name: 'Cáscara de naranja Valencia', outcome: 'Mayor volumen disponible · aceite con 90 a 95 % de limoneno' },
      { name: 'Cáscara de mandarina', outcome: 'Perfil de oxigenados distinto · afecta el corte de la columna' },
      { name: 'Cáscara de toronja', outcome: 'Menor rendimiento, mayor valor por nota aromática' },
    ],
    // Formato «Etapa · Operación»: el landing de 2027-10 lo parte en dos.
    scope: [
      'Selección y caracterización de la materia prima · Materia prima',
      'Diagramas del proceso: el PFD completo · Diagramas',
      'Lavado, acondicionamiento y desgarrado · Sólidos y agitación',
      'Arrastre de vapor: el extractor · Destilación',
      'Transporte de fluidos y servicios · Fluidos',
      'Condensación y decantador florentino · Calor y decantación',
      'Winterización: enfriado y filtrado del aceite · Separaciones mecánicas',
      'Rectificación al vacío: la columna que hace el producto · Destilación',
    ],
  },

  // Presentaciones y simuladores se heredan apuntando a la carpeta de 2026-20,
  // donde están sus archivos: el sitio arma su ruta con el slug del curso, y
  // copiar `slides/` duplicaría 240 MB. Al actualizar una pieza para 2027-10 y
  // publicarla en la carpeta propia, se le quita `carpeta`.
  // Las que 2027-10 cambia por una nueva: la semana 4 de 2026-20 era flujo de
  // fluidos, que ahora da Fenómenos de Transporte Macroscópicos, y en 2027-10 la
  // sesión 7 es el arrastre de vapor; las bombas pasan de la semana 5 a la 6.
  presentations: pou202620Course.presentations
    .filter((p) => !PRESENTACIONES_RETIRADAS.has(p.id))
    .map((p) =>
      REEMPLAZOS[p.id]
        ? REEMPLAZOS[p.id]
        : PRESENTACIONES_PROPIAS.has(p.id)
        ? { ...p, description: DESCRIPCIONES[p.id] ?? p.description, sessionNumber: sesion2027(p.id, p.sessionNumber) }
        : { ...p, carpeta: 'iqya-2031-2026-20', week: SEMANA_2027[p.id] ?? p.week,
            sessionNumber: p.sessionNumber },
    )
    // La clase de válvulas, control y vacío no tenía presentación en 2026-20.
    .concat([
      {
        id: 'valvulas-control-vacio',
        week: 6,
        title: 'Válvulas, control y vacío',
        description: DESCRIPCIONES['valvulas-control-vacio'],
        sessionNumber: 12,
        file: 'Valvulas_Control_Vacio/Presentacion_Valvulas_Control_Vacio.html',
      },
      // La de condensación y decantación ocupa el lugar de las dos de intercambiadores de 2026-20.
      {
        id: 'condensacion-y-decantacion',
        week: 9,
        title: 'Condensación y decantación',
        description: DESCRIPCIONES['condensacion-y-decantacion'],
        sessionNumber: 18,
        file: 'Condensacion_y_Decantacion/Presentacion_Condensacion_y_Decantacion.html',
      },
      // La clase de refrigeración no tenía presentación en 2026-20.
      {
        id: 'refrigeracion',
        week: 10,
        title: 'Refrigeración',
        description: DESCRIPCIONES['refrigeracion'],
        sessionNumber: 19,
        file: 'Refrigeracion/Presentacion_Refrigeracion.html',
      },
      // La clase de servicios de planta tampoco tenía presentación en 2026-20.
      {
        id: 'servicios-e-integracion-energetica',
        week: 11,
        title: 'Servicios de planta e integración energética',
        description: DESCRIPCIONES['servicios-e-integracion-energetica'],
        sessionNumber: 22,
        file: 'Servicios_e_Integracion_Energetica/Presentacion_Servicios_e_Integracion_Energetica.html',
      },
      // La clase de vacío y azeótropos tampoco tenía presentación en 2026-20.
      {
        id: 'vacio-y-azeotropos',
        week: 14,
        title: 'Vacío y azeótropos',
        description: DESCRIPCIONES['vacio-y-azeotropos'],
        sessionNumber: 28,
        file: 'Vacio_y_Azeotropos/Presentacion_Vacio_y_Azeotropos.html',
      },
    ]),
  // Las once operaciones con capítulo en el libro van en el simulador de una sola página (SIMULADOR, arriba), cada una
  // en su semana. Los demás se sirven desde 2026-20; el Manual de diagramas es el de 2027-10, con sus ejemplos en la
  // unidad HDS o en el proyecto de cada equipo.
  simulations: (pou202620Course.simulations ?? []).filter((sim) => !SIMULADORES_RETIRADOS.has(sim.id)).map((sim) =>
    sim.id in SIMULADOR
      ? { ...sim, ...SIMULADOR[sim.id] }
      : sim.id === 'manual-diagramas'
      ? { ...sim, sessionNumber: sesion2027(sim.id, sim.sessionNumber) }
      : { ...sim, carpeta: 'iqya-2031-2026-20', week: SEMANA_2027[sim.id] ?? sim.week, sessionNumber: sesion2027(sim.id, sim.sessionNumber) },
  ).sort((a, b) => (a.week ?? 99) - (b.week ?? 99)),
  // Las tres operaciones del simulador que no tienen sesión en 2027-10: solo las lee la
  // página pública de simuladores, que muestra esta versión y no la de 2026-20.
  simulacionesFueraDelAula: (pou202620Course.simulations ?? [])
    .filter((sim) => ['explorador-bernoulli', 'explorador-equilibrio-flash', 'explorador-ecofiltro'].includes(sim.id))
    .map((sim) => ({ ...sim, ...SIMULADOR[sim.id] })),

  // La metodología es la misma; solo cambia de qué planta se habla.
  methodology: {
    ...pou202620Course.methodology,
    summary:
      'Aprendizaje orientado a proyectos y basado en problemas (PO-PBL), con aula invertida. Durante todo el semestre su equipo diseña una planta real: la que saca aceite esencial de la cáscara de cítricos que deja una juguera. El proyecto le da contexto a cada tema, y cada tema llega la semana en que su equipo lo va a usar.',
    phases: pou202620Course.methodology.phases.map((f) => ({
      ...f,
      items: f.items.map((it) =>
        it === 'Aplicación de los conceptos al diseño de la planta de pectina.'
          ? 'Aplicación de los conceptos al diseño de la planta de aceite esencial.'
          : it === 'Taller en parejas con problemas reales.'
          ? 'Taller en pareja dentro de la sesión, laboratorio o examen en papel.'
          : it,
      ),
    })),
  },

  // Salvo lo que nombran PRESENTACIONES_PROPIAS y LECTURAS_PROPIAS, el material
  // todavía es el de pectina: se hereda del semestre anterior y los enlaces apuntan a /classroom/iqya-2031-2026-20/, donde los
  // archivos ya están. No se duplican 302 MB en el repositorio para una vista
  // previa. A medida que se escriba el material de aceite esencial, cada
  // entrada se copia a /classroom/iqya-2031-2027-10/ y se le cambia el enlace.
  //
  // OJO: mientras tanto, esos documentos son los MISMOS del curso vivo.
  // Editarlos desde aquí cambia lo que ven los estudiantes de 2026-20.
  readings: [
    {
      slug: 'pagina-del-curso',
      title: 'Página del curso',
      summary:
        'Qué se diseña este semestre, el tren de proceso de la planta de aceite esencial, cómo se trabaja en clase y cómo se califica.',
      date: '2026-10-17',
      category: 'guia',
      order: 9,
      href: '/classroom/iqya-2031-2027-10/pagina.html',
    },
    {
      slug: 'sustentaciones-de-seguimiento',
      order: 6,
      title: 'Sustentaciones de seguimiento',
      summary:
        'El formato, las preguntas y la rúbrica de la conversación que sigue a cada bitácora (10 % de la nota): las cuatro fechas, los 20 minutos de cada equipo, qué se pregunta, cómo prepararse, los 60 puntos del equipo y los 40 de cada estudiante, y qué pasa si falta.',
      date: '2026-12-30',
      readingMinutes: 8,
      tags: ['sustentación', 'retroalimentación', 'rúbrica', 'bitácoras'],
      category: 'guia',
      href: '/classroom/iqya-2031-2027-10/guias/Guia_Sustentaciones/Guia_Sustentaciones.html',
      bannerImg: '/classroom/iqya-2031-2026-20/guias-banners/bitacoras.jpg',
    },
    ...pou202620Course.readings.filter((r) => !LECTURAS_RETIRADAS.has(r.slug)).map((r) =>
      GUIAS_LECTURA[r.slug]
        ? { ...r, ...GUIAS_LECTURA[r.slug] }
        : r.slug === 'lectura-04-transporte-liquidos'
        ? {
            // La semana 4 de 2027-10 es el arrastre de vapor: la guía remite al capítulo 32
            // del libro (22 nov 2026). La Lectura 04 queda en su carpeta, sin entrada.
            ...r,
            slug: 'lectura-04-arrastre-de-vapor',
            title: 'Guía de lectura · Semana 4: el arrastre de vapor',
            summary:
              'Qué leer del capítulo 32 del libro (secciones 32.1 a 32.4 y parte de la 32.5): las tres formas del arrastre y el Clevenger, el equilibrio de dos líquidos inmiscibles, la hidrodifusión y la brecha con el equilibrio, el rendimiento en el tiempo y el corte del lote, y el extractor con su tiempo muerto. Con las preguntas de la semana y lo que pasa en clase. El Quiz 3 sale de ahí.',
            date: '2026-11-22',
            readingMinutes: 45,
            tags: ['guía de lectura', 'libro', 'arrastre de vapor', 'líquidos inmiscibles', 'hidrodifusión', 'extractor'],
            href: GUIA + 'Guia_Semana_04.html',
            bannerImg: undefined,
          }
        : LECTURAS_PROPIAS.has(r.slug)
        ? {
            ...r,
            summary: RESUMENES[r.slug] ?? r.summary,
            ...REVISADAS[r.slug],
            order: ORDEN_GUIAS[r.slug] ?? r.order,
            href: r.href?.replace('/iqya-2031-2026-20/', '/iqya-2031-2027-10/'),
          }
        : r.slug === 'reto-pectina'
        ? {
            ...r,
            slug: 'reto-aceite-esencial',
            title: 'Guía del reto: hervir a 97 lo que hierve a 176',
            summary:
              'La guía del proyecto semestral: diseñar y dimensionar una planta que extrae aceite esencial de la cáscara de cítricos que deja una juguera. Las ocho etapas a integrar, cómo elegir la materia prima, por qué el extractor pide cincuenta veces más vapor que el equilibrio, qué validar en ASPEN Plus y dónde no confiar, las bitácoras y los memorandos de laboratorio con sus fechas, y la rúbrica.',
            date: '2026-10-17',
            tags: ['proyecto', 'reto', 'aceite esencial', 'guía'],
            href: '/classroom/iqya-2031-2027-10/reto-aceite-esencial.html',
          }
        : r.slug === 'lectura-09-filtracion'
        ? {
            // La guía de lectura de la semana 10 ocupa la entrada de la filtración; la
            // Lectura 12 de 2027-10 (filtración y winterización) queda en su carpeta, sin
            // entrada en el Material, como las demás lecturas largas.
            ...r,
            slug: 'guia-semana-10-filtracion',
            order: 11,
            week: 10,
            title: 'Guía de lectura · Semana 10: filtración y winterización',
            summary:
              'Qué leer del capítulo 18 del libro: la filtración de torta, la resistencia de la torta y la del medio, los ensayos a presión constante, la compresibilidad, las ayudas filtrantes y la filtración de profundidad, con la winterización del aceite: el reposo, el agua que llega al filtro y el área de las placas. Con las preguntas de la semana. De ahí sale el Quiz 9, y es la base del filtro de la winterización en la Bitácora 3 y del Taller 4.',
            date: '2026-11-28',
            readingMinutes: 50,
            tags: ['guía de lectura', 'libro', 'filtración', 'torta', 'ayudas filtrantes', 'filtración de profundidad', 'winterización'],
            href: GUIA + 'Guia_Semana_10_Filtracion.html',
          }
        : SEMANA_2027[r.slug]
        ? { ...r, week: SEMANA_2027[r.slug] }
        : r,
    ),
    {
      // La clase de válvulas, control y vacío no tenía lectura en 2026-20.
      slug: 'guia-semana-06-valvulas',
      week: 6,
      order: 6,
      title: 'Guía de lectura · Semana 6: válvulas, control y vacío',
      summary:
        'Qué leer de los capítulos 13 y 12 del libro: las válvulas manuales, con lo que pierde cada una, la retención y el alivio; la válvula de control por dentro, con su posición de falla, su coeficiente de flujo, sus características inherente e instalada y la cavitación; la válvula de control del caso, y los sistemas de vacío para la columna, con la carga de aire y vapor que tienen que sacar. Con las preguntas de la semana. De ahí sale el Quiz 5.',
      date: '2026-11-22',
      readingMinutes: 60,
      tags: ['guía de lectura', 'libro', 'válvulas', 'válvula de control', 'Cv', 'característica instalada', 'vacío'],
      category: 'lectura',
      href: GUIA + 'Guia_Semana_06_Valvulas.html',
      bannerImg: '/classroom/iqya-2031-2026-20/lecturas-banners/l04.jpg',
    },
    {
      slug: 'laboratorio-01-arrastre-de-vapor',
      week: 5,
      order: 40,
      title: 'Laboratorio 1: arrastre de vapor en Clevenger',
      summary:
        'La guía de la práctica de los días 23 y 25 de febrero: rendimiento de aceite contra tiempo con dos tamaños de cáscara de naranja, el caudal de vapor medido con el condensado y los gramos de aceite por kilo de vapor, comparados con el equilibrio y con el extractor piloto. Con el montaje, la seguridad, el procedimiento, los cálculos, la hoja de datos para imprimir, la plantilla de Excel y la rúbrica del memorando.',
      date: '2026-11-22',
      readingMinutes: 15,
      tags: ['laboratorio', 'arrastre de vapor', 'Clevenger', 'rendimiento', 'memorando'],
      category: 'guia',
      href: '/classroom/iqya-2031-2027-10/laboratorios/Laboratorio_01/Laboratorio_01_Arrastre_de_Vapor.html',
    },
    {
      slug: 'laboratorio-02-agitacion-y-emulsion',
      week: 7,
      order: 40,
      title: 'Laboratorio 2: agitación y emulsión',
      summary:
        'La guía de la práctica del 11 de marzo: el número de potencia de una turbina Rushton y de una de palas inclinadas, medido con el par del agitador, y el tamaño de gota de una emulsión de aceite mineral en agua con Tween 80 a cuatro velocidades, medido en el Mastersizer y comparado con la ecuación del libro. Con el montaje impreso en 3D, el procedimiento, los cálculos, la hoja de datos para imprimir, la plantilla de Excel y la rúbrica del memorando.',
      date: '2026-11-22',
      readingMinutes: 15,
      tags: ['laboratorio', 'agitación', 'emulsión', 'número de potencia', 'Weber', 'memorando'],
      category: 'guia',
      href: '/classroom/iqya-2031-2027-10/laboratorios/Laboratorio_02/Laboratorio_02_Agitacion_y_Emulsion.html',
    },
    {
      slug: 'laboratorio-03-destilacion-por-lotes',
      week: 13,
      order: 40,
      title: 'Laboratorio 3: destilación por lotes',
      summary:
        'La guía de la práctica del 29 de abril y el 4 de mayo: la misma carga de etanol y agua destilada en el Air Still Pro en modo de olla, que es el alambique del capítulo 31 del libro, y en modo de reflujo, que es la columna. Con los cortes medidos salen el balance del lote y la ecuación de Rayleigh, las pérdidas de calor, la razón de reflujo, las etapas teóricas y la altura equivalente del empaque, y lo que cuesta el reflujo en tiempo. Con la seguridad, el procedimiento, los cálculos, la hoja de datos para imprimir, la plantilla de Excel y la rúbrica del memorando.',
      date: '2026-12-29',
      readingMinutes: 15,
      tags: ['laboratorio', 'destilación por lotes', 'reflujo', 'ecuación de Rayleigh', 'HETP', 'memorando'],
      category: 'guia',
      href: '/classroom/iqya-2031-2027-10/laboratorios/Laboratorio_03/Laboratorio_03_Destilacion_por_Lotes.html',
    },
    {
      // Nuevo en 2027-10: el Taller 3 de 2026-20 (selección de bombas de pectina) salió.
      slug: 'taller-03-bomba-y-valvula',
      week: 8,
      order: 103,
      title: 'Taller 3 · Hoja de datos de una bomba y su válvula de control',
      summary:
        'Se hace en papel, en la sesión del martes 16 de marzo, en parejas que asigna el profesor. Cada pareja recibe una línea de agua de la planta de aceite esencial, un catálogo impreso de bombas centrífugas y válvulas de control y la hoja de consulta. Arma la curva de la línea, calcula el NPSH disponible, escoge la bomba, el impulsor y el motor, dimensiona la válvula de igual porcentaje y revisa si cavita al caudal mínimo. Los resultados van en dos hojas de datos cortas. Al final, cada integrante responde un boleto de salida. La página trae el catálogo, la hoja de consulta y un servicio de práctica con sus hojas de datos.',
      date: '2026-11-23',
      readingMinutes: 15,
      tags: ['bombas', 'válvula de control', 'hoja de datos', 'NPSH', 'Cv', 'cavitación', 'catálogo', 'taller en papel'],
      category: 'taller',
      href: '/classroom/iqya-2031-2027-10/talleres/Taller_03/Taller_03_Bomba_y_Valvula.html',
      bannerImg: '/classroom/iqya-2031-2026-20/lecturas-banners/l05.jpg',
    },
    {
      // Nuevo en 2027-10: ocupa el lugar del Taller 6 de 2026-20 (separación de levadura).
      // El banner es el florentino del capítulo 17 del libro, una figura propia, sin sus rótulos.
      slug: 'taller-04-filtro-y-florentino',
      week: 11,
      order: 104,
      title: 'Taller 4 · El filtro de la winterización y el florentino',
      summary:
        'Se hace en papel, en la sesión del martes 13 de abril, en parejas que asigna el profesor. Cada pareja recibe el caso de su planta: el condensado que llega al florentino, el lote de la winterización y dos ensayos de la placa del filtro, uno con agua y otro de capacidad. Dimensiona el florentino con la regla del área, encuentra la gota de agua que se lleva el aceite y ubica la pierna del agua; después sigue el lote por el reposo, calcula el agua que llega al filtro y escoge el área de placa. Los resultados van en dos hojas de datos cortas. Al final, cada integrante responde un boleto de salida. La página trae la hoja de consulta, las hojas de datos en blanco y un caso de práctica.',
      date: '2026-11-28',
      readingMinutes: 15,
      tags: ['florentino', 'winterización', 'filtración de profundidad', 'decantación', 'hoja de datos', 'taller en papel'],
      category: 'taller',
      href: '/classroom/iqya-2031-2027-10/talleres/Taller_04/Taller_04_Filtro_y_Florentino.html',
      bannerImg: '/classroom/iqya-2031-2027-10/lecturas-banners/taller04.jpg',
    },
    {
      // La clase de condensación y decantación no tenía lectura propia en 2026-20.
      slug: 'guia-semana-09-condensacion',
      week: 9,
      order: 9,
      title: 'Guía de lectura · Semana 9: condensación y decantación',
      summary:
        'Qué leer de los capítulos 23 y 17 del libro: los gases incondensables y el venteo, por dónde va el vapor en un condensador, el condensador del arrastre con su curva de condensación, sus zonas, su agua de enfriamiento y su condensado que baja por gravedad, y el florentino de la planta, con la regla del área, la pierna del agua, el venteo, las gotas que no se juntan y el hidrolato. Con las preguntas de la semana. De ahí sale el Quiz 7, y es la base del condensador y el florentino de la Bitácora 3.',
      date: '2026-11-23',
      readingMinutes: 55,
      tags: ['guía de lectura', 'libro', 'condensación', 'incondensables', 'venteo', 'florentino', 'hidrolato'],
      category: 'lectura',
      href: GUIA + 'Guia_Semana_09.html',
      bannerImg: '/classroom/iqya-2031-2026-20/lecturas-banners/l08.jpg',
    },
    {
      // La clase de refrigeración no tenía lectura en 2026-20. El banner es el condensador
      // evaporativo del capítulo 26 del libro, una figura propia, sin sus rótulos.
      slug: 'guia-semana-10-refrigeracion',
      week: 10,
      order: 10,
      title: 'Guía de lectura · Semana 10: refrigeración',
      summary:
        'Qué leer del capítulo 26 del libro: el ciclo de compresión de vapor con su efecto refrigerante, su potencia y su COP, el enfriador de la winterización como primer ejemplo, la seguridad y el efecto en el ambiente de cada refrigerante, el condensador en Bogotá y los refrigerantes secundarios. Con las preguntas de la semana. De ahí sale el Quiz 8, y es la base de la refrigeración de la winterización en la Bitácora 3.',
      date: '2026-11-28',
      readingMinutes: 55,
      tags: ['guía de lectura', 'libro', 'refrigeración', 'ciclo de compresión de vapor', 'COP', 'refrigerantes', 'winterización'],
      category: 'lectura',
      href: GUIA + 'Guia_Semana_10_Refrigeracion.html',
      bannerImg: '/classroom/iqya-2031-2027-10/lecturas-banners/refrigeracion.jpg',
    },
    {
      // La clase de servicios de planta tampoco tenía lectura en 2026-20. El banner es la caldera del
      // capítulo 28 del libro, una figura propia, sin sus rótulos.
      slug: 'guia-semana-11',
      week: 11,
      order: 12,
      title: 'Guía de lectura · Semana 11: servicios de planta e integración energética',
      summary:
        'Qué leer de los capítulos 28 y 27 del libro: la temperatura de cada servicio, la caldera con su calor, su gas y su costo, la línea de vapor y su condensado, las trampas y el estancamiento, la torre de enfriamiento con su purga y sus ciclos, y después las corrientes calientes y frías, las curvas compuestas, el pliegue y el agua de la caldera calentada con el vapor del arrastre. Con las preguntas de la semana. De ahí sale el Quiz 10, y es la base de los servicios y de la recuperación de calor en la Bitácora 3.',
      date: '2026-12-29',
      readingMinutes: 60,
      tags: ['guía de lectura', 'libro', 'servicios de planta', 'vapor', 'trampas', 'torre de enfriamiento', 'integración energética', 'curvas compuestas'],
      category: 'lectura',
      href: GUIA + 'Guia_Semana_11.html',
      bannerImg: '/classroom/iqya-2031-2027-10/lecturas-banners/servicios-de-planta.jpg',
    },
    {
      // La clase de vacío y azeótropos no tenía lectura en 2026-20. El banner es la columna de
      // rectificación al vacío del capítulo 35 del libro, una figura propia, sin sus rótulos.
      slug: 'guia-semana-14',
      week: 14,
      order: 14,
      title: 'Guía de lectura · Semana 14: vacío y azeótropos',
      summary:
        'Qué leer del capítulo 35 del libro: por qué una columna va al vacío, la presión del calderín y la de la cima, la caída de presión que cabe entre las dos y las etapas que se logran con ella, el diámetro y la altura del empaque, y el lote del aceite con su reflujo y su linalol. Después, los azeótropos: cómo se mueven con la presión y las tres maneras de pasarlos. Con las preguntas de la semana. De ahí sale el Quiz 12, y es la base de la rectificación en la Bitácora 4.',
      date: '2026-12-30',
      readingMinutes: 55,
      tags: ['guía de lectura', 'libro', 'destilación al vacío', 'caída de presión', 'aceite esencial', 'linalol', 'azeótropos', 'destilación extractiva'],
      category: 'lectura',
      href: GUIA + 'Guia_Semana_14.html',
      bannerImg: '/classroom/iqya-2031-2027-10/lecturas-banners/columna-al-vacio.jpg',
    },
    {
      // La clase de platos y empaques no tenía lectura en 2026-20. El banner es el tramo con dos platos
      // perforados del capítulo 36 del libro, una figura propia, sin sus rótulos.
      slug: 'guia-semana-15',
      week: 15,
      order: 15,
      title: 'Guía de lectura · Semana 15: platos y empaques',
      summary:
        'Qué leer de los capítulos 36 y 37 del libro: el plato perforado por dentro y sus límites, la inundación con la carta de Fair y el diámetro, y después el empaque, con su caída de presión, su punto de carga, los dos techos del diámetro y la altura equivalente a una etapa. Con las preguntas de la semana. De ahí sale el Quiz 13, y es la base del Taller 5 y del interno de la columna en la Bitácora 4.',
      date: '2026-12-30',
      readingMinutes: 85,
      tags: ['guía de lectura', 'libro', 'platos perforados', 'inundación', 'lloriqueo', 'empaque estructurado', 'HETP', 'diámetro de una columna'],
      category: 'lectura',
      href: GUIA + 'Guia_Semana_15.html',
      bannerImg: '/classroom/iqya-2031-2027-10/lecturas-banners/platos-perforados.jpg',
    },
    {
      // Nuevo en 2027-10: ocupa el lugar de los talleres de destilación de 2026-20.
      // El banner es la columna empacada del capítulo 37 del libro, una figura propia, sin sus rótulos.
      slug: 'taller-05-platos-o-empaque',
      week: 15,
      order: 105,
      title: 'Taller 5 · Platos o empaque para una columna al vacío',
      summary: 'Se hace en papel, en la sesión del jueves 13 de mayo, en parejas que asigna el profesor. Cada pareja recibe una columna que destila aceites esenciales al vacío, calcula cuánta presión puede gastar sin que el residuo se degrade, la dimensiona con platos perforados y con empaque estructurado, escoge uno de los dos y llena su hoja de datos. Al final, cada integrante responde un boleto de salida. La página trae la hoja de consulta, la hoja de datos en blanco y un caso de práctica.',
      date: '2026-12-30',
      readingMinutes: 15,
      tags: ['columna al vacío', 'platos perforados', 'empaque', 'caída de presión', 'HETP', 'hoja de datos', 'taller en papel'],
      category: 'taller',
      href: '/classroom/iqya-2031-2027-10/talleres/Taller_05/Taller_05_Platos_o_Empaque.html',
      bannerImg: '/classroom/iqya-2031-2027-10/lecturas-banners/taller05.jpg',
    },
  ],
};
