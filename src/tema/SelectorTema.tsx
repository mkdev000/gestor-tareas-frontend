// tema/SelectorTema.tsx
// La tarjeta "Tema" de Ajustes, igual que en el prototipo: 4 miniaturas de la app, una por tema.
// Truco: cada miniatura lleva su propio data-tema, así sus colores salen de index.css
// (las variables --tachit-...) y no hay que repetir ningún color aquí.
// Paso 10.4 (idea A elegida, prototipo v223): «la bandeja de muestras», como las muestras de pintura de una tienda:
//  - arriba, el tema que llevas en grande con su descripción, y sus colores en tres gotitas
//  - las 4 miniaturas (iguales que antes) en una bandeja hundida; la elegida sube un poco
//  - la esquina de la tarjeta se tiñe suavemente del tema (con las variables del tema activo, que cambian al momento)
import { useCallback, useState } from 'react';
import { useTema } from './contextoTema';
import { TEMAS, nombreDelTema, type ClaveTema } from './temas';
import AvisoFlotante, { type DatosAviso } from '../componentes/base/AvisoFlotante';

function SelectorTema() {
  const { tema, cambiarTema } = useTema();
  const [aviso, setAviso] = useState<DatosAviso | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);
  const actual = TEMAS.find((t) => t.clave === tema) ?? TEMAS[0];

  const elegir = async (clave: ClaveTema) => {
    if (clave === tema) return;
    const nombre = nombreDelTema(clave);
    setAviso({ titulo: `Tema ${nombre} aplicado`, texto: 'Se ha cambiado al instante en toda la app.' });
    const guardado = await cambiarTema(clave);
    if (!guardado) {
      setAviso({ titulo: `Tema ${nombre} aplicado en este dispositivo`, texto: 'No se ha podido guardar en tu cuenta. Inténtalo más tarde.' });
    }
  };

  return (
    <section
      aria-labelledby="ajustes-tema"
      className="flex flex-col gap-4 rounded-[20px] border border-[#e3e8ef] p-[22px] transition-[background] duration-300"
      style={{ background: 'radial-gradient(120% 90% at 0% 0%, var(--tachit-acento-suave) 0%, rgba(255,255,255,0) 60%), #ffffff' }}
    >
      <div className="flex flex-wrap items-end gap-3.5">
        <div>
          <h2 id="ajustes-tema" className="text-xs font-extrabold tracking-[1.3px] text-tachit-acento-fuerte">
            TEMA
          </h2>
          <p className="text-[28px] leading-[1.05] font-extrabold tracking-[-0.8px] text-[#0f1f2e]">{actual.nombre}</p>
          <p className="mt-1 text-[13px] font-semibold text-[#5b6b7c]">{actual.descripcion}</p>
        </div>
        {/* Los colores del tema en tres gotitas: el claro, el principal y el fuerte */}
        <div aria-hidden="true" className="ml-auto flex gap-1.5">
          {['bg-tachit-panel', 'bg-tachit-acento', 'bg-tachit-acento-fuerte'].map((color) => (
            <span key={color} className={`block h-[34px] w-[22px] rounded-[6px_6px_11px_11px] shadow-[inset_0_-2px_0_rgba(0,0,0,0.08)] ${color}`} />
          ))}
        </div>
      </div>

      {/* La bandeja hundida donde van las miniaturas */}
      <div className="rounded-2xl bg-[#f4f6f9] p-3 shadow-[inset_0_2px_6px_rgba(15,31,46,0.07)]">
        <div role="group" aria-label="Elige el tema" className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5">
          {TEMAS.map((opcion) => {
            const elegido = opcion.clave === tema;
            return (
              <button
                key={opcion.clave}
                type="button"
                data-tema={opcion.clave}
                aria-pressed={elegido}
                onClick={() => elegir(opcion.clave)}
                className={
                  'flex cursor-pointer flex-col gap-2 rounded-2xl border-0 bg-white p-2 text-left font-jakarta transition-[transform,box-shadow] duration-150 ' +
                  (elegido ? '-translate-y-1 shadow-[0_0_0_2px_var(--tachit-acento),0_8px_20px_rgba(10,30,47,0.12)]' : 'shadow-[0_0_0_1px_#e3e8ef]')
                }
              >
                {/* Miniatura de la app: barra lateral a la izquierda y contenido a la derecha */}
                <span aria-hidden="true" className="flex h-[72px] overflow-hidden rounded-[10px] bg-[#f4f6f9]">
                  <span className="flex w-[22px] shrink-0 flex-col items-center gap-[5px] bg-[linear-gradient(180deg,var(--tachit-panel),var(--tachit-panel-activo))] pt-2">
                    <span className="h-2 w-2 rounded-[3px] bg-tachit-acento" />
                    <span className="h-2 w-2 rounded-[3px] bg-white/25" />
                    <span className="h-2 w-2 rounded-[3px] bg-white/25" />
                  </span>
                  <span className="flex grow flex-col gap-1.5 px-2 py-[9px]">
                    <span className="h-[9px] w-[70%] rounded bg-tachit-acento" />
                    <span className="h-1.5 w-[90%] rounded-[3px] bg-[#dde3ea]" />
                    <span className="h-1.5 w-[64%] rounded-[3px] bg-[#dde3ea]" />
                    <span className="h-3.5 w-[42%] rounded-full bg-tachit-panel" />
                  </span>
                </span>

                <span className="flex items-center gap-[7px] px-0.5">
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-tachit-acento" />
                  <span className="text-sm font-extrabold text-[#0f1f2e]">{opcion.nombre}</span>
                  <span aria-hidden="true" className={'ml-auto text-[13px] font-extrabold ' + (elegido ? 'text-tachit-acento' : 'text-transparent')}>
                    ✓
                  </span>
                </span>
                <span className="-mt-[5px] truncate px-0.5 text-[11px] text-[#5b6b7c]">{opcion.descripcion}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-[12.5px] text-[#5b6b7c]">El tema se guarda en tu cuenta y se aplica en la web y en el móvil.</p>

      {aviso && <AvisoFlotante aviso={aviso} alCerrar={cerrarAviso} />}
    </section>
  );
}

export default SelectorTema;
