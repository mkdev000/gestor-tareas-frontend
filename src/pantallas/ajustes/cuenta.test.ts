import { describe, expect, it } from 'vitest';
import { abiertasSeguras, errorContrasena, inicialDe, limpiarNombreCuenta, textoRitmoMovil, textoSesiones } from './cuenta';

describe('Cuenta y seguridad', () => {
  it('el nombre se guarda sin espacios a los lados y con 100 letras como mucho', () => {
    expect(limpiarNombreCuenta('  Kevin  ')).toBe('Kevin');
    expect(limpiarNombreCuenta('   ')).toBe('');
    expect(limpiarNombreCuenta('a'.repeat(150))).toHaveLength(100);
  });

  it('la inicial es la primera letra en mayúscula, o «?» si no hay nombre', () => {
    expect(inicialDe(' kevin')).toBe('K');
    expect(inicialDe('')).toBe('?');
  });

  it('solo se aceptan números sensatos de sesiones abiertas', () => {
    expect(abiertasSeguras({ abiertas: 3 })).toBe(3);
    expect(abiertasSeguras({ abiertas: '3' })).toBeNull();
    expect(abiertasSeguras({ abiertas: -1 })).toBeNull();
    expect(abiertasSeguras({ abiertas: 1.5 })).toBeNull();
    expect(abiertasSeguras(null)).toBeNull();
  });

  it('el texto de las sesiones va en singular o en plural', () => {
    expect(textoSesiones(1)).toBe('Solo estás dentro en este dispositivo');
    expect(textoSesiones(3)).toBe('Ahora estás dentro en 3 dispositivos');
  });

  it('la contraseña nueva se comprueba en orden antes de mandarla', () => {
    expect(errorContrasena('', 'Nueva#2026', 'Nueva#2026', true)).toBe('Escribe tu contraseña actual.');
    expect(errorContrasena('Vieja#2025', 'corta', 'corta', false)).toBe('La nueva no cumple los requisitos.');
    expect(errorContrasena('Igual#2026', 'Igual#2026', 'Igual#2026', true)).toBe('La nueva tiene que ser distinta de la actual.');
    expect(errorContrasena('Vieja#2025', 'Nueva#2026', 'Nueva#2027', true)).toBe('Las dos contraseñas nuevas no coinciden.');
    expect(errorContrasena('Vieja#2025', 'Nueva#2026', 'Nueva#2026', true)).toBe('');
  });

  it('la fila de Mi ritmo del móvil va en singular o en plural', () => {
    expect(textoRitmoMovil(12, 3)).toBe('Racha de 12 días · 3 tachadas hoy');
    expect(textoRitmoMovil(1, 1)).toBe('Racha de 1 día · 1 tachada hoy');
    expect(textoRitmoMovil(0, 0)).toBe('Racha de 0 días · 0 tachadas hoy');
  });
});
