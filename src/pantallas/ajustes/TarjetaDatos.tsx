// pantallas/ajustes/TarjetaDatos.tsx
// La tarjeta «Copia de seguridad y datos» de Ajustes (Fase 10, paso 10.4.5): descargar todo lo tuyo cuando quieras.
//  - «Exportar JSON»: todo (tus ajustes, tareas, subtareas, categorías e historial) → GET /api/datos/exportar/json
//  - «Exportar CSV»: tus tareas, una por fila, para abrir en Excel → GET /api/datos/exportar/csv
// Diseño (paso 10.7, «idea A» del prototipo v235): una ficha por archivo, con un dibujito de archivo de esquina doblada
// en el color de tu tema, qué lleva cada uno y su botón; abajo, que en ninguno va tu contraseña.
// En la web las fichas van arriba y la frase del candado abajo del todo (la caja es tan alta como «Cuenta y seguridad»);
// en el móvil el botón va debajo del texto, a todo el ancho.
// La copia automática en Google Drive del prototipo llega en la fase 11 (Google): irá encima de las fichas.
// Cómo se descarga: la petición va con tu pase (pedirConSesion), el archivo llega como un «blob» (un trozo de datos en memoria),
// se crea un enlace temporal a ese blob, se «pulsa» solo y se borra enseguida (URL.revokeObjectURL).
import { useState } from 'react';
import { useEsWeb } from '../../utils/useEsWeb';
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

// Una ficha por archivo: qué es y qué lleva (lo mismo que dice la pregunta frecuente «¿Qué lleva cada archivo al exportar?»)
const FICHAS: { formato: FormatoDescarga; etiqueta: string; titulo: string; texto: string }[] = [
  { formato: 'json', etiqueta: 'JSON', titulo: 'Todo lo tuyo', texto: 'Tu cuenta, ajustes, categorías, tareas e historial. Tu copia completa.' },
  { formato: 'csv', etiqueta: 'CSV', titulo: 'Solo tus tareas', texto: 'Una por fila, para abrirlas en Excel o Google Sheets.' },
];

function TarjetaDatos({ avisar }: { avisar: (aviso: DatosAviso) => void }) {
  const esWeb = useEsWeb();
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
    <CajaAjustes titulo="Copia de seguridad y datos" subtitulo="Descarga lo tuyo cuando quieras.">
      <div className="flex grow flex-col justify-between gap-3">
        <div className="flex flex-col gap-3">
          {FICHAS.map((f) => (
            <div key={f.formato} className={'flex flex-wrap items-center gap-3.5 rounded-2xl border border-[#e3e8ef] bg-white/80 ' + (esWeb ? 'p-4' : 'p-3.5')}>
              <span
                aria-hidden="true"
                className="relative flex h-[52px] w-[42px] shrink-0 items-end justify-center rounded-[8px] rounded-tr-[16px] border-2 border-tachit-acento bg-tachit-acento-suave pb-1.5 text-[10px] font-extrabold tracking-[0.5px] text-tachit-acento-fuerte"
              >
                <span className="absolute top-[-2px] right-[-2px] h-[14px] w-[14px] rounded-bl-[6px] border-b-2 border-l-2 border-tachit-acento bg-white" />
                {f.etiqueta}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[15px] font-bold text-[#0f1f2e]">{f.titulo}</span>
                <span className="text-[13px] leading-snug text-[#5b6b7c]">{f.texto}</span>
              </span>
              <button type="button" className={boton + (esWeb ? ' shrink-0' : ' w-full')} onClick={() => descargar(f.formato)} disabled={descargando !== null}>
                {descargando === f.formato ? 'Preparando…' : 'Exportar ' + f.etiqueta}
              </button>
            </div>
          ))}
        </div>
        <p className="flex items-center gap-2 px-1 text-[12px] text-[#5b6b7c]">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          En ninguno de los dos va tu contraseña.
        </p>
      </div>
    </CajaAjustes>
  );
}

export default TarjetaDatos;
