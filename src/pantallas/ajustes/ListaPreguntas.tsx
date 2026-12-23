// pantallas/ajustes/ListaPreguntas.tsx
// La lista de preguntas frecuentes (Fase 10, paso 10.6), como en el prototipo:
// cada pregunta con su número (01, 02…); al tocarla se despliega la respuesta y la flechita gira.
// Solo hay una abierta a la vez (al abrir otra, se cierra la anterior); la primera sale abierta.
// La usan Ajustes en la web (en 2 columnas) y Menú → Ayuda en el móvil (en 1 columna).
// Accesible: cada pregunta es un botón con aria-expanded, y aria-controls apunta a su respuesta.
import { useId, useState } from 'react';
import { PREGUNTAS, numeroPregunta } from './preguntas';

interface Props {
  columnas: 1 | 2;
}

function ListaPreguntas({ columnas }: Props) {
  const [abierta, setAbierta] = useState(0); // -1 = ninguna
  const base = useId();

  return (
    <div className={columnas === 2 ? 'grid grid-cols-2 items-start gap-x-7' : 'flex flex-col'}>
      {PREGUNTAS.map(({ pregunta, respuesta }, i) => {
        const estaAbierta = abierta === i;
        const idRespuesta = `${base}-respuesta-${i}`;
        return (
          <div key={pregunta} className="border-b border-dashed border-[#dbe4ee]">
            <button
              type="button"
              onClick={() => setAbierta(estaAbierta ? -1 : i)}
              aria-expanded={estaAbierta}
              aria-controls={idRespuesta}
              className={
                'flex w-full cursor-pointer items-center gap-2 border-0 bg-transparent px-0.5 text-left font-[inherit] ' +
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte ' +
                (columnas === 2 ? 'py-3.5' : 'py-4')
              }
            >
              <span className={'w-7 shrink-0 text-[12px] font-extrabold ' + (estaAbierta ? 'text-tachit-acento-fuerte' : 'text-[#9aa7b5]')}>
                {numeroPregunta(i)}
              </span>
              <span className="grow text-[15px] leading-[1.35] font-bold text-[#0f1f2e]">{pregunta}</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#5b6b7c"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={'shrink-0 transition-transform duration-200 motion-reduce:transition-none ' + (estaAbierta ? 'rotate-180' : '')}
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div
              id={idRespuesta}
              hidden={!estaAbierta}
              className={'pr-1.5 pl-[38px] text-[14px] leading-[1.55] text-[#33475b] ' + (columnas === 2 ? 'pb-3.5' : 'pb-4')}
            >
              {respuesta}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ListaPreguntas;
