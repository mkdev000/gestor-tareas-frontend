import { describe, expect, it } from 'vitest';
import { DIA_ENTERO, HORARIO_POR_DEFECTO, horarioDeAjustes, moverHora } from './horario';

describe('horarioDeAjustes (tu horario, paso 10.3)', () => {
  it('usa el tuyo si es correcto', () => {
    expect(horarioDeAjustes({ dia_inicio: 420, dia_fin: 1380, dia_completo: false })).toEqual({ inicio: 420, fin: 1380 });
    expect(horarioDeAjustes({ dia_inicio: 0, dia_fin: 120 })).toEqual({ inicio: 0, fin: 120 }); // lo mínimo: 2 horas
    expect(horarioDeAjustes({ dia_inicio: 1320, dia_fin: 1440 })).toEqual({ inicio: 1320, fin: 1440 });
  });

  it('«Día completo» usa el día entero, sin mirar las horas', () => {
    expect(horarioDeAjustes({ dia_inicio: 480, dia_fin: 1320, dia_completo: true })).toEqual(DIA_ENTERO);
  });

  it('si llega algo raro, el de siempre (8:00–22:00)', () => {
    for (const raro of [
      null,
      'hola',
      42,
      {},
      { dia_inicio: '480', dia_fin: 1320 }, // texto en vez de número
      { dia_inicio: 490, dia_fin: 1320 }, // no es una hora en punto
      { dia_inicio: 480.5, dia_fin: 1320 },
      { dia_inicio: -60, dia_fin: 1320 },
      { dia_inicio: 480, dia_fin: 1500 }, // más de las 24:00
      { dia_inicio: 600, dia_fin: 660 }, // menos de 2 horas
      { dia_inicio: 1320, dia_fin: 480 }, // al revés
    ]) {
      expect(horarioDeAjustes(raro)).toEqual(HORARIO_POR_DEFECTO);
    }
    // «true» escrito como texto no vale como «Día completo» (se usan tus horas)
    expect(horarioDeAjustes({ dia_inicio: 420, dia_fin: 1320, dia_completo: 'true' })).toEqual({ inicio: 420, fin: 1320 });
  });
});

describe('moverHora (la regla de Tu horario, paso 10.4)', () => {
  const dia = { ini: 480, fin: 1320 };
  it('redondea a la hora en punto', () => {
    expect(moverHora(dia, 'ini', 412)).toEqual({ ini: 420, fin: 1320 });
    expect(moverHora(dia, 'fin', 1355)).toEqual({ ini: 480, fin: 1380 });
  });
  it('no sale de las 0 ni de las 24 h', () => {
    expect(moverHora(dia, 'ini', -200)).toEqual({ ini: 0, fin: 1320 });
    expect(moverHora(dia, 'fin', 2000)).toEqual({ ini: 480, fin: 1440 });
  });
  it('tu día dura siempre al menos 2 horas', () => {
    expect(moverHora(dia, 'ini', 1300)).toEqual({ ini: 1200, fin: 1320 });
    expect(moverHora(dia, 'fin', 500)).toEqual({ ini: 480, fin: 600 });
  });
});
