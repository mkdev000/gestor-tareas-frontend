// pantallas/ajustes/TarjetaCategorias.tsx
// La tarjeta «Tus categorías» de Ajustes (Fase 10, paso 10.4.3), igual que en el prototipo:
//  - paso 10.5 (idea A, «la cajita de etiquetas»): cada categoría es una pastilla de su color con «#Nombre» y cuántas
//    tareas tiene, de más a menos usadas. Si hay muchas (más de 8 en la web, 6 en el móvil), el resto queda en «+N más»
//  - al tocar una pastilla se marca con un aro y debajo se abre UN bocadillo: el nombre, los 6 colores,
//    Guardar / Cancelar y «Borrar» (con un «¿Seguro?»). Al tocarla otra vez, se cierra
//  - borrar una categoría NO borra sus tareas: solo se quedan sin esa categoría
// Habla con el servidor: PATCH /api/categorias/:id (nombre y/o color) y DELETE /api/categorias/:id.
// Después, useTareas vuelve a pedir tus tareas y toca el «timbre» para que la barra lateral se entere.
import { useState } from 'react';
import type { DatosAviso } from '../../componentes/base/AvisoFlotante';
import { pedirConSesion } from '../../utils/sesion';
import { useTareas } from '../useTareas';
import CajaAjustes from './CajaAjustes';
import { useEsWeb } from '../../utils/useEsWeb';
import { MAX_NOMBRE, PALETA, avisoBorrar, colorSeguro, limpiarNombre, nombreRepetido, pastillasVisibles, tareasDe, textoTareas } from './categorias';

interface Edicion {
  id: number;
  nombre: string;
  color: string;
  confirmando: boolean; // se está preguntando «¿Seguro?» antes de borrar
}

const boton =
  'h-9 cursor-pointer rounded-[10px] border border-[#dde3ea] bg-white px-3 font-jakarta text-[13px] font-bold whitespace-nowrap text-[#0f1f2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte disabled:cursor-default disabled:opacity-50';
const lleno =
  'h-[38px] cursor-pointer rounded-[10px] border-0 bg-tachit-acento-fuerte px-3.5 font-jakarta text-[13.5px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte disabled:opacity-50';
const rojo =
  'h-[38px] cursor-pointer rounded-[10px] border border-[#f3c9c0] bg-[#fff5f3] px-3.5 font-jakarta text-[13.5px] font-bold text-[#b42318] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b42318] disabled:opacity-50';

// Lee el mensaje de error del servidor (si no hay, uno general)
async function mensajeDe(respuesta: Response, porDefecto: string) {
  const datos: { mensaje?: unknown } = await respuesta.json().catch(() => ({}));
  return typeof datos.mensaje === 'string' ? datos.mensaje : porDefecto;
}

function TarjetaCategorias({ avisar }: { avisar: (aviso: DatosAviso) => void }) {
  const { tareas, categorias, cargadas, alCambiar } = useTareas();
  const [edicion, setEdicion] = useState<Edicion | null>(null);
  const [enviando, setEnviando] = useState(false); // evita el doble clic mientras se guarda o se borra
  const [todas, setTodas] = useState(false); // «+N más» pulsado: se ven todas las pastillas
  const limite = useEsWeb() ? 8 : 6;

  const abrir = (id: number) => {
    if (edicion?.id === id) return setEdicion(null);
    const c = categorias.find((x) => x.id === id);
    if (c) setEdicion({ id, nombre: c.nombre, color: colorSeguro(c.color), confirmando: false });
  };

  const guardar = async () => {
    if (!edicion || enviando) return;
    const original = categorias.find((c) => c.id === edicion.id);
    if (!original) return;
    const nombre = limpiarNombre(edicion.nombre);
    if (!nombre) return avisar({ titulo: 'Falta el nombre', texto: 'Escribe cómo se llama la categoría.' });
    if (nombreRepetido(categorias, edicion.id, nombre)) return avisar({ titulo: 'Ya existe', texto: `Ya tienes una categoría «${nombre}».` });
    // Solo se manda lo que ha cambiado
    const cambio: { nombre?: string; color?: string } = {};
    if (nombre !== original.nombre) cambio.nombre = nombre;
    if (edicion.color !== colorSeguro(original.color)) cambio.color = edicion.color;
    if (!cambio.nombre && !cambio.color) return setEdicion(null);

    setEnviando(true);
    try {
      const respuesta = await pedirConSesion(`/api/categorias/${edicion.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cambio),
      });
      if (!respuesta.ok) return avisar({ titulo: 'No se pudo guardar', texto: await mensajeDe(respuesta, 'Inténtalo de nuevo.') });
      setEdicion(null);
      avisar({ titulo: 'Categoría guardada', texto: `#${nombre}` });
      alCambiar();
    } catch {
      avisar({ titulo: 'No se pudo guardar', texto: 'Revisa la conexión e inténtalo de nuevo.' });
    } finally {
      setEnviando(false);
    }
  };

  const borrar = async () => {
    if (!edicion || enviando) return;
    const original = categorias.find((c) => c.id === edicion.id);
    if (!original) return;
    setEnviando(true);
    try {
      const respuesta = await pedirConSesion(`/api/categorias/${edicion.id}`, { method: 'DELETE' });
      if (!respuesta.ok) return avisar({ titulo: 'No se pudo borrar', texto: await mensajeDe(respuesta, 'Inténtalo de nuevo.') });
      setEdicion(null);
      avisar({ titulo: 'Categoría borrada', texto: `#${original.nombre} ya no existe; sus tareas siguen ahí, sin categoría.` });
      alCambiar();
    } catch {
      avisar({ titulo: 'No se pudo borrar', texto: 'Revisa la conexión e inténtalo de nuevo.' });
    } finally {
      setEnviando(false);
    }
  };

  const pastillas = pastillasVisibles(categorias, tareas, limite, todas, edicion?.id ?? null);
  const abiertaCat = edicion ? (categorias.find((c) => c.id === edicion.id) ?? null) : null;

  return (
    <CajaAjustes titulo="Tus categorías" subtitulo="Toca una para cambiarla">
      {cargadas && categorias.length === 0 && (
        <p className="text-[13px] text-[#5b6b7c]">Aún no tienes categorías. Se crean solas al escribir «#Algo» en una tarea.</p>
      )}
      {categorias.length > 0 && (
        <div className="flex flex-wrap gap-[7px]">
          {pastillas.visibles.map(({ categoria: c, n }) => {
            const abierta = edicion?.id === c.id;
            const color = colorSeguro(c.color);
            return (
              <button
                key={c.id}
                type="button"
                aria-expanded={abierta}
                aria-label={`#${c.nombre}, ${textoTareas(n)}. Toca para cambiarla`}
                onClick={() => abrir(c.id)}
                className="inline-flex h-[30px] max-w-full cursor-pointer items-center gap-1.5 rounded-full border px-[11px] font-jakarta text-[13px] font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte"
                style={{
                  color,
                  background: `color-mix(in srgb, ${color} 8%, #ffffff)`,
                  borderColor: `color-mix(in srgb, ${color} 30%, #ffffff)`,
                  boxShadow: abierta ? `0 0 0 2px #ffffff, 0 0 0 4px ${color}` : undefined,
                }}
              >
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
                {/* El nombre lo escribiste tú: React lo pone como texto, nunca como código */}
                <span className="truncate">#{c.nombre}</span>
                <span aria-hidden="true" className="font-semibold opacity-70">
                  {n}
                </span>
              </button>
            );
          })}
          {pastillas.hayMas && (
            <button
              type="button"
              onClick={() => setTodas(!todas)}
              className="h-[30px] cursor-pointer rounded-full border border-dashed border-[#c9d3df] bg-white px-3 font-jakarta text-[13px] font-bold text-[#5b6b7c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte"
            >
              {todas ? 'Ver menos' : `+${pastillas.escondidas} más`}
            </button>
          )}
        </div>
      )}

      {/* El bocadillo de la que estás cambiando */}
      {edicion && abiertaCat && (
        <div className="flex flex-col gap-2.5 rounded-[14px] border border-[#e3e8ef] bg-white p-3 shadow-[0_10px_24px_rgba(15,31,46,0.10)]">
          <input
            type="text"
            value={edicion.nombre}
            maxLength={MAX_NOMBRE + 1} // +1 por si escribes la «#» delante
            onChange={(e) => setEdicion({ ...edicion, nombre: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && guardar()}
            aria-label="Nombre de la categoría"
            className="h-[42px] w-full rounded-[10px] border border-[#cfd8e3] bg-white px-3 font-jakarta text-sm text-[#0f1f2e] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-tachit-acento-fuerte"
          />
          <div role="group" aria-label="Color" className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#5b6b7c]">Color</span>
            {PALETA.map((color, i) => (
              <button
                key={color}
                type="button"
                aria-pressed={edicion.color === color}
                aria-label={`Color ${i + 1}`}
                onClick={() => setEdicion({ ...edicion, color })}
                className="h-[26px] w-[26px] cursor-pointer rounded-full border-2 border-white p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte"
                style={{ background: color, boxShadow: edicion.color === color ? '0 0 0 2px #0f1f2e' : '0 0 0 1px #cfd8e3' }}
              />
            ))}
          </div>

          {edicion.confirmando ? (
            <div className="flex flex-col gap-2">
              <p role="alert" className="text-[13px] leading-normal text-[#33475b]">
                {avisoBorrar(abiertaCat.nombre, tareasDe(tareas, abiertaCat.id))}
              </p>
              <div className="flex gap-2">
                <button type="button" className={rojo} disabled={enviando} onClick={borrar}>
                  Sí, borrarla
                </button>
                <button type="button" className={boton} onClick={() => setEdicion({ ...edicion, confirmando: false })}>
                  No
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button type="button" className={lleno} disabled={enviando} onClick={guardar}>
                Guardar
              </button>
              <button type="button" className={boton} onClick={() => setEdicion(null)}>
                Cancelar
              </button>
              <span className="grow" />
              <button type="button" className={rojo} onClick={() => setEdicion({ ...edicion, confirmando: true })}>
                Borrar
              </button>
            </div>
          )}
        </div>
      )}
    </CajaAjustes>
  );
}

export default TarjetaCategorias;
