// pantallas/ajustes/TarjetaHorario.tsx
// La tarjeta «Tu horario» de Ajustes (Fase 10). Diseño elegido (idea A, prototipo v220): «la regla con subrayador».
//  - Una regla de 24 horas, como la del estuche. Tu día va «subrayado» con el mismo rotulador que los bloques
//    de la libreta de Mi día.
//  - Dos pinzas: arrastrándolas (con el dedo o el ratón) dices cuándo empieza y cuándo acaba tu día, de hora en hora.
//    Si pulsas en la regla, va hacia allí la pinza más cercana. Con el teclado: Tab hasta una pinza y las flechas.
//  - Debajo: «Día completo» (de 0 a 24 h) y cuánto dura tu día («Tu día · 14 h»).
// Mientras arrastras solo se mueve en la pantalla; al soltar se guarda UNA vez en tu cuenta (useAjustes → PATCH /api/ajustes).
// Las mismas reglas que el servidor: horas en punto y al menos 2 horas de día.
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { DatosAviso } from '../../componentes/base/AvisoFlotante';
import CajaAjustes from './CajaAjustes';
import { useAjustes } from '../../marco/useAjustes';
import { moverHora, textoFinDia, type Horas } from '../../utils/horario';

const HORA = 60;
const FIN_DEL_DIA = 24 * HORA;
const HORAS = Array.from({ length: 25 }, (_, h) => h); // las rayitas de la regla: de 0 a 24
const pct = (minutos: number) => (minutos / FIN_DEL_DIA) * 100;
// La etiqueta de la hora no se sale de la tarjeta en los extremos de la regla
const desplazar = (minutos: number) => (pct(minutos) < 7 ? '-12%' : pct(minutos) > 93 ? '-88%' : '-50%');

function TarjetaHorario({ avisar }: { avisar: (aviso: DatosAviso) => void }) {
  const { ajustes, cargados, cambiar } = useAjustes();
  const completo = ajustes.dia_completo;
  const guardadas: Horas = { ini: ajustes.dia_inicio, fin: ajustes.dia_fin };
  // Mientras arrastras, las horas que se ven (aún sin guardar)
  const [arrastre, setArrastre] = useState<Horas | null>(null);
  const regla = useRef<HTMLDivElement>(null);
  const cual = useRef<'ini' | 'fin'>('ini');

  const horas = arrastre ?? guardadas;
  const desde = completo ? 0 : horas.ini; // con «Día completo» se ve de 0 a 24 h (tus horas se guardan igual)
  const hasta = completo ? FIN_DEL_DIA : horas.fin;
  const sePuede = cargados && !completo;

  const guardar = async (cambio: { dia_inicio?: number; dia_fin?: number; dia_completo?: boolean }) => {
    const ok = await cambiar(cambio);
    if (!ok) return avisar({ titulo: 'No se pudo guardar', texto: 'Revisa la conexión e inténtalo de nuevo.' });
    const c = cambio.dia_completo ?? completo;
    const a = cambio.dia_inicio ?? guardadas.ini;
    const b = cambio.dia_fin ?? guardadas.fin;
    avisar({
      titulo: 'Horario guardado',
      texto: c ? 'Tu día va de 0:00 a 24:00. Mi día y «Reorganizar» usan el día entero.' : `Tu día va de ${textoFinDia(a)} a ${textoFinDia(b)}.`,
    });
  };
  // Se mandan las dos horas juntas: así el servidor comprueba el día entero (al menos 2 horas)
  const guardarHoras = (h: Horas) => {
    if (h.ini !== guardadas.ini || h.fin !== guardadas.fin) guardar({ dia_inicio: h.ini, dia_fin: h.fin });
  };

  // ---- Con el dedo o el ratón ----
  const minutoEn = (x: number) => {
    const caja = regla.current!.getBoundingClientRect();
    return ((x - caja.left) / caja.width) * FIN_DEL_DIA;
  };
  const alBajar = (e: PointerEvent<HTMLDivElement>) => {
    if (!sePuede || e.button !== 0) return;
    e.preventDefault();
    const m = minutoEn(e.clientX);
    // La pinza más cercana (si pulsas antes del principio, siempre la de empezar)
    cual.current = m < guardadas.ini || Math.abs(m - guardadas.ini) < Math.abs(m - guardadas.fin) ? 'ini' : 'fin';
    e.currentTarget.setPointerCapture(e.pointerId); // sigue el dedo aunque salga de la regla
    setArrastre(moverHora(guardadas, cual.current, m));
  };
  const alMover = (e: PointerEvent<HTMLDivElement>) => {
    if (!arrastre) return;
    const nuevo = moverHora(arrastre, cual.current, minutoEn(e.clientX));
    if (nuevo.ini !== arrastre.ini || nuevo.fin !== arrastre.fin) setArrastre(nuevo);
  };
  const alSoltar = () => {
    if (!arrastre) return;
    guardarHoras(arrastre);
    setArrastre(null);
  };

  // ---- Con el teclado: flechas, de hora en hora ----
  const alTeclear = (e: KeyboardEvent, pinza: 'ini' | 'fin') => {
    const paso = { ArrowLeft: -HORA, ArrowDown: -HORA, ArrowRight: HORA, ArrowUp: HORA }[e.key];
    if (!sePuede || !paso) return;
    e.preventDefault();
    guardarHoras(moverHora(guardadas, pinza, guardadas[pinza] + paso));
  };

  const pinza = (p: 'ini' | 'fin', minutos: number) => (
    <div
      role="slider"
      tabIndex={sePuede ? 0 : -1}
      aria-label={p === 'ini' ? 'Tu día empieza a las' : 'Tu día acaba a las'}
      aria-valuemin={0}
      aria-valuemax={24}
      aria-valuenow={minutos / HORA}
      aria-valuetext={textoFinDia(minutos)}
      aria-disabled={!sePuede}
      onKeyDown={(e) => alTeclear(e, p)}
      className={'horario-pinza group absolute top-0 h-[92px] w-0 outline-none ' + (sePuede ? 'cursor-ew-resize' : 'opacity-45')}
      style={{ left: `${pct(minutos)}%` }}
    >
      <span
        className="absolute -top-2 left-0 rounded-lg border border-tachit-acento-borde bg-white px-2 py-0.5 text-[15px] font-extrabold whitespace-nowrap text-tachit-acento-fuerte tabular-nums"
        style={{ transform: `translateX(${desplazar(minutos)})` }}
      >
        {textoFinDia(minutos)}
      </span>
      <span className="absolute top-4 -left-[9px] h-[60px] w-[18px] rounded-[9px] border-2 border-tachit-acento-fuerte bg-white shadow-[0_2px_6px_rgba(27,37,89,0.18)] group-focus-visible:outline-3 group-focus-visible:outline-offset-2 group-focus-visible:outline-tachit-acento-borde" />
    </div>
  );

  return (
    <CajaAjustes titulo="Tu horario" subtitulo="Mi día, «Reorganizar» y «¿Te cabe lo de hoy?» usan estas horas." subtituloEnMovil className="lg:col-span-2">
      {/* La regla: touch-none para que, al arrastrar con el dedo, no se mueva la página */}
      <div
        ref={regla}
        onPointerDown={alBajar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
        className={'relative mx-3 mt-[22px] h-[92px] touch-none select-none ' + (sePuede ? 'cursor-pointer' : '')}
      >
        <div
          aria-hidden="true"
          className="absolute top-6 right-0 left-0 h-11 overflow-hidden rounded-[10px] border border-[#dde3ea] bg-[linear-gradient(180deg,#fbfcfe,#f1f4f9)] shadow-[inset_0_-2px_0_#e7ecf2]"
        >
          {/* El subrayado de tu día (el mismo rotulador que la libreta de Mi día) */}
          <span
            className={'absolute top-2 h-7 bg-tachit-acento-borde ' + (completo ? 'opacity-45' : 'opacity-75')}
            style={{ left: `${pct(desde)}%`, width: `${pct(hasta) - pct(desde)}%`, borderRadius: '6px 10px 7px 11px / 9px 6px 11px 7px' }} // bordes un poco irregulares, como un rotulador
          />
          {HORAS.map((h) => (
            <span
              key={h}
              className={'absolute top-0 ' + (h % 6 ? 'h-3 w-px bg-[#b9c4d1]' : 'h-5 w-[1.5px] bg-[#8193a5]')}
              style={{ left: `${(h / 24) * 100}%` }}
            />
          ))}
          {[0, 6, 12, 18, 24].map((h) => (
            <span
              key={h}
              className="absolute top-6 text-[10.5px] font-bold whitespace-nowrap text-[#8193a5]"
              style={{ left: `${(h / 24) * 100}%`, transform: h === 0 ? 'translateX(4px)' : h === 24 ? 'translateX(calc(-100% - 4px))' : 'translateX(-50%)' }}
            >
              {h === 0 ? '0 h' : h === 24 ? '24 h' : h}
            </span>
          ))}
        </div>
        {pinza('ini', desde)}
        {pinza('fin', hasta)}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          aria-pressed={completo}
          disabled={!cargados}
          onClick={() => guardar({ dia_completo: !completo })}
          className={
            'inline-flex h-[34px] cursor-pointer items-center gap-2 rounded-full border py-0 pr-[13px] pl-1.5 font-jakarta text-[13px] font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte disabled:cursor-default disabled:opacity-60 ' +
            (completo ? 'border-tachit-acento-borde bg-tachit-acento-suave text-tachit-acento-fuerte' : 'border-[#e3e8ef] bg-white text-[#33475b]')
          }
        >
          <span
            aria-hidden="true"
            className={
              'flex h-5 w-5 items-center justify-center rounded-full border-2 text-[11px] text-white ' +
              (completo ? 'border-tachit-acento-fuerte bg-tachit-acento-fuerte' : 'border-[#cfd8e3]')
            }
          >
            {completo ? '✓' : ''}
          </span>
          Día completo · de noche o a turnos
        </button>
        <span className="grow" />
        <span className="inline-flex h-[30px] items-center rounded-full bg-tachit-acento-suave px-3 text-[13px] font-extrabold text-tachit-acento-fuerte">
          Tu día · {Math.round((hasta - desde) / HORA)} h
        </span>
      </div>
    </CajaAjustes>
  );
}

export default TarjetaHorario;
