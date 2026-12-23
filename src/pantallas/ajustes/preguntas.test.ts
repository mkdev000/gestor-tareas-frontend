import { describe, expect, it } from 'vitest';
import { PREGUNTAS, numeroPregunta } from './preguntas';

describe('Preguntas frecuentes', () => {
  it('hay 21 preguntas, sin repetir ninguna, y todas acaban en interrogación y tienen respuesta', () => {
    expect(PREGUNTAS).toHaveLength(21);
    expect(new Set(PREGUNTAS.map((p) => p.pregunta)).size).toBe(PREGUNTAS.length);
    for (const { pregunta, respuesta } of PREGUNTAS) {
      expect(pregunta.endsWith('?')).toBe(true);
      expect(respuesta.trim().length).toBeGreaterThan(0);
    }
  });

  it('ninguna promete lo que todavía no está (sin conexión, Google Calendar, Drive, idiomas)', () => {
    for (const { pregunta, respuesta } of PREGUNTAS) {
      const texto = (pregunta + ' ' + respuesta).toLowerCase();
      expect(texto).not.toContain('sin conexión');
      expect(texto).not.toContain('google calendar');
      expect(texto).not.toContain('drive');
      expect(texto).not.toContain('idioma');
    }
  });

  it('el número va con dos cifras: 01, 09, 10, 21', () => {
    expect(numeroPregunta(0)).toBe('01');
    expect(numeroPregunta(8)).toBe('09');
    expect(numeroPregunta(9)).toBe('10');
    expect(numeroPregunta(20)).toBe('21');
  });
});
