import { describe, expect, it } from 'vitest';
import { esDescargaValida, nombreDescarga, puedeBorrar } from './datos';

describe('Copia de seguridad y datos', () => {
  it('el archivo se llama tachit-…-fecha de hoy, con dos cifras en el mes y el día', () => {
    const dia = new Date(2026, 0, 5, 23, 30); // 5 de enero, a las 23:30 de aquí
    expect(nombreDescarga('json', dia)).toBe('tachit-datos-2026-01-05.json');
    expect(nombreDescarga('csv', dia)).toBe('tachit-tareas-2026-01-05.csv');
  });

  it('solo se guarda si llega un JSON o un CSV de verdad', () => {
    expect(esDescargaValida('json', 'application/json; charset=utf-8')).toBe(true);
    expect(esDescargaValida('csv', 'text/csv; charset=utf-8')).toBe(true);
    expect(esDescargaValida('csv', 'application/json')).toBe(false);
    expect(esDescargaValida('json', 'text/html')).toBe(false);
    expect(esDescargaValida('json', null)).toBe(false);
  });
});

describe('Borrar mi cuenta', () => {
  it('hace falta escribir BORRAR (da igual mayúsculas y espacios)', () => {
    expect(puedeBorrar(' borrar ', 'x', true)).toBe(true);
    expect(puedeBorrar('BORRA', 'x', true)).toBe(false);
    expect(puedeBorrar('', 'x', true)).toBe(false);
  });

  it('con contraseña, también hay que escribirla; con Google, no', () => {
    expect(puedeBorrar('BORRAR', '', true)).toBe(false);
    expect(puedeBorrar('BORRAR', '', false)).toBe(true);
  });
});
