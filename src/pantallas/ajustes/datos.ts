// pantallas/ajustes/datos.ts
// Las cuentas de «Copia de seguridad y datos» y de «Borrar mi cuenta» (Fase 10, paso 10.4.5), separadas del dibujo para poder probarlas solas.

// Las dos descargas: todo en JSON, o tus tareas en CSV (para abrir en Excel). Rutas del backend del paso 10.2.4.
export const DESCARGAS = {
  json: { ruta: '/api/datos/exportar/json', tipo: 'datos', extension: 'json', contenido: 'application/json' },
  csv: { ruta: '/api/datos/exportar/csv', tipo: 'tareas', extension: 'csv', contenido: 'text/csv' },
} as const;

export type FormatoDescarga = keyof typeof DESCARGAS;

// El nombre del archivo lo pone la app (tachit-datos-2026-12-16.json), con la fecha de HOY en tu zona horaria.
// El servidor también lo manda, pero desde otra web el navegador no deja leer esa cabecera (Content-Disposition).
export function nombreDescarga(formato: FormatoDescarga, fecha = new Date()) {
  const d = DESCARGAS[formato];
  const dia = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
  return `tachit-${d.tipo}-${dia}.${d.extension}`;
}

// Solo se guarda el archivo si el servidor ha mandado de verdad un JSON o un CSV (no una página de error)
export function esDescargaValida(formato: FormatoDescarga, tipoContenido: string | null) {
  return (tipoContenido ?? '').toLowerCase().startsWith(DESCARGAS[formato].contenido);
}

// Borrar mi cuenta: el botón solo se enciende si has escrito BORRAR (da igual mayúsculas o espacios)
// y, si tu cuenta tiene contraseña, también la contraseña. Las mismas reglas que el servidor.
export function puedeBorrar(confirmacion: string, contrasena: string, conContrasena: boolean) {
  return confirmacion.trim().toUpperCase() === 'BORRAR' && (!conContrasena || contrasena.length > 0);
}
