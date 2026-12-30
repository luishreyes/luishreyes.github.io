import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import type { Course } from '../../components/data/classroom';
import { CourseAccessGate } from '../../components/classroom/CourseAccessGate';
import { useCourseRelease } from '../../components/classroom/courseRelease';
import { TodayButton } from '../../components/classroom/TodayButton';
import { Pou27Barra, Pou27Mosaico } from '../../components/classroom/Pou27Cabecera';

// Landing de POU 2027-10, con la identidad institucional y la dirección
// «colour chapters» de la skill de diseño: cada bloque es un capítulo de color.
// Ficha, alcance, reto, accesos, objetivos, metodología, evaluación, lo que se
// hace en el salón (quices, talleres, laboratorios y exámenes), las fechas del
// semestre, equipo, IA y reglas. Las fechas salen del `cronograma` del curso,
// que escribe scripts/pou-2027-10-cronograma.mjs.

const A = '/classroom/iqya-2031-2027-10/assets'; // la lámina del reto

// Documento interno del curso: se abre en el visor de la misma página.
const isInternalDoc = (slug: string, href?: string): boolean =>
  !!href && href.startsWith(`/classroom/${slug}/`);
const toViewer = (slug: string, href: string): string =>
  `/classroom/${slug}/ver/${href.slice(`/classroom/${slug}/`.length)}`;

const SALE: [number, number, number, number] = [0.22, 0.8, 0.3, 1];

// Entrada por partes: cada hijo sube un poco, una sola vez, al entrar en vista.
const Sube: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({
  children,
  delay = 0,
  className,
}) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 22 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '0px 0px -10% 0px' }}
    transition={{ duration: 0.62, ease: SALE, delay }}
  >
    {children}
  </motion.div>
);

// La cosa viva: dos líquidos inmiscibles hierven cuando la suma de sus
// presiones de vapor puras iguala la presión del sistema. Son las curvas del
// libro (capítulo 1) y de la animación del reto (assets/actividades-curso.js):
// el agua por IAPWS-IF97 (región 4, en kPa) y el d-limoneno por la ecuación de
// Antoine ajustada a los datos del Perry (mmHg y °C, pasada a kPa).
const IF97 = [0, 0.11670521452767e4, -0.72421316703206e6, -0.17073846940092e2, 0.12020824702470e5, -0.32325550322333e7,
  0.14915108613530e2, -0.48232657361591e4, 0.40511340542057e6, -0.23855557567849, 0.65017534844798e3];
const pAgua = (t: number) => {
  const tk = t + 273.15;
  const th = tk + IF97[9] / (tk - IF97[10]);
  const A = th * th + IF97[1] * th + IF97[2];
  const B = IF97[3] * th * th + IF97[4] * th + IF97[5];
  const C = IF97[6] * th * th + IF97[7] * th + IF97[8];
  return Math.pow((2 * C) / (-B + Math.sqrt(B * B - 4 * A * C)), 4) * 1000;
};
const pLim = (t: number) => Math.pow(10, 7.49358 - 1936.23 / (t + 244.4)) * 0.1333224;
const tEbullicion = (p: number) => {
  let a = 30;
  let b = 110;
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    if (pAgua(m) + pLim(m) > p) b = m;
    else a = m;
  }
  return (a + b) / 2;
};
const coma = (x: number, d: number) => x.toFixed(d).replace('.', ',');

// Las fechas del semestre que no son clases: el receso no está en el cronograma.
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const RECESO = { orden: '2027-03-22', cuando: 'Del 22 al 27 de marzo', que: 'Receso de Semana Santa', tipo: 'receso' as const };
const may = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const largo = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
};
// «martes 23 y jueves 25 de febrero» si caen en el mismo mes.
const dosFechas = (a: string, b: string) => {
  const da = new Date(`${a}T12:00:00`);
  const db = new Date(`${b}T12:00:00`);
  return da.getMonth() === db.getMonth()
    ? `${DIAS[da.getDay()]} ${da.getDate()} y ${DIAS[db.getDay()]} ${db.getDate()} de ${MESES[db.getMonth()]}`
    : `${largo(a)} y ${largo(b)}`;
};
type Fecha = { orden: string; cuando: string; que: string; det?: string; tipo: 'examen' | 'lab' | 'entrega' | 'receso' | 'cierre' };
const PLANTA = 0.013; // kg de aceite por kg de vapor en una planta real

const Equilibrio: React.FC = () => {
  const [p, setP] = useState(73.7);
  const t = tEbullicion(p);
  const rel = (pLim(t) * 136.24) / (pAgua(t) * 18.02);
  return (
    <div className="equilibrio">
      <h3>Calculadora del equilibrio</h3>
      <p className="texto" style={{ marginTop: '10px' }}>
        Mueva la presión del extractor. Vea a qué temperatura hierve la mezcla de agua y limoneno, y cuánto
        aceite arrastraría cada kilo de vapor si mandara el equilibrio.
      </p>
      <label className="eq-control" htmlFor="presion27">
        Presión del extractor <output htmlFor="presion27">{coma(p, 1)} kPa</output>
      </label>
      <input
        id="presion27"
        type="range"
        min={40}
        max={110}
        step={0.1}
        value={p}
        onChange={(e) => setP(parseFloat(e.target.value))}
      />
      <div className="cifras" aria-live="polite">
        <div>
          <b>{coma(t, 1)} °C</b>
          <span>Temperatura a la que hierve la mezcla</span>
        </div>
        <div>
          <b>{coma(rel, 2)} kg</b>
          <span>De aceite por kilo de vapor, en equilibrio</span>
        </div>
        <div>
          <b>{Math.round(rel / PLANTA)} veces</b>
          <span>Lo que saca una planta real, unos 13 gramos por kilo de vapor</span>
        </div>
      </div>
      <p className="eq-nota">
        A 73,7 kPa, la presión de Bogotá, la mezcla hierve a 88,9 °C, y a nivel del mar, a 97,4 °C. La presión de
        vapor del agua sale de IAPWS-IF97 y la del limoneno, de una ecuación de Antoine ajustada a los datos del
        Perry: los valores son orientativos y no reemplazan el modelo termodinámico de ASPEN.
      </p>
    </div>
  );
};

export const Pou2027LandingPage: React.FC<{ course: Course }> = ({ course }) => {
  // Los conteos cuentan lo que la sesión puede abrir hoy, como en el semestre
  // anterior: anunciar 14 lecturas cuando hay 3 disponibles confunde.
  const { isItemOpen } = useCourseRelease(course);
  const disponible = course.readings.filter((r) => isItemOpen('reading', r.slug, r.week));
  const cronograma = course.readings.find((r) => r.slug === 'cronograma-interactivo');
  const programa = course.readings.find((r) => r.slug === 'programa-del-curso');
  const lecturas = disponible.filter((r) => r.category === 'lectura').length;
  const guias = disponible.filter((r) => r.category !== 'lectura' && r.slug !== 'cronograma-interactivo').length;
  const pres = (course.presentations ?? []).filter((p) => isItemOpen('pres', p.id, p.week)).length;
  const sims = (course.simulations ?? []).filter((s) => isItemOpen('sim', s.id, s.week)).length;

  // El alcance del proyecto se escribe «Etapa · Operación».
  const tren = useMemo(
    () =>
      (course.project?.scope ?? []).map((s) => {
        const [etapa, op] = s.split(' · ');
        return { etapa, op };
      }),
    [course.project],
  );

  // Cuántos quices, talleres, laboratorios y exámenes trae el semestre, y cuánto pesan.
  const crono = course.cronograma ?? [];
  const cuenta = {
    quices: crono.filter((e) => e.quiz).length,
    talleres: crono.filter((e) => e.taller).length,
    labs: new Set(crono.filter((e) => e.laboratorio).map((e) => e.laboratorio)).size,
    examenes: crono.filter((e) => e.examen).length,
  };
  const peso = (componente: string) => course.evaluation.find((e) => e.component === componente)?.percentage;

  // Lo que tiene fecha y no es una clase: laboratorios, exámenes, bitácoras, receso y cierre.
  const fechas = useMemo(() => {
    const out: Fecha[] = [RECESO];
    const labs = new Map<string, string[]>();
    crono.forEach((e) => {
      if (e.laboratorio) labs.set(e.laboratorio, [...(labs.get(e.laboratorio) ?? []), e.date]);
      if (e.examen) {
        const [que, det] = e.topic.split(': ');
        out.push({ orden: e.date, cuando: may(largo(e.date)), que, det, tipo: 'examen' });
      }
      const bit = e.proyecto?.match(/(Bitácora \d): (\S+ \d+ de \S+)/);
      if (bit) out.push({ orden: `${e.date}~`, cuando: may(bit[2]), que: `Entrega de la ${bit[1]}`, tipo: 'entrega' });
      if (e.week >= 17) out.push({ orden: e.date, cuando: 'Semana de finales', que: 'Documento final y sesión de pósters', tipo: 'cierre' });
    });
    labs.forEach((dias) => {
      const e = crono.find((x) => x.date === dias[0])!;
      const [que, det] = e.topic.split(': ');
      out.push({ orden: dias[0], cuando: may(dias.length > 1 ? dosFechas(dias[0], dias[dias.length - 1]) : largo(dias[0])), que, det, tipo: 'lab' });
    });
    return out.sort((a, b) => a.orden.localeCompare(b.orden));
  }, [crono]);

  const docLink = (href: string, children: React.ReactNode, className?: string) =>
    isInternalDoc(course.slug, href) ? (
      <Link className={className} to={toViewer(course.slug, href)}>
        {children}
      </Link>
    ) : (
      <a className={className} href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );

  return (
    <CourseAccessGate course={course}>
      <MotionConfig reducedMotion="user">
        <div className="pou27" style={{ minHeight: '100vh', paddingTop: '64px' }}>
          {/* ── Barra y mosaico ─────────────────────────────────────── */}
          <header>
            <Pou27Barra course={course} enInicio />
            <Pou27Mosaico course={course} />

            <div className="titular c">
              <h1>
                <span className="linea">
                  <motion.span initial={{ y: '104%' }} animate={{ y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
                    Una planta de
                  </motion.span>
                </span>{' '}
                <span className="linea">
                  <motion.span initial={{ y: '104%' }} animate={{ y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.11 }}>
                    aceite esencial
                  </motion.span>
                </span>
              </h1>
              <Sube delay={0.35} className="standfirst">
                <p>
                  {course.title} · {course.code} · {course.term}. Dieciséis semanas para diseñar, dimensionar y
                  simular una planta que tiene que funcionar en el papel.
                </p>
              </Sube>
              <Sube delay={0.45} className="acciones">
                <Link className="boton" to={`/classroom/${course.slug}/readings`}>
                  Material del curso
                </Link>
                <span className="hoy">
                  <TodayButton course={course} />
                </span>
              </Sube>
            </div>
          </header>

          <main>
            {/* ── La planta manda el temario ──────────────────────────── */}
            <section className="campo amarillo" aria-label="Ficha del curso">
              <div className="c">
                <Sube><h2>La planta manda el temario</h2></Sube>
                <Sube delay={0.07}>
                  <p className="texto">
                    Aquí las operaciones unitarias no llegan en el orden del libro. Cada una entra la semana en que su
                    equipo la necesita para cerrar un balance de su propia planta, y tres de ellas se miden en el
                    laboratorio.
                  </p>
                </Sube>
                <Sube delay={0.14} className="cifras">
                  <div><b>16</b><span>Semanas de clase, del 26 de enero al 20 de mayo de 2027</span></div>
                  <div><b>{course.credits}</b><span>Créditos, unas 9 horas de trabajo por semana</span></div>
                  <div><b>4 a 5</b><span>Personas por equipo, fijo todo el semestre</span></div>
                  {cuenta.labs > 0 && <div><b>{cuenta.labs}</b><span>Laboratorios que miden datos para su planta</span></div>}
                  {tren.length > 0 && <div><b>{tren.length}</b><span>Etapas de diseño en la planta</span></div>}
                </Sube>
              </div>
            </section>

            {/* ── El tren de proceso ──────────────────────────────────── */}
            {tren.length > 0 && (
              <section className="campo navy" aria-label="Alcance del proyecto">
                <div className="c">
                  <Sube><h2>La planta, de arriba abajo</h2></Sube>
                  <Sube delay={0.07}>
                    <p className="texto">
                      Cada etapa es una operación del curso, y cada una entra la semana en que el equipo la necesita.
                      La última es la columna que hace el producto.
                    </p>
                  </Sube>
                  <ol className="tren">
                    {tren.map((e, i) => (
                      <motion.li
                        key={e.etapa}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                        transition={{ duration: 0.55, ease: SALE, delay: i * 0.05 }}
                      >
                        <span className="q">{e.etapa}</span>
                        {e.op && <span className="op">{e.op}</span>}
                      </motion.li>
                    ))}
                  </ol>
                </div>
              </section>
            )}

            {/* ── El reto ─────────────────────────────────────────────── */}
            {course.project && (
              <section className="campo nieve" aria-label="Proyecto del semestre">
                <div className="c dupla">
                  <div>
                    <Sube><h2>Un residuo de juguera</h2></Sube>
                    <Sube delay={0.07}><p className="texto">{course.project.overview}</p></Sube>
                    <Sube delay={0.14}>
                      <ul className="materias">
                        {course.project.rawMaterials.map((m) => (
                          <li key={m.name}>
                            <b>{m.name}</b>
                            <span>{m.outcome}</span>
                          </li>
                        ))}
                      </ul>
                    </Sube>
                    {course.challenges?.href && (
                      <Sube delay={0.2}>{docLink(course.challenges.href, 'Abrir la guía del reto', 'boton')}</Sube>
                    )}
                  </div>
                  <Sube delay={0.1}>
                    <figure className="lamina">
                      <img
                        src={`${A}/lamina-blanco.jpg`}
                        alt="Lámina de Citrus madurensis con rama, hojas y frutos, de la Flora de Filipinas de Francisco Manuel Blanco."
                        width={1182}
                        height={1319}
                        loading="lazy"
                      />
                      <figcaption>Citrus madurensis, en la Flora de Filipinas de Francisco Manuel Blanco.</figcaption>
                    </figure>
                  </Sube>
                </div>
                <div className="c">
                  <Sube><Equilibrio /></Sube>
                </div>
              </section>
            )}

            {/* ── Dónde está todo ─────────────────────────────────────── */}
            <section className="campo papel" aria-label="Accesos del curso">
              <div className="c">
                <Sube><h2>Dónde está todo</h2></Sube>
                <Sube delay={0.07}>
                  <ul className="accesos">
                    {programa?.href && (
                      <li>
                        {docLink(
                          programa.href,
                          <>
                            <span className="q">Programa del curso</span>
                            <span className="d">La evaluación, las fechas y las reglas, clase por clase y en PDF</span>
                            <span className="ir" aria-hidden="true">→</span>
                          </>,
                        )}
                      </li>
                    )}
                    <li>
                      <Link to={`/classroom/${course.slug}/readings`}>
                        <span className="q">Material del curso</span>
                        <span className="d">
                          {[
                            lecturas > 0 && `${lecturas} lecturas`,
                            pres > 0 && `${pres} presentaciones`,
                            guias > 0 && `${guias} guías`,
                            sims > 0 && `${sims} simulaciones`,
                          ]
                            .filter(Boolean)
                            .join(' · ') || 'El material se abre semana a semana'}
                        </span>
                        <span className="ir" aria-hidden="true">→</span>
                      </Link>
                    </li>
                    {(course.simulations?.length ?? 0) > 0 && (
                      <li>
                        <Link to={`/classroom/${course.slug}/simulations`}>
                          <span className="q">Simuladores</span>
                          <span className="d">
                            {sims > 0
                              ? `${sims} ${sims === 1 ? 'disponible' : 'disponibles'}, en el orden del semestre`
                              : 'Cada simulador llega con el material de su semana'}
                          </span>
                          <span className="ir" aria-hidden="true">→</span>
                        </Link>
                      </li>
                    )}
                    {cronograma?.href && (
                      <li>
                        {docLink(
                          cronograma.href,
                          <>
                            <span className="q">Cronograma</span>
                            <span className="d">Qué sigue esta semana y el recorrido completo del semestre</span>
                            <span className="ir" aria-hidden="true">→</span>
                          </>,
                        )}
                      </li>
                    )}
                  </ul>
                </Sube>
              </div>
            </section>

            {/* ── Objetivos ───────────────────────────────────────────── */}
            <section className="campo nieve" aria-label="Objetivos del curso">
              <div className="c">
                <Sube><h2>Al terminar el curso</h2></Sube>
                <ul className="objetivos">
                  {course.objectives.map((o, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, y: 22 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                      transition={{ duration: 0.62, ease: SALE, delay: i * 0.06 }}
                    >
                      {o}
                    </motion.li>
                  ))}
                </ul>
              </div>
            </section>

            {/* ── Metodología ─────────────────────────────────────────── */}
            <section className="campo papel" aria-label="Metodología">
              <div className="c">
                <Sube><h2>Cómo aprendemos</h2></Sube>
                <Sube delay={0.07}><p className="texto">{course.methodology.summary}</p></Sube>
                <div className="fases">
                  {course.methodology.phases.map((f, i) => (
                    <Sube key={f.label} delay={i * 0.08} className="fase">
                      <h3>{f.title}</h3>
                      <span className="k">{f.label}</span>
                      <ul>
                        {f.items.map((it, j) => (
                          <li key={j}>{it}</li>
                        ))}
                      </ul>
                    </Sube>
                  ))}
                </div>
              </div>
            </section>

            {/* ── Evaluación ──────────────────────────────────────────── */}
            <section className="campo navy" aria-label="Evaluación">
              <div className="c">
                <Sube><h2>Cómo se construye la nota</h2></Sube>
                <Sube delay={0.05}>
                  <p className="texto">
                    Quices y exámenes suman 35 % de la nota y son de cada estudiante. Lo demás también tiene una parte
                    individual: el boleto de salida de los talleres, el prelaboratorio y la pregunta oral de los
                    laboratorios, y las respuestas en las sustentaciones y en el póster.
                  </p>
                </Sube>
                <Sube delay={0.07} className="cifras">
                  {course.evaluation.map((e) => (
                    <div key={e.component}>
                      <b>{e.percentage} %</b>
                      <span>{e.component}</span>
                    </div>
                  ))}
                </Sube>
              </div>
            </section>

            {/* ── Lo que pasa en el salón ──────────────────────────────── */}
            <section className="campo nieve" aria-label="Quices, talleres, laboratorios y exámenes">
              <div className="c">
                <Sube><h2>Lo que pasa en el salón</h2></Sube>
                <Sube delay={0.07}>
                  <p className="texto">
                    Lo que se califica en clase se hace y se entrega en la misma sesión. Bernoulli, la LMTD y
                    McCabe-Thiele se ven en Fenómenos de Transporte Macroscópicos, que va el mismo semestre: aquí se
                    usan, y los exámenes evalúan el diseño de los equipos.
                  </p>
                </Sube>
                <div className="formatos">
                  <Sube className="formato">
                    <span className="n">{cuenta.quices}</span>
                    <h3>Quices</h3>
                    <span className="k">Individual{peso('Quices') !== undefined && ` · ${peso('Quices')} %`}</span>
                    <p>
                      Diez minutos al empezar cada clase de tema, sobre la lectura, en{' '}
                      <a href="https://bloqueneon.uniandes.edu.co" target="_blank" rel="noopener noreferrer">Bloque Neón</a> con{' '}
                      <a href="https://web.respondus.com/he/lockdownbrowser/" target="_blank" rel="noopener noreferrer">LockDown Browser</a>.
                      Una pregunta por página y sin volver atrás. El jueves 28 de enero hay uno de práctica, sin nota.
                    </p>
                  </Sube>
                  <Sube className="formato" delay={0.06}>
                    <span className="n">{cuenta.talleres}</span>
                    <h3>Talleres</h3>
                    <span className="k">En pareja{peso('Talleres en clase') !== undefined && ` · ${peso('Talleres en clase')} %`}</span>
                    <p>
                      En papel, con los datos y los catálogos impresos, y se entregan al terminar la sesión. Cada pareja
                      recibe datos distintos, y antes de salir cada uno responde solo un boleto de salida que vale la
                      mitad de la nota.
                    </p>
                  </Sube>
                  <Sube className="formato" delay={0.12}>
                    <span className="n">{cuenta.labs}</span>
                    <h3>Laboratorios</h3>
                    <span className="k">En equipo{peso('Laboratorios') !== undefined && ` · ${peso('Laboratorios')} %`}</span>
                    <p>
                      El arrastre de vapor en Clevenger, el tamaño de gota de una emulsión en el Mastersizer y una
                      destilación por lotes en los Air Still Pro. Cada práctica mide un dato que su equipo usa en la
                      planta, con prelaboratorio, pregunta oral y memorando.
                    </p>
                  </Sube>
                  <Sube className="formato" delay={0.18}>
                    <span className="n">{cuenta.examenes}</span>
                    <h3>Exámenes</h3>
                    <span className="k">Individual y en pareja{peso('Exámenes') !== undefined && ` · ${peso('Exámenes')} %`}</span>
                    <p>
                      En papel, con calculadora y sin apuntes. Usted resuelve solo un punto, en 45 minutos, y entrega su
                      hoja; después, en parejas formadas al azar, un punto adicional en 30 minutos, que solo puede subirle
                      la nota. Todo se entrega al final de la clase.
                    </p>
                  </Sube>
                </div>
              </div>
            </section>

            {/* ── El semestre en fechas ───────────────────────────────── */}
            {fechas.length > 1 && (
              <section className="campo amarillo" aria-label="Fechas del semestre">
                <div className="c">
                  <Sube><h2>El semestre en fechas</h2></Sube>
                  <Sube delay={0.07}>
                    <p className="texto">
                      Clases los martes y los jueves, del 26 de enero al 20 de mayo de 2027. Las bitácoras se entregan el
                      domingo a las 11:59 p.m. y su coevaluación cierra el lunes siguiente.
                      {cronograma?.href && (
                        <>
                          {' '}Cada clase, con lo que se ve y lo que se entrega, está en el{' '}
                          {docLink(cronograma.href, 'cronograma')}.
                        </>
                      )}
                    </p>
                  </Sube>
                  <Sube delay={0.12}>
                    <ol className="fechas">
                      {fechas.map((f) => (
                        <li key={`${f.orden}-${f.que}`} className={`f-${f.tipo}`}>
                          <span className="cuando">{f.cuando}</span>
                          <span className="que">{f.que}</span>
                          {f.det && <span className="det">{may(f.det)}</span>}
                        </li>
                      ))}
                    </ol>
                  </Sube>
                </div>
              </section>
            )}

            {/* ── Equipo docente ─────────────────────────────────────── */}
            <section className="campo nieve" aria-label="Equipo docente">
              <div className="c">
                <Sube><h2>Con quién va a trabajar</h2></Sube>
                <div className="gente">
                  {course.team.map((m, i) => (
                    <Sube key={`${m.role}-${i}`} delay={i * 0.07}>
                      <h3>{m.name}</h3>
                      <span className="rol">{m.role}</span>
                      {m.email && <a href={`mailto:${m.email}`}>{m.email}</a>}
                      {m.officeHours && <span className="hora">{m.officeHours}</span>}
                    </Sube>
                  ))}
                </div>
                <Sube delay={0.1} className="horario">
                  {course.schedule.map((s, i) => (
                    <p key={i}>
                      <b>{s.label}.</b> {s.detail}
                    </p>
                  ))}
                  <p className="texto" style={{ marginTop: '14px' }}>
                    Escriba a los tres en el mismo mensaje, con el asunto <b>[{course.code}]</b> seguido del tema.
                    Respuesta en 48 horas hábiles.
                  </p>
                </Sube>
              </div>
            </section>

            {/* ── Inteligencia artificial ─────────────────────────────── */}
            <section className="campo papel" aria-label="Uso de inteligencia artificial">
              <div className="c">
                <Sube><h2>Inteligencia artificial</h2></Sube>
                <Sube delay={0.07}><p className="texto">{course.aias.intro}</p></Sube>
                <Sube delay={0.14}>
                  <table className="tabla">
                    <thead>
                      <tr>
                        <th scope="col">Nivel</th>
                        <th scope="col">Qué permite</th>
                        <th scope="col">Dónde aplica</th>
                      </tr>
                    </thead>
                    <tbody>
                      {course.aias.levels.map((lv) => (
                        <tr key={lv.level} className={lv.application.startsWith('No aplica') ? 'apagado' : undefined}>
                          <td className="nivel">Nivel {lv.level}</td>
                          <td>
                            {lv.title}
                            <span className="d">{lv.description}</span>
                          </td>
                          <td>{lv.application}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Sube>
              </div>
            </section>

            {/* ── Reglas ──────────────────────────────────────────────── */}
            <section className="campo nieve" aria-label="Políticas del curso">
              <div className="c">
                <Sube><h2>Reglas del curso</h2></Sube>
                <div className="reglas">
                  {[...course.policies, ...course.community].map((p, i) => (
                    <Sube key={p.category} delay={(i % 3) * 0.06}>
                      <h3>{p.category}</h3>
                      <ul>
                        {p.items.map((it, j) => (
                          <li key={j}>{it}</li>
                        ))}
                      </ul>
                    </Sube>
                  ))}
                </div>
              </div>
            </section>
          </main>

          {/* ── Cierre ────────────────────────────────────────────────── */}
          <footer className="cierre navy">
            <div className="c">
              <p className="sigla">POU</p>
              <p>
                {course.title} · {course.code} · Universidad de los Andes · Departamento de Ingeniería Química y de
                Alimentos · Periodo {course.term}.
              </p>
              <p>
                Imágenes:{' '}
                <a href="https://commons.wikimedia.org/wiki/File:Citrus_-_Citronier._(5_types_of_bitter_orange,_sweet_lemon,_and_sweet_lime)_(NYPL_b14485031-1110822).tiff">«Citrus, Citronier»</a>{' '}
                y{' '}
                <a href="https://commons.wikimedia.org/wiki/File:Citrus_aurantium_-_Citronier_oranger._(Bitter_orange)_(NYPL_b14485031-1110829).tiff">«Citrus aurantium»</a>
                , New York Public Library, <a href="https://creativecommons.org/publicdomain/mark/1.0/">dominio público</a>;{' '}
                <a href="https://commons.wikimedia.org/wiki/File:An_apothecary_drawing_liquid_from_a_primitive_distillation_m_Wellcome_V0010767.jpg">«Un boticario y un alambique primitivo»</a>{' '}
                y{' '}
                <a href="https://commons.wikimedia.org/wiki/File:Yuzu_orange_plant_(Citrus_species);_branch_with_two_fruit._Wellcome_V0043738.jpg">«Rama de cítrico con dos frutos»</a>
                , Wellcome Collection, <a href="https://creativecommons.org/licenses/by/4.0">CC BY 4.0</a>;{' '}
                <a href="https://commons.wikimedia.org/wiki/File:Citrus_madurensis_Blanco1.185.jpg">«Citrus madurensis»</a>, Francisco Manuel
                Blanco, <a href="https://creativecommons.org/publicdomain/mark/1.0/">dominio público</a>. Todas vía Wikimedia Commons.
              </p>
            </div>
          </footer>
        </div>
      </MotionConfig>
    </CourseAccessGate>
  );
};
