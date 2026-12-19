// pantallas/ajustes/CabeceraAjustesMovil.tsx
// Lo de arriba de Ajustes en el móvil (Fase 10, paso 10.5), como en el prototipo móvil:
//  - Tú: tu inicial, tu nombre y con qué cuenta entras (Google o email y contraseña).
//  - Una fila que lleva a Mi ritmo, con tu racha y cuántas tareas has tachado hoy.
// La racha sale del historial que ya pide el marco (useRitmo): aquí no se hace ninguna petición nueva.
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAjustes } from '../../marco/useAjustes';
import { useCuenta } from '../../marco/useCuenta';
import { hoyISO } from '../../utils/dias';
import { rachaAmable, tachadasDe } from '../ritmo/ritmo';
import { useRitmo } from '../ritmo/useRitmo';
import { inicialDe, textoRitmoMovil } from './cuenta';

function CabeceraAjustesMovil() {
  const navigate = useNavigate();
  const { ajustes } = useAjustes();
  const { nombre: nombreGuardado, metodo } = useCuenta();
  const { historial } = useRitmo();
  const nombre = ajustes.nombre || nombreGuardado;

  const ritmo = useMemo(() => {
    if (!historial) return null;
    const hoy = hoyISO();
    const tachadas = tachadasDe(historial.eventos);
    return textoRitmoMovil(rachaAmable(tachadas, hoy).dias, tachadas.filter((t) => t.dia === hoy).length);
  }, [historial]);

  return (
    <>
      <div className="flex items-center gap-3.5">
        <span
          aria-hidden="true"
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#7c5cd6] text-[24px] font-extrabold text-white shadow-[0_0_0_2px_#ffffff,0_0_0_4px_color-mix(in_srgb,var(--tachit-acento)_60%,transparent)]"
        >
          {inicialDe(nombre)}
        </span>
        <div className="min-w-0">
          <div className="truncate text-[24px] font-extrabold tracking-[-0.6px]">{nombre}</div>
          <div className="text-[13px] text-[#5b6b7c]">{metodo === 'google' ? 'Cuenta de Google' : 'Cuenta con email y contraseña'}</div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => navigate('/ritmo')}
        className="flex cursor-pointer items-center gap-3.5 rounded-[20px] border border-[#e3e8ef] bg-white p-4 text-left font-jakarta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte"
      >
        <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#e7f5ee] text-[#17804f]">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12h4l3-8 4 16 3-8h4" />
          </svg>
        </span>
        <span className="min-w-0 grow">
          <span className="block text-[16px] font-extrabold text-[#0f1f2e]">Mi ritmo</span>
          <span className="block text-[12px] text-[#5b6b7c]">{ritmo ?? 'Tu racha y tus semanas'}</span>
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#9aa7b5"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>
    </>
  );
}

export default CabeceraAjustesMovil;
