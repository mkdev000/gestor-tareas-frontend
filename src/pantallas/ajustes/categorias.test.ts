import { describe, expect, it } from 'vitest';
import type { Tarea } from '../useTareas';
import { avisoBorrar, colorSeguro, limpiarNombre, nombreRepetido, pastillasVisibles, tareasDe, textoTareas } from './categorias';

const casa = { id: 1, nombre: 'Casa', color: '#17699e' };
const salud = { id: 2, nombre: 'Salud', color: '#1b7a50' };
const tarea = (ids: number[]) => ({ id: Math.random(), titulo: 'x', categorias: ids.map((id) => ({ id, nombre: '', color: '' })) }) as unknown as Tarea;

describe('Tus categorías (paso 10.4.3)', () => {
  it('limpia el nombre: sin espacios, sin la # y como mucho 40 letras', () => {
    expect(limpiarNombre('  #Casa  ')).toBe('Casa');
    expect(limpiarNombre('##Jardín')).toBe('Jardín');
    expect(limpiarNombre('   ')).toBe('');
    expect(limpiarNombre('a'.repeat(60))).toHaveLength(40);
  });

  it('un nombre repetido es otra categoría que se llama igual, sin mirar mayúsculas ni tildes', () => {
    expect(nombreRepetido([casa, salud], 1, 'SALUD')).toBe(true);
    expect(nombreRepetido([casa, salud], 1, 'salúd')).toBe(true);
    expect(nombreRepetido([casa, salud], 1, 'casa')).toBe(false); // la misma categoría no cuenta
    expect(nombreRepetido([casa, salud], 1, 'Jardín')).toBe(false);
  });

  it('cuenta las tareas de cada categoría', () => {
    const tareas = [tarea([1]), tarea([1, 2]), tarea([]), { id: 9, titulo: 'sin' } as Tarea];
    expect(tareasDe(tareas, 1)).toBe(2);
    expect(tareasDe(tareas, 2)).toBe(1);
    expect(tareasDe(tareas, 3)).toBe(0);
    expect(textoTareas(1)).toBe('1 tarea');
    expect(textoTareas(3)).toBe('3 tareas');
  });

  it('un color raro del servidor se pinta gris', () => {
    expect(colorSeguro('#b83a70')).toBe('#b83a70');
    for (const raro of ['red', '#fff', 'url(x)', '#12345g', null, 5]) expect(colorSeguro(raro)).toBe('#8193a5');
  });

  it('la frase de borrar dice qué pasa con sus tareas', () => {
    expect(avisoBorrar('Casa', 3)).toBe('¿Borrar #Casa? Sus 3 tareas no se borran: se quedan sin categoría.');
    expect(avisoBorrar('Casa', 1)).toBe('¿Borrar #Casa? Su tarea no se borra: se queda sin categoría.');
    expect(avisoBorrar('Casa', 0)).toBe('¿Borrar #Casa? No tiene tareas.');
  });
});

describe('Tus categorías como pastillas (paso 10.5)', () => {
  const cats = ['Casa', 'Salud', 'Trabajo', 'Compras'].map((nombre, i) => ({ id: i + 1, nombre, color: '#17699e' }));
  // Trabajo 3 tareas, Casa 2, Compras 1, Salud 0
  const tareas = [tarea([3]), tarea([3]), tarea([3]), tarea([1]), tarea([1]), tarea([4])];

  it('van de más a menos usadas (a igual número, por nombre)', () => {
    const { visibles, hayMas } = pastillasVisibles(cats, tareas, 8, false);
    expect(visibles.map((p) => `${p.categoria.nombre} ${p.n}`)).toEqual(['Trabajo 3', 'Casa 2', 'Compras 1', 'Salud 0']);
    expect(hayMas).toBe(false);
  });

  it('si hay más que el límite, el resto queda en «+N más»; con «todas», se ven todas', () => {
    const corto = pastillasVisibles(cats, tareas, 2, false);
    expect(corto.visibles.map((p) => p.categoria.nombre)).toEqual(['Trabajo', 'Casa']);
    expect(corto.escondidas).toBe(2);
    expect(corto.hayMas).toBe(true);
    const todas = pastillasVisibles(cats, tareas, 2, true);
    expect(todas.visibles).toHaveLength(4);
    expect(todas.hayMas).toBe(true); // sigue saliendo el botón, para «Ver menos»
  });

  it('la que estás cambiando se ve aunque esté escondida', () => {
    const { visibles } = pastillasVisibles(cats, tareas, 2, false, 2);
    expect(visibles.map((p) => p.categoria.nombre)).toEqual(['Trabajo', 'Casa', 'Salud']);
  });
});
