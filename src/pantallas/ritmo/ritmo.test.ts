// pantallas/ritmo/ritmo.test.ts
// Pruebas de los cálculos de Mi ritmo (paso 9.3). Se lanzan con: npm test
// Las horas se crean con new Date(año, mes, día, hora), que es TU hora: así las pruebas dan lo mismo
// en cualquier zona horaria. Ojo: en new Date los meses empiezan en 0 (10 = noviembre).
import { describe, expect, it } from 'vitest';
import type { Tarea } from '../useTareas';
import {
  consejosAtasco,
  estaCerrada,
  cierreDe,
  puedeCerrarse,
  FRANJAS,
  franjaDe,
  fraseHoraDeTachar,
  comoSeDice,
  excusasAtasco,
  LIENZO_ONDA,
  hechasEnSemana,
  leerHistorial,
  mapaEnergia,
  mejorRato,
  fraseImportante,
  fraseRecibo,
  huecoVale,
  importantePrimero,
  reciboTiempo,
  tienePlanDe,
  cabeHoy,
  cadenaRacha,
  fraseCabe,
  fraseRecord,
  fraseSemana,
  recordRacha,
  semanaDeTareas,
  duracionHabitual,
  duracionNueva,
  fraseRato,
  ratoParaReorganizar,
  ultimos7Dias,
  fraseTiempos,
  tiemposDeVerdad,
  nivelCasilla,
  ondaEnergia,
  pendientesParaElLunes,
  progresoPor,
  pulsoSemana,
  rachaAmable,
  tachadasDe,
  textosCabecera,
  trazosPulso,
  LIENZO_PULSO,
  type EventoRitmo,
} from './ritmo';

// Lunes 16 de noviembre de 2026
const HOY = '2026-11-16';
const en = (dia: number, hora = 10, minuto = 0, mes = 10) => new Date(2026, mes, dia, hora, minuto).getTime();
const tacha = (tarea_id: number | null, momento: number): EventoRitmo => ({
  tipo: 'completada',
  tarea_id,
  en: momento,
  fecha_anterior: null,
  fecha_nueva: null,
});
const destacha = (tarea_id: number, momento: number): EventoRitmo => ({ tipo: 'reabierta', tarea_id, en: momento, fecha_anterior: null, fecha_nueva: null });

let siguienteId = 1;
function tarea(cambios: Partial<Tarea> = {}): Tarea {
  return {
    id: siguienteId++,
    titulo: 'Tarea',
    descripcion: '',
    estado: 'pendiente',
    prioridad: 'media',
    fecha_limite: HOY,
    hora_limite: null,
    fecha_creacion: '2026-11-01 09:00:00',
    ...cambios,
  };
}

// Días tachados (de noviembre) → tachadas, una por día a las 10:00
const tachadasLosDias = (...dias: number[]) => tachadasDe(dias.map((d, i) => tacha(100 + i, en(d))));

describe('leerHistorial: no se fía de lo que llega', () => {
  it('se queda con lo que tiene la forma correcta y descarta lo demás', () => {
    const h = leerHistorial({
      desde: '2026-09-21',
      hasta: HOY,
      eventos: [
        { tipo: 'completada', tarea_id: 4, en: en(16, 9), fecha_anterior: null, fecha_nueva: null },
        { tipo: 'completada', tarea_id: 3, en: en(15, 9), fecha_anterior: 'ayer', fecha_nueva: '2026-11-16' },
        { tipo: 'hackeada', tarea_id: 5, en: en(16) },
        { tipo: 'completada', tarea_id: '5', en: en(16) },
        { tipo: 'completada', tarea_id: 6, en: 'mañana' },
        'basura',
      ],
      atascadas: [{ id: 7, titulo: 'Llamar al dentista', veces_aplazada: 3, fecha_limite: '2026-11-17', prioridad: 'alta' }, { id: 'x' }],
      cierres: [{ semana_inicio: '2026-11-09', completadas: 12, pasadas_al_lunes: 2, foco_categoria_id: '9' }],
    });
    expect(h).not.toBeNull();
    expect(h!.eventos.map((e) => e.tarea_id)).toEqual([3, 4]); // ordenados por hora
    expect(h!.eventos[0].fecha_anterior).toBeNull(); // "ayer" no es una fecha
    expect(h!.atascadas).toHaveLength(1);
    expect(h!.cierres[0].foco_categoria_id).toBeNull();
    expect(h!.recortado).toBe(false);
  });

  it('si la respuesta entera no vale, devuelve null', () => {
    expect(leerHistorial(null)).toBeNull();
    expect(leerHistorial([])).toBeNull();
    expect(leerHistorial({ desde: '2026-02-30', hasta: HOY })).toBeNull();
    expect(leerHistorial({ desde: '2026-11-01', hasta: HOY })?.eventos).toEqual([]);
  });
});

describe('tachadasDe: el día de verdad en que la tachaste', () => {
  it('tachada, destachada y vuelta a tachar cuenta una vez: la última', () => {
    const t = tachadasDe([tacha(1, en(14, 9)), destacha(1, en(14, 10)), tacha(1, en(15, 18, 30))]);
    expect(t).toHaveLength(1);
    expect(t[0]).toMatchObject({ tarea_id: 1, dia: '2026-11-15', minuto: 18 * 60 + 30, dow: 6 }); // domingo
  });

  it('tachada y destachada no cuenta; las de tareas borradas sí', () => {
    const t = tachadasDe([tacha(1, en(14)), destacha(1, en(14, 11)), tacha(null, en(13)), tacha(null, en(13, 12))]);
    expect(t.map((x) => x.dia)).toEqual(['2026-11-13', '2026-11-13']);
  });

  it('el orden de llegada no importa y "movida" no cuenta', () => {
    const t = tachadasDe([
      tacha(2, en(16, 8)),
      destacha(2, en(16, 7)),
      { tipo: 'movida', tarea_id: 2, en: en(16, 9), fecha_anterior: '2026-11-16', fecha_nueva: '2026-11-17' },
    ]);
    expect(t).toHaveLength(1);
  });
});

describe('rachaAmable', () => {
  it('sin tachar nunca: 0', () => {
    const r = rachaAmable([], HOY);
    expect(r.dias).toBe(0);
    expect(r.semana.map((d) => d.estado)).toEqual(['hoy', 'futuro', 'futuro', 'futuro', 'futuro', 'futuro', 'futuro']);
  });

  it('días seguidos hasta hoy', () => {
    const r = rachaAmable(tachadasLosDias(13, 14, 15, 16), HOY);
    expect(r.dias).toBe(4);
    expect(r.hoyHecho).toBe(true);
    expect(r.descansos).toEqual([]);
  });

  it('hoy aún sin tachar no la rompe: cuenta hasta ayer', () => {
    const r = rachaAmable(tachadasLosDias(14, 15), HOY);
    expect(r.dias).toBe(2);
    expect(r.hoyHecho).toBe(false);
  });

  it('un día sin tachar en la semana es tu descanso: no la rompe ni suma', () => {
    // Semana del 9 al 15: todo menos el miércoles 11
    const r = rachaAmable(tachadasLosDias(9, 10, 12, 13, 14, 15, 16), HOY);
    expect(r.dias).toBe(7);
    expect(r.descansos).toEqual(['2026-11-11']);
  });

  it('los últimos 7 días para el menú: el descanso sale como descanso (la lunita), no como «nada»', () => {
    const tachadas = tachadasLosDias(9, 10, 12, 13, 14, 15, 16);
    const r = rachaAmable(tachadas, HOY);
    // Del 10 al 16: el 11 fue el descanso
    expect(ultimos7Dias(new Set(tachadas.map((t) => t.dia)), r, HOY)).toEqual(['hecho', 'descanso', 'hecho', 'hecho', 'hecho', 'hecho', 'hecho']);
    // Sin racha, un día sin tachar es «nada»
    const pocas = tachadasLosDias(16);
    expect(ultimos7Dias(new Set(pocas.map((t) => t.dia)), rachaAmable(pocas, HOY), HOY)).toEqual(['nada', 'nada', 'nada', 'nada', 'nada', 'nada', 'hecho']);
  });

  it('dos días sin tachar en la misma semana sí la rompen', () => {
    // Faltan el 11 y el 12: la racha empieza el 13
    const r = rachaAmable(tachadasLosDias(9, 10, 13, 14, 15, 16), HOY);
    expect(r.dias).toBe(4);
    expect(r.descansos).toEqual([]);
  });

  it('un descanso por semana: en semanas distintas, cada una tiene el suyo', () => {
    // Falta el miércoles 4 (semana del 2) y el miércoles 11 (semana del 9)
    const r = rachaAmable(tachadasLosDias(2, 3, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15), HOY);
    expect(r.dias).toBe(12);
    expect(r.descansos).toEqual(['2026-11-04', '2026-11-11']);
  });

  it('ayer sin tachar y hoy tampoco: ayer es el descanso de su semana', () => {
    const r = rachaAmable(tachadasLosDias(12, 13, 14), HOY);
    expect(r.dias).toBe(3);
    expect(r.descansos).toEqual(['2026-11-15']);
  });

  it('un descanso antes del primer día de la racha no cuenta', () => {
    // Solo el 15: el 14 no ha "salvado" nada
    const r = rachaAmable(tachadasLosDias(15), HOY);
    expect(r.dias).toBe(1);
    expect(r.descansos).toEqual([]);
  });

  it('la semana de lunes a domingo con su estado', () => {
    // Hoy miércoles 18: el lunes tachado, el martes no (descanso), hoy aún no
    const r = rachaAmable(tachadasLosDias(13, 14, 15, 16), '2026-11-18');
    expect(r.dias).toBe(4);
    expect(r.semana.map((d) => d.estado)).toEqual(['hecho', 'descanso', 'hoy', 'futuro', 'futuro', 'futuro', 'futuro']);
  });
});

describe('Lo importante, a tu mejor hora (paso 9.8)', () => {
  // Lunes: 2 tachadas de 9 a 12 y 1 de 15 a 18 (y 2 el jueves, para llegar al mínimo)
  const m = mapaEnergia(tachadasDe([tacha(1, en(9, 10)), tacha(2, en(9, 11)), tacha(3, en(9, 17)), tacha(4, en(12, 16)), tacha(5, en(12, 19))]));
  const lunes = '2026-11-16';
  const h = (hh: number, mm = 0) => hh * 60 + mm;

  it('si tu mejor rato de hoy aún no ha pasado, es ese', () => {
    expect(ratoParaReorganizar(m, lunes, h(9))).toEqual({ desde: h(9), hasta: h(12), pico: true });
  });

  it('si le queda menos de 1 hora, el mejor de lo que queda de hoy', () => {
    expect(ratoParaReorganizar(m, lunes, h(11, 15))).toEqual({ desde: h(15), hasta: h(18), pico: false });
  });

  it('si ya no queda ninguno en el que tachas, o hay pocos datos, nada', () => {
    expect(ratoParaReorganizar(m, lunes, h(18))).toBeNull();
    expect(ratoParaReorganizar(m, '2026-11-17', h(9))).toBeNull(); // los martes aún no tachas
    expect(ratoParaReorganizar(mapaEnergia(tachadasLosDias(14, 15)), lunes, h(9))).toBeNull();
  });

  it('la frase del aviso', () => {
    expect(fraseRato({ desde: h(9), hasta: h(12), pico: true })).toBe(' Lo importante, de 9 a 12 h: tu mejor rato.');
    expect(fraseRato({ desde: h(15), hasta: h(18), pico: false })).toBe(' Lo importante, de 15 a 18 h: tu mejor rato de lo que queda de hoy.');
    expect(fraseRato(undefined)).toBe('');
  });
});

describe('mapaEnergia (tu hora de tachar)', () => {
  it('con pocas tachadas no se inventa tu mejor rato', () => {
    const m = mapaEnergia(tachadasLosDias(14, 15));
    expect(m.total).toBe(2);
    expect(m.mejor).toBeNull();
    expect(m.diaFuerte).toBeNull();
  });

  it('cuenta por día y por tramo de 3 horas, de 0 a 24 h', () => {
    const t = tachadasDe([
      tacha(1, en(9, 10)), // lunes 9–12
      tacha(2, en(9, 11, 30)), // lunes 9–12
      tacha(3, en(9, 17)), // lunes 15–18
      tacha(4, en(11, 10, 15)), // miércoles 9–12
      tacha(5, en(14, 1)), // sábado de madrugada (0–3)
      tacha(6, en(14, 23, 30)), // sábado 21–24
    ]);
    const m = mapaEnergia(t);
    expect(m.total).toBe(6);
    expect(m.celdas[0]).toEqual([0, 0, 0, 2, 0, 1, 0, 0]);
    expect(m.celdas[5]).toEqual([1, 0, 0, 0, 0, 0, 0, 1]);
    expect(m.totales).toEqual([3, 0, 1, 0, 0, 2, 0]);
    expect(m.diaFuerte).toBe(0);
    expect(m.mejor).toEqual({ dow: 0, franja: 3, n: 2 });
    expect(m.otroDia).toBe(2); // el miércoles también a esa hora
  });

  it('el mejor rato de cada día y la frase grande', () => {
    const t = tachadasDe([tacha(1, en(9, 10)), tacha(2, en(9, 11)), tacha(3, en(9, 17)), tacha(4, en(12, 16)), tacha(5, en(12, 19))]);
    const m = mapaEnergia(t);
    expect(mejorRato(m, 0)).toEqual({ franja: 3, n: 2, desde: 9, hasta: 12 });
    expect(mejorRato(m, 1)).toBeNull();
    expect(fraseHoraDeTachar(m, 0)).toEqual({ antes: 'Rindes más ', destacado: 'los lunes por la mañana', despues: ', de 9 a 12 h.' });
    expect(fraseHoraDeTachar(m, 3)).toEqual({ antes: 'Los jueves rindes más ', destacado: 'por la tarde', despues: ', de 15 a 18 h.' });
    expect(fraseHoraDeTachar(m, 1)).toEqual({ antes: 'Los martes ', destacado: 'aún no has tachado nada', despues: '.' });
  });

  it('la onda: empieza y acaba abajo, y la cima es tu mejor rato', () => {
    const o = ondaEnergia([0, 0, 1, 6, 2, 3, 1, 0]);
    expect(o.linea.startsWith(`M0 ${LIENZO_ONDA.alto}`)).toBe(true);
    expect(o.linea.endsWith(`${LIENZO_ONDA.ancho} ${LIENZO_ONDA.alto}`)).toBe(true);
    expect(o.area.endsWith('Z')).toBe(true);
    expect(o.cima).toEqual({ x: 306.3, y: 14, n: 6 });
    expect(ondaEnergia([0, 0, 0, 0, 0, 0, 0, 0]).cima).toBeNull();
  });

  it('franjas y niveles', () => {
    expect([franjaDe(0), franjaDe(2 * 60 + 59), franjaDe(9 * 60), franjaDe(12 * 60), franjaDe(23 * 60 + 59)]).toEqual([0, 0, 3, 4, 7]);
    expect(FRANJAS.map((f) => f.nombre)).toEqual(['0–3', '3–6', '6–9', '9–12', '12–15', '15–18', '18–21', '21–24']);
    expect([nivelCasilla(0, 6), nivelCasilla(1, 6), nivelCasilla(3, 6), nivelCasilla(6, 6), nivelCasilla(2, 0)]).toEqual([0, 1, 2, 4, 0]);
  });
});

describe('consejosAtasco', () => {
  it('pasos si ya la tienes partida, partir si la has movido mucho, si no un hueco hoy', () => {
    const conPasos = tarea({ subtareas: [{ id: 1, uuid: 'a', titulo: 'Sacar la ropa', hecha: false, orden: 0 }] });
    const grande = tarea();
    const normal = tarea();
    const hecha = tarea({ estado: 'completada' });
    const base = { titulo: 'x', fecha_limite: null, prioridad: 'media' };
    const r = consejosAtasco(
      [
        { ...base, id: conPasos.id, veces_aplazada: 5 },
        { ...base, id: grande.id, veces_aplazada: 4 },
        { ...base, id: normal.id, veces_aplazada: 2 },
        { ...base, id: hecha.id, veces_aplazada: 3 },
      ],
      [conPasos, grande, normal, hecha],
    );
    expect(r.map((a) => a.consejo)).toEqual(['pasos', 'partir', 'hueco']);
    expect(r[0].pasos).toBe(1);
    expect(r[0].primerPaso).toBe('Sacar la ropa');
  });
});

describe('excusasAtasco (los «mañana» tachados)', () => {
  const mueve = (tarea_id: number, de: string, a: string, momento: number): EventoRitmo => ({
    tipo: 'movida',
    tarea_id,
    en: momento,
    fecha_anterior: de,
    fecha_nueva: a,
  });
  const trastero = { id: 7, titulo: 'Ordenar el trastero', veces_aplazada: 4, fecha_limite: HOY, prioridad: 'media' };

  it('lo que «dijiste» cada vez que la pasaste a otro día, en orden, y cuándo toca ahora', () => {
    const e = excusasAtasco(
      trastero,
      [
        mueve(7, '2026-11-11', '2026-11-13', en(11, 20)), // el miércoles 11 la pasaste al viernes 13
        mueve(7, '2026-11-09', '2026-11-10', en(9, 20)), // el lunes 9, a mañana
        mueve(7, '2026-11-13', '2026-11-16', en(13, 20)),
        mueve(7, '2026-11-16', '2026-11-30', en(15, 20)),
        mueve(8, '2026-11-10', '2026-11-12', en(10, 20)), // de otra tarea
        mueve(7, '2026-11-19', '2026-11-18', en(17, 9)), // hacia antes: no es un aplazamiento
        tacha(7, en(1)),
      ],
      HOY,
    );
    expect(e).toEqual({ dichos: ['mañana', 'el viernes', 'el lunes', 'el 30 nov'], ocultos: 0, ahora: 'hoy' });
  });

  it('como mucho 5; el resto se cuentan como ocultos. Sin día, «ahora» es null', () => {
    const ev = [1, 2, 3, 4, 5, 6, 7].map((d) => mueve(7, `2026-11-0${d}`, `2026-11-0${d + 1}`, en(d, 20)));
    const e = excusasAtasco({ ...trastero, fecha_limite: null }, ev, HOY);
    expect(e.dichos).toHaveLength(5);
    expect(e.ocultos).toBe(2);
    expect(e.ahora).toBeNull();
    expect(comoSeDice('2026-11-17', HOY)).toBe('mañana');
    expect(comoSeDice('2026-11-21', HOY)).toBe('el sábado');
  });
});

describe('progresoPor', () => {
  const salud = { id: 1, nombre: 'Salud', color: '#1b7a50' };
  const casa = { id: 2, nombre: 'Casa', color: '#9a5b00' };
  const tareas = [
    tarea({ fecha_limite: '2026-11-16', estado: 'completada', prioridad: 'alta', categorias: [salud] }),
    tarea({ fecha_limite: '2026-11-17', prioridad: 'alta', categorias: [salud, casa] }),
    tarea({ fecha_limite: '2026-11-18', estado: 'completada', prioridad: 'baja' }),
    tarea({ fecha_limite: '2026-11-30', estado: 'completada', categorias: [casa] }), // fuera de la semana
    tarea({ fecha_limite: null }), // sin día
  ];

  it('por categoría: cada una con sus hechas y su total; "Sin categoría" al final', () => {
    expect(progresoPor(tareas, '2026-11-16', '2026-11-22', 'categoria')).toEqual([
      { clave: '1', nombre: 'Salud', color: '#1b7a50', hechas: 1, total: 2 },
      { clave: '2', nombre: 'Casa', color: '#9a5b00', hechas: 0, total: 1 },
      { clave: '-', nombre: 'Sin categoría', color: null, hechas: 1, total: 1 },
    ]);
  });

  it('por prioridad: de alta a baja, solo las que hay', () => {
    expect(progresoPor(tareas, '2026-11-16', '2026-11-22', 'prioridad').map((p) => [p.nombre, p.hechas, p.total])).toEqual([
      ['Alta', 1, 2],
      ['Baja', 1, 1],
    ]);
  });
});

describe('lo que tardas de verdad', () => {
  const estudio = { id: 3, nombre: 'Estudio', color: '#6d4fc9' };
  const casa = { id: 4, nombre: 'Casa', color: '#9a5b00' };
  const salud = { id: 5, nombre: 'Salud', color: '#1b7a50' };
  const hecha = (plan: number, real: number, cats = [estudio]) => tarea({ estado: 'completada', duracion_min: plan, minutos_reales: real, categorias: cats });

  it('compara lo que apuntas con lo que tardas por categoría (media redondeada a 5 min), con 3 tareas como mínimo', () => {
    const r = tiemposDeVerdad([
      hecha(30, 40),
      hecha(30, 42),
      hecha(30, 38),
      hecha(30, 25, [casa]),
      hecha(30, 28, [casa]),
      hecha(30, 26, [casa]),
      hecha(45, 45, []),
      hecha(45, 44, []),
      hecha(45, 46, []),
      hecha(20, 30, [salud]),
      tarea({ estado: 'pendiente', duracion_min: 30, minutos_reales: 90, categorias: [estudio] }), // sin tachar: no cuenta
      tarea({ estado: 'completada', duracion_min: 30, minutos_reales: null, categorias: [salud] }), // sin tiempo real: no cuenta
    ]);
    expect(r.listas.map((c) => [c.clave, c.plan, c.real, c.estado, c.n])).toEqual([
      ['3', 30, 40, 'corto', 3],
      ['-', 45, 45, 'clavado', 3],
      ['4', 30, 25, 'sobra', 3],
    ]);
    expect(r.faltan).toEqual([{ clave: '5', nombre: 'Salud', color: '#1b7a50', n: 1 }]);
  });

  it('la frase cambia según dónde te quedas corto', () => {
    const una = tiemposDeVerdad([hecha(30, 40), hecha(30, 40), hecha(30, 40)]);
    expect(fraseTiempos(una)).toEqual({ antes: 'Calculas bien, salvo con ', destacado: '#Estudio', despues: ': ahí tus 30 min son 40 min.' });
    const dos = tiemposDeVerdad([hecha(30, 40), hecha(30, 40), hecha(30, 40), hecha(60, 90, [casa]), hecha(60, 90, [casa]), hecha(60, 90, [casa])]);
    expect(fraseTiempos(dos)).toEqual({ antes: 'Donde más te quedas corto es ', destacado: '#Casa', despues: ': tus 1 h son 1 h 30 min.' });
    expect(fraseTiempos(tiemposDeVerdad([hecha(30, 30), hecha(30, 25), hecha(30, 30)])).destacado).toBe('Calculas bien');
    expect(fraseTiempos(tiemposDeVerdad([hecha(30, 30)])).destacado).toBe('tiempos suficientes');
  });

  it('lo que sueles tardar en las categorías de una tarea nueva', () => {
    const r = tiemposDeVerdad([hecha(30, 40), hecha(30, 40), hecha(30, 40), hecha(30, 25, [casa]), hecha(30, 25, [casa]), hecha(30, 25, [casa])]);
    expect(duracionHabitual(r, [4])).toBe(25);
    expect(duracionHabitual(r, [3, 4])).toBe(40);
    expect(duracionHabitual(r, [5])).toBeNull();
    expect(duracionHabitual(r, [])).toBeNull();
  });

  it('la duración de una tarea nueva, por los nombres de sus categorías (solo las que ya existen)', () => {
    const r = tiemposDeVerdad([hecha(30, 40), hecha(30, 40), hecha(30, 40), hecha(30, 25, [casa]), hecha(30, 25, [casa]), hecha(30, 25, [casa])]);
    const cats = [
      { id: 3, nombre: 'Estudio' },
      { id: 4, nombre: 'Casa' },
    ];
    expect(duracionNueva(r, ['casa'], cats)).toBe(25); // da igual mayúsculas
    expect(duracionNueva(r, ['Estudio', 'Nueva'], cats)).toBe(40);
    expect(duracionNueva(r, ['Nueva'], cats)).toBeNull(); // una categoría nueva aún no tiene tiempos
    expect(duracionNueva(r, [], cats)).toBeNull(); // sin categoría: aquí no hay tiempos de «sin categoría»
  });
});

describe('la fila de arriba: las tres preguntas', () => {
  it('tu semana, tarea a tarea: una raya por tarea en su día, como mucho 5 por día', () => {
    const ahora = 10 * 60;
    const s = semanaDeTareas(
      [
        tarea({ estado: 'completada', duracion_min: 120 }),
        tarea({ hora_limite: '09:00:00', duracion_min: 30 }), // hoy, ya ha pasado su hora → atrasada
        tarea({ fecha_limite: '2026-11-15' }), // la semana pasada: no cuenta
        tarea({ fecha_limite: '2026-11-17' }),
        ...Array.from({ length: 6 }, () => tarea({ fecha_limite: '2026-11-18' })),
      ],
      HOY,
      ahora,
    );
    expect([s.total, s.hechas, s.atrasadas]).toEqual([9, 1, 1]);
    expect(s.dias[0].rayas.map((r) => [r.estado, r.ancho])).toEqual([
      ['hecha', 100],
      ['atrasada', 51],
    ]);
    expect(s.dias[1].rayas.map((r) => r.estado)).toEqual(['pendiente']);
    expect([s.dias[2].rayas.length, s.dias[2].mas]).toEqual([5, 1]);
    expect(fraseSemana(s)).toEqual({ antes: 'Llevas ', destacado: '1 de 9', despues: ' tachada; 1 se te ha quedado atrás.' });
    expect(fraseSemana(semanaDeTareas([], HOY, ahora)).destacado).toBe('no tienes tareas');
  });

  it('¿te cabe lo de hoy?: lo que queda contra el día que queda', () => {
    const tareas = [tarea({ duracion_min: 60 }), tarea({ duracion_min: 90 }), tarea({ estado: 'completada', duracion_min: 45 })];
    const tarde = cabeHoy(tareas, HOY, 20 * 60); // quedan 2 h de día y 2 h 30 min de tareas
    expect(tarde).toEqual({ quedan: 2, quedaMin: 150, hechoMin: 45, diaMin: 120, cabe: false });
    expect(fraseCabe(tarde)).toEqual({ respuesta: 'No:', antes: ' te faltan ', destacado: '30 min', despues: '.' });
    const pronto = cabeHoy(tareas, HOY, 6 * 60); // antes de las 8 cuenta desde las 8
    expect([pronto.diaMin, fraseCabe(pronto).destacado]).toEqual([14 * 60, '11 h 30 min']);
    expect(fraseCabe(cabeHoy([], HOY, 600)).destacado).toBe('Nada pendiente');
  });

  it('tu récord: la mejor racha de antes de la de ahora', () => {
    const tachadas = tachadasLosDias(1, 2, 3, 4, 5, 9, 10, 13, 14, 15, 16);
    const racha = rachaAmable(tachadas, HOY);
    const r = recordRacha(tachadas, racha);
    expect(r).toEqual({ actual: 4, anterior: 5 });
    expect(fraseRecord(r)).toEqual({ antes: 'Te faltan ', destacado: '2 días', despues: ' para superar tu récord de 5.' });
    expect(fraseRecord({ actual: 5, anterior: 5 }).antes).toBe('Igualas tu récord: ');
    expect(fraseRecord({ actual: 6, anterior: 5 }).destacado).toBe('¡Nuevo récord!');
    expect(fraseRecord({ actual: 3, anterior: 0 }).despues).toBe(': es tu mejor racha.');
    expect(fraseRecord({ actual: 0, anterior: 5 }).destacado).toBe('empezar una racha');
    expect(cadenaRacha(tachadas, racha, HOY)).toEqual([
      'hecho',
      'hecho',
      'hecho',
      'nada',
      'nada',
      'nada',
      'hecho',
      'hecho',
      'nada',
      'nada',
      'hecho',
      'hecho',
      'hecho',
      'hecho',
    ]);
  });
});

describe('a qué le das tu tiempo y ¿lo importante, primero?', () => {
  const trabajo = { id: 1, nombre: 'Trabajo', color: '#17699e' };
  const salud = { id: 2, nombre: 'Salud', color: '#6d4fc9' };
  const hecha = (cambios: Partial<Tarea>) => tarea({ estado: 'completada', ...cambios });

  it('el recibo: lo tachado por categoría en las últimas 4 semanas y la que se queda atrás', () => {
    const r = reciboTiempo(
      [
        hecha({ categorias: [trabajo], duracion_min: 60, minutos_reales: 90 }),
        hecha({ categorias: [trabajo], duracion_min: 60, fecha_limite: '2026-10-20' }), // hace 27 días: cuenta
        tarea({ categorias: [trabajo], fecha_limite: '2026-10-19' }), // hace 28 días: ya no cuenta
        hecha({ categorias: [salud], duracion_min: 30 }),
        tarea({ categorias: [salud] }),
        tarea({ categorias: [salud], fecha_limite: '2026-11-10' }),
      ],
      HOY,
    );
    expect(r.lineas.map((l) => [l.nombre, l.hechas, l.total, l.minutos])).toEqual([
      ['Trabajo', 2, 2, 150],
      ['Salud', 1, 3, 30],
    ]);
    expect(r.olvidada?.nombre).toBe('Salud');
    expect([r.hechas, r.minutos]).toEqual([3, 180]);
    expect(fraseRecibo(r)).toEqual({ antes: 'Casi todo es ', destacado: '#Trabajo', medio: '; ', rojo: '#Salud', despues: ' se te queda atrás.' });
    expect(fraseRecibo(reciboTiempo([], HOY)).destacado).toBe('tareas');
  });

  it('el vale: el primer rato libre de 20 min hoy o, si no queda, mañana', () => {
    const ocupada = tarea({ hora_limite: '18:00:00', duracion_min: 60 });
    expect(huecoVale([ocupada], HOY, 17 * 60 + 50)).toEqual({ dia: HOY, inicio: 19 * 60 });
    expect(huecoVale([], HOY, 21 * 60 + 50)).toEqual({ dia: '2026-11-17', inicio: 8 * 60 });
    // Si ya tienes algo de #Salud pendiente para hoy o mañana, no se ofrece el vale
    expect(tienePlanDe([tarea({ categorias: [salud], fecha_limite: '2026-11-17' })], 2, HOY)).toBe(true);
    expect(
      tienePlanDe(
        [
          tarea({ categorias: [salud], fecha_limite: '2026-11-20' }),
          tarea({ categorias: [salud], fecha_limite: '2026-11-10' }),
          hecha({ categorias: [salud] }),
        ],
        2,
        HOY,
      ),
    ).toBe(false);
  });

  it('¿lo importante, primero?: compara lo tachado de alta con el resto', () => {
    const lista = [
      hecha({ prioridad: 'alta' }),
      tarea({ prioridad: 'alta' }),
      hecha({ prioridad: 'baja' }),
      hecha({ prioridad: 'baja' }),
      hecha({ prioridad: 'media' }),
      tarea({ prioridad: 'media' }),
    ];
    const i = importantePrimero(lista, HOY);
    expect(i.filas.map((f) => [f.clave, f.hechas, f.total, f.porcentaje])).toEqual([
      ['alta', 1, 2, 50],
      ['media', 1, 2, 50],
      ['baja', 2, 2, 100],
    ]);
    expect(fraseImportante(i)).toEqual({
      respuesta: 'No:',
      antes: ' tachas el ',
      destacado: '50 %',
      despues: ' de lo importante y el 100 % de lo que no lo es.',
    });
    expect(fraseImportante(importantePrimero([hecha({ prioridad: 'alta' }), hecha({ prioridad: 'baja' })], HOY)).respuesta).toBe('Sí:');
    expect(fraseImportante(importantePrimero([], HOY)).destacado).toBe('tareas importantes');
  });
});

describe('cierre de semana', () => {
  it('cuenta las tachadas de la semana por el día real', () => {
    const t = tachadasDe([tacha(1, en(8, 22)), tacha(2, en(9, 9)), tacha(3, en(15, 23, 59)), tacha(4, en(16, 0, 1))]);
    expect(hechasEnSemana(t, '2026-11-09')).toBe(2);
  });

  it('pendientes para el lunes: las de esa semana o de antes, por día y hora', () => {
    const a = tarea({ fecha_limite: '2026-11-13', hora_limite: '18:00:00' });
    const b = tarea({ fecha_limite: '2026-11-02' });
    const c = tarea({ fecha_limite: '2026-11-13', hora_limite: '09:00:00' });
    const tareas = [a, b, c, tarea({ fecha_limite: '2026-11-12', estado: 'completada' }), tarea({ fecha_limite: '2026-11-16' }), tarea({ fecha_limite: null })];
    expect(pendientesParaElLunes(tareas, '2026-11-09').map((t) => t.id)).toEqual([b.id, c.id, a.id]);
  });

  it('sabe si una semana ya está cerrada', () => {
    const cierres = [{ semana_inicio: '2026-11-09', completadas: 3, pasadas_al_lunes: 1, foco_categoria_id: null }];
    expect(estaCerrada(cierres, '2026-11-09')).toBe(true);
    expect(estaCerrada(cierres, '2026-11-16')).toBe(false);
    expect(cierreDe(cierres, '2026-11-09')?.completadas).toBe(3);
    expect(cierreDe(cierres, '2026-11-16')).toBeNull();
  });

  it('la semana se puede cerrar a partir del viernes', () => {
    expect(['2026-11-16', '2026-11-19', '2026-11-20', '2026-11-21', '2026-11-22'].map(puedeCerrarse)).toEqual([false, false, true, true, true]);
  });
});

describe('pulsoSemana y trazosPulso (la cabecera «Así va tu semana»)', () => {
  // Viernes 20: lunes 3, martes 5, miércoles nada (descanso), jueves 2, hoy 1
  const HOY_V = '2026-11-20';
  const t = tachadasDe([
    ...[1, 2, 3].map((i) => tacha(200 + i, en(16, 8 + i))),
    ...[1, 2, 3, 4, 5].map((i) => tacha(210 + i, en(17, 8 + i))),
    ...[1, 2].map((i) => tacha(220 + i, en(19, 8 + i))),
    tacha(230, en(20, 9)),
  ]);
  const racha = rachaAmable(t, HOY_V);
  const p = pulsoSemana(t, racha, HOY_V);

  it('cuenta las tachadas de cada día y encuentra el día fuerte', () => {
    expect(p.dias.map((d) => d.n)).toEqual([3, 5, 0, 2, 1, 0, 0]);
    expect(p.dias.map((d) => d.estado)).toEqual(['hecho', 'hecho', 'descanso', 'hecho', 'hecho', 'futuro', 'futuro']);
    expect(p.dias[4].esHoy).toBe(true);
    expect(p.total).toBe(11);
    expect(p.fuerte?.dia).toBe('2026-11-17');
  });

  it('sin al menos 2 tachadas en un día no hay "día fuerte"', () => {
    const una = tachadasDe([tacha(1, en(16))]);
    expect(pulsoSemana(una, rachaAmable(una, HOY_V), HOY_V).fuerte).toBeNull();
  });

  it('dibuja picos hasta hoy, un punto en hoy y línea discontinua hasta el domingo', () => {
    const tr = trazosPulso(p.dias);
    const { base, ancho } = LIENZO_PULSO;
    expect(tr.numeros.map((x) => x.n)).toEqual([3, 5, 2, 1]);
    expect(tr.lunas).toHaveLength(1);
    // El pico del martes (5) es el más alto: su número está más arriba que el del lunes (3)
    expect(tr.numeros[1].y).toBeLessThan(tr.numeros[0].y);
    expect(tr.punto.x).toBeCloseTo((ancho / 7) * 4.5, 0);
    expect(tr.punto.y).toBeLessThan(base); // hoy ya has tachado una: el punto sube
    expect(tr.discontinuo.endsWith(`L${ancho} ${base}`)).toBe(true);
    expect(tr.solido.startsWith(`M0 ${base}`)).toBe(true);
  });

  it('hoy sin tachar: el punto se queda en la línea', () => {
    const sinHoy = tachadasDe([tacha(1, en(16)), tacha(2, en(17))]);
    const tr = trazosPulso(pulsoSemana(sinHoy, rachaAmable(sinHoy, HOY_V), HOY_V).dias);
    expect(tr.punto.y).toBe(LIENZO_PULSO.base);
  });

  it('los textos de la cabecera', () => {
    const tx = textosCabecera(p, racha);
    expect(tx.ojo).toBe('ASÍ VA TU SEMANA · 16 – 22 NOV');
    expect(tx.titular).toEqual({ antes: 'Llevas ', destacado: '4 días', despues: ' tachando algo.' });
    expect(tx.detalle).toBe('Esta semana, 11 tareas tachadas. Tu día fuerte fue el martes.');
    const vacia = pulsoSemana([], rachaAmable([], '2026-11-30'), '2026-11-30');
    const txv = textosCabecera(vacia, rachaAmable([], '2026-11-30'));
    expect(txv.ojo).toBe('ASÍ VA TU SEMANA · 30 NOV – 6 DIC');
    expect(txv.titular.destacado).toBe('empieza tu racha');
    expect(txv.detalle).toBe('Esta semana aún no has tachado nada.');
  });
});

describe('tu horario en Mi ritmo (paso 10.3)', () => {
  const h = (hh: number, mm = 0) => hh * 60 + mm;
  const tarde = { inicio: h(14), fin: h(23) };

  it('«¿Te cabe lo de hoy?» cuenta lo que queda de TU día', () => {
    expect(cabeHoy([], HOY, h(10), tarde).diaMin).toBe(9 * 60); // aún no ha empezado: desde las 14
    expect(cabeHoy([], HOY, h(22), tarde).diaMin).toBe(60);
  });

  it('el rato libre del vale, dentro de tu día (y mañana, desde que empieza)', () => {
    expect(huecoVale([], HOY, h(9), tarde)).toEqual({ dia: HOY, inicio: h(14) });
    expect(huecoVale([], HOY, h(22, 50), tarde)).toEqual({ dia: '2026-11-17', inicio: h(14) });
  });

  it('tu mejor rato solo vale si le queda 1 hora dentro de tu día', () => {
    // Lunes: tu mejor rato es de 9 a 12; con un día de 14 a 23 ya no sirve, y el de 15 a 18 sí
    const m = mapaEnergia(tachadasDe([tacha(1, en(9, 10)), tacha(2, en(9, 11)), tacha(3, en(9, 17)), tacha(4, en(12, 16)), tacha(5, en(12, 19))]));
    expect(ratoParaReorganizar(m, '2026-11-16', h(9), tarde)).toEqual({ desde: h(15), hasta: h(18), pico: false });
  });
});
