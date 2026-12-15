// pantallas/ajustes/categorias.ts
// Las cuentas de «Tus categorías» de Ajustes (Fase 10, paso 10.4.3), separadas del dibujo para poder probarlas solas.
import type { CategoriaDeLista, Tarea } from '../useTareas';
import { normalizar } from '../tareas/frase';

// Los colores que se pueden elegir (los mismos que el servidor da a las categorías nuevas, PALETA_CATEGORIAS)
export const PALETA = ['#17699e', '#6d4fc9', '#1b7a50', '#9a5b00', '#b83a70', '#0e6f78'];
// Si un color llega raro del servidor, se pinta gris (nunca se mete en la página algo que no sea «#rrggbb»)
const COLOR_SEGURO = '#8193a5';
export const MAX_NOMBRE = 40;

export const colorSeguro = (color: unknown) => (typeof color === 'string' && /^#[0-9a-fA-F]{6}$/.test(color) ? color : COLOR_SEGURO);

// Lo que escribes en el nombre: sin espacios a los lados, sin la «#» del principio y como mucho 40 letras
export const limpiarNombre = (texto: string) => texto.trim().replace(/^#+/, '').trim().slice(0, MAX_NOMBRE);

// ¿Cuántas tareas tienen esta categoría?
export const tareasDe = (tareas: Tarea[], id: number) => tareas.filter((t) => t.categorias?.some((c) => c.id === id)).length;

// ¿Ya tienes OTRA categoría que se llama igual (sin mirar mayúsculas ni tildes)? Igual que el servidor
export const nombreRepetido = (categorias: CategoriaDeLista[], id: number, nombre: string) =>
  categorias.some((c) => c.id !== id && normalizar(c.nombre) === normalizar(nombre));

// «3 tareas», «1 tarea»
export const textoTareas = (n: number) => (n === 1 ? '1 tarea' : `${n} tareas`);

// La frase de «¿Seguro?» al borrar
export const avisoBorrar = (nombre: string, n: number) =>
  n
    ? `¿Borrar #${nombre}? ${n === 1 ? 'Su tarea no se borra: se queda' : `Sus ${n} tareas no se borran: se quedan`} sin categoría.`
    : `¿Borrar #${nombre}? No tiene tareas.`;
