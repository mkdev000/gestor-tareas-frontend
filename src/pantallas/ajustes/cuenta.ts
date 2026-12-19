// pantallas/ajustes/cuenta.ts
// Las cuentas de la tarjeta «Cuenta y seguridad» (Fase 10, paso 10.4.4), separadas del dibujo para poder probarlas solas.

// Tu nombre: las mismas reglas que al registrarte y que el servidor (sin espacios a los lados, de 1 a 100 letras)
export const MAX_NOMBRE_CUENTA = 100;

export function limpiarNombreCuenta(texto: string) {
  return texto.trim().slice(0, MAX_NOMBRE_CUENTA);
}

// La inicial del recuadro de arriba («K» de Kevin). Si no hay nombre, una «?»
export function inicialDe(nombre: string) {
  return nombre.trim().charAt(0).toUpperCase() || '?';
}

// En cuántos dispositivos estás dentro. Lo que llega del servidor se comprueba: si no es un número sensato, null
export function abiertasSeguras(datos: unknown): number | null {
  const n = (datos as { abiertas?: unknown } | null)?.abiertas;
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 1000 ? n : null;
}

export function textoSesiones(abiertas: number) {
  return abiertas > 1 ? `Ahora estás dentro en ${abiertas} dispositivos` : 'Solo estás dentro en este dispositivo';
}

// Antes de mandar la contraseña nueva, se comprueba aquí (el servidor lo vuelve a comprobar todo).
// Devuelve el primer problema que encuentre, o '' si está todo bien.
export function errorContrasena(actual: string, nueva: string, repite: string, nuevaValida: boolean) {
  if (!actual) return 'Escribe tu contraseña actual.';
  if (!nuevaValida) return 'La nueva no cumple los requisitos.';
  if (nueva === actual) return 'La nueva tiene que ser distinta de la actual.';
  if (nueva !== repite) return 'Las dos contraseñas nuevas no coinciden.';
  return '';
}

// La fila de Mi ritmo en Ajustes del móvil (paso 10.5): «Racha de 12 días · 3 tachadas hoy»
export function textoRitmoMovil(racha: number, hoy: number) {
  return `Racha de ${racha} ${racha === 1 ? 'día' : 'días'} · ${hoy} ${hoy === 1 ? 'tachada' : 'tachadas'} hoy`;
}
