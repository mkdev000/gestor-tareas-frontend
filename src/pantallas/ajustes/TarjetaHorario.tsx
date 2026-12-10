// pantallas/ajustes/TarjetaHorario.tsx
// La tarjeta «Tu horario» de Ajustes (Fase 10, paso 10.4.2), igual que en el prototipo:
//  - «Tu día empieza a las − 8:00 +» y «y acaba a las − 22:00 +»: de hora en hora
//  - «Día completo» (de 0 a 24 h), para quien trabaja de noche o a turnos
//  - una barrita de 0 a 24 h que enseña qué parte del día es «tu día»
// Cada cambio se guarda al momento en tu cuenta (useAjustes → PATCH /api/ajustes). Mi día y Mi ritmo lo usan enseguida.
// Las mismas reglas que el servidor: horas en punto y al menos 2 horas de día (los botones que no se pueden usar, se apagan).
import type { DatosAviso } from '../../componentes/base/AvisoFlotante';
import Interruptor from '../../componentes/base/Interruptor';
import Panel from '../../componentes/base/Panel';
import { useAjustes } from '../../marco/useAjustes';
import { DIA_MINIMO, textoFinDia } from '../../utils/horario';

const HORA = 60;
const FIN_DEL_DIA = 24 * HORA;

function BotonPaso({ simbolo, etiqueta, activo, alPulsar }: { simbolo: string; etiqueta: string; activo: boolean; alPulsar: () => void }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      disabled={!activo}
      onClick={alPulsar}
      className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-[10px] border border-tachit-acento-borde bg-tachit-acento-claro font-jakarta text-[17px] font-extrabold text-tachit-acento-fuerte focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte disabled:cursor-default disabled:opacity-40"
    >
      {simbolo}
    </button>
  );
}

function TarjetaHorario({ avisar }: { avisar: (aviso: DatosAviso) => void }) {
  const { ajustes, cargados, cambiar } = useAjustes();
  const { dia_inicio: ini, dia_fin: fin, dia_completo: completo } = ajustes;
  // Con «Día completo», se enseña de 0 a 24 h (tus horas se guardan igual, para volver a ellas al quitarlo)
  const desde = completo ? 0 : ini;
  const hasta = completo ? FIN_DEL_DIA : fin;
  const sePuede = cargados && !completo;

  const guardar = async (cambio: { dia_inicio?: number; dia_fin?: number; dia_completo?: boolean }) => {
    const ok = await cambiar(cambio);
    if (!ok) return avisar({ titulo: 'No se pudo guardar', texto: 'Revisa la conexión e inténtalo de nuevo.' });
    const c = cambio.dia_completo ?? completo;
    const a = cambio.dia_inicio ?? ini;
    const b = cambio.dia_fin ?? fin;
    avisar({
      titulo: 'Horario guardado',
      texto: c ? 'Tu día va de 0:00 a 24:00. Mi día y «Reorganizar» usan el día entero.' : `Tu día va de ${textoFinDia(a)} a ${textoFinDia(b)}.`,
    });
  };

  // Se mandan las dos horas juntas: así el servidor comprueba el día entero (al menos 2 horas)
  const iniMenos = sePuede && ini - HORA >= 0;
  const iniMas = sePuede && ini + HORA <= fin - DIA_MINIMO;
  const finMenos = sePuede && fin - HORA >= ini + DIA_MINIMO;
  const finMas = sePuede && fin + HORA <= FIN_DEL_DIA;

  const hora = 'min-w-[70px] text-center text-[17px] font-extrabold tabular-nums ' + (completo ? 'text-[#9aa7b5]' : 'text-tachit-acento-fuerte');

  return (
    <Panel titulo="Tu horario" subtitulo="Mi día, «Reorganizar» y «¿Te cabe lo de hoy?» usan estas horas." className="lg:col-span-2">
      <div className="flex flex-wrap items-center gap-[18px]">
        <div className="flex items-center gap-2">
          <span className="text-sm text-[#5b6b7c]">Tu día empieza a las</span>
          <BotonPaso
            simbolo="−"
            etiqueta="Tu día empieza a las · una hora antes"
            activo={iniMenos}
            alPulsar={() => guardar({ dia_inicio: ini - HORA, dia_fin: fin })}
          />
          <span aria-live="polite" className={hora}>
            {textoFinDia(desde)}
          </span>
          <BotonPaso
            simbolo="+"
            etiqueta="Tu día empieza a las · una hora después"
            activo={iniMas}
            alPulsar={() => guardar({ dia_inicio: ini + HORA, dia_fin: fin })}
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-[#5b6b7c]">y acaba a las</span>
          <BotonPaso
            simbolo="−"
            etiqueta="y acaba a las · una hora antes"
            activo={finMenos}
            alPulsar={() => guardar({ dia_inicio: ini, dia_fin: fin - HORA })}
          />
          <span aria-live="polite" className={hora}>
            {textoFinDia(hasta)}
          </span>
          <BotonPaso
            simbolo="+"
            etiqueta="y acaba a las · una hora después"
            activo={finMas}
            alPulsar={() => guardar({ dia_inicio: ini, dia_fin: fin + HORA })}
          />
        </div>
        <div className="grow" />
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[15px] font-bold">Día completo</div>
            <div className="text-xs text-[#5b6b7c]">De 0 a 24 h, si trabajas de noche o a turnos</div>
          </div>
          <Interruptor activo={completo} alCambiar={(nuevo) => guardar({ dia_completo: nuevo })} etiqueta="Día completo" desactivado={!cargados} />
        </div>
      </div>

      {/* Tu día dentro de las 24 horas */}
      <div className="relative h-2.5 rounded-full bg-[#eef2f6]" aria-hidden="true">
        <span
          className="absolute top-0 bottom-0 rounded-full bg-tachit-acento-borde"
          style={{ left: `${(desde / FIN_DEL_DIA) * 100}%`, width: `${((hasta - desde) / FIN_DEL_DIA) * 100}%` }}
        />
      </div>
      <div aria-hidden="true" className="-mt-2 flex justify-between text-[11px] text-[#8193a5]">
        <span>0 h</span>
        <span>6</span>
        <span>12</span>
        <span>18</span>
        <span>24 h</span>
      </div>
    </Panel>
  );
}

export default TarjetaHorario;
