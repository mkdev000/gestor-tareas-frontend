// pantallas/ajustes/TarjetaDatos.tsx
// La tarjeta «Copia de seguridad y datos» de Ajustes (Fase 10, paso 10.4.5): descargar todo lo tuyo cuando quieras.
//  - «Exportar JSON»: todo (tus ajustes, tareas, subtareas, categorías e historial) → GET /api/datos/exportar/json
//  - «Exportar CSV»: tus tareas, una por fila, para abrir en Excel → GET /api/datos/exportar/csv
// La copia automática en Google Drive del prototipo llega en la fase 11 (Google).
// Cómo se descarga: la petición va con tu pase (pedirConSesion), el archivo llega como un «blob» (un trozo de datos en memoria),
// se crea un enlace temporal a ese blob, se «pulsa» solo y se borra enseguida (URL.revokeObjectURL).
import { useState } from 'react';
import type { DatosAviso } from '../../componentes/base/AvisoFlotante';
import { pedirConSesion } from '../../utils/sesion';
import CajaAjustes from './CajaAjustes';
import { DESCARGAS, type FormatoDescarga, esDescargaValida, nombreDescarga } from './datos';

const boton =
  'h-[38px] cursor-pointer rounded-[10px] border border-[#dde3ea] bg-white px-3.5 font-jakarta text-[14px] font-bold text-[#0f1f2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte disabled:cursor-default disabled:opacity-50';

// Lee el mensaje de error del servidor (si no hay, uno general)
async function mensajeDe(respuesta: Response, porDefecto: string) {
  const datos: { mensaje?: unknown } = await respuesta.json().catch(() => ({}));
  return typeof datos.mensaje === 'string' ? datos.mensaje : porDefecto;
}

// Guarda el archivo en tu ordenador o tu móvil (la carpeta de Descargas)
function guardarArchivo(blob: Blob, nombre: string) {
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(blob);
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000); // se borra de la memoria cuando ya ha empezado la descarga
}

function TarjetaDatos({ avisar }: { avisar: (aviso: DatosAviso) => void }) {
  const [descargando, setDescargando] = useState<FormatoDescarga | null>(null);

  const descargar = async (formato: FormatoDescarga) => {
    if (descargando) return; // evita el doble clic
    setDescargando(formato);
    try {
      const respuesta = await pedirConSesion(DESCARGAS[formato].ruta);
      if (!respuesta.ok) return avisar({ titulo: 'No se ha descargado', texto: await mensajeDe(respuesta, 'Inténtalo de nuevo en un momento.') });
      if (!esDescargaValida(formato, respuesta.headers.get('Content-Type'))) {
        return avisar({ titulo: 'No se ha descargado', texto: 'Ha llegado algo raro. Inténtalo de nuevo en un momento.' });
      }
      const nombre = nombreDescarga(formato);
      guardarArchivo(await respuesta.blob(), nombre);
      avisar({ titulo: formato === 'json' ? 'Exportado a JSON' : 'Exportado a CSV', texto: `Ya tienes ${nombre} en tus descargas.` });
    } catch {
      avisar({ titulo: 'Sin conexión', texto: 'No se pudo conectar con el servidor.' });
    } finally {
      setDescargando(null);
    }
  };

  return (
    <CajaAjustes titulo="Copia de seguridad y datos">
      <div className="flex flex-wrap gap-2.5">
        <button type="button" className={boton} onClick={() => descargar('json')} disabled={descargando !== null}>
          {descargando === 'json' ? 'Preparando…' : 'Exportar JSON'}
        </button>
        <button type="button" className={boton} onClick={() => descargar('csv')} disabled={descargando !== null}>
          {descargando === 'csv' ? 'Preparando…' : 'Exportar CSV'}
        </button>
      </div>
    </CajaAjustes>
  );
}

export default TarjetaDatos;
