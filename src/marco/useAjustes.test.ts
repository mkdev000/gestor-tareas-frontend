import { describe, expect, it } from 'vitest';
import { AJUSTES_POR_DEFECTO, leerAjustes } from './useAjustes';

describe('leerAjustes (tus ajustes, paso 10.4.1)', () => {
  it('lee lo que llega del servidor', () => {
    expect(
      leerAjustes({
        nombre: 'Kevin',
        email: 'kevin@ejemplo.com',
        tema: 'nube',
        dia_inicio: 420,
        dia_fin: 1380,
        dia_completo: true,
        energia_al_reorganizar: true,
        corregir_tiempos: false,
      }),
    ).toEqual({
      nombre: 'Kevin',
      email: 'kevin@ejemplo.com',
      dia_inicio: 420,
      dia_fin: 1380,
      dia_completo: true,
      energia_al_reorganizar: true,
      corregir_tiempos: false,
    });
  });

  it('lo que no tiene la forma esperada se queda como por defecto', () => {
    expect(leerAjustes(null)).toEqual(AJUSTES_POR_DEFECTO);
    expect(leerAjustes('hola')).toEqual(AJUSTES_POR_DEFECTO);
    const raro = leerAjustes({ nombre: 42, email: 'x'.repeat(300), dia_inicio: '480', dia_fin: 1320.5, dia_completo: 'true', corregir_tiempos: 1 });
    expect(raro).toEqual(AJUSTES_POR_DEFECTO);
  });
});
