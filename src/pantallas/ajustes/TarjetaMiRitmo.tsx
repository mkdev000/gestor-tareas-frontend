// pantallas/ajustes/TarjetaMiRitmo.tsx
// La tarjeta «Mi ritmo» de Ajustes (Fase 10, paso 10.4.2), igual que en el prototipo.
// Son los MISMOS dos interruptores que hay en la pantalla Mi ritmo (useAjustesRitmo): si cambias uno aquí,
// allí sale cambiado, y al revés (los dos leen tus ajustes compartidos, paso 10.4.1).
import type { DatosAviso } from '../../componentes/base/AvisoFlotante';
import Interruptor from '../../componentes/base/Interruptor';
import CajaAjustes from './CajaAjustes';
import { useAjustesRitmo, type Interruptor as DatosInterruptor } from '../ritmo/useAjustesRitmo';

interface Fila {
  titulo: string;
  texto: string;
  interruptor: DatosInterruptor;
  avisoSi: DatosAviso; // al encenderlo
  avisoNo: DatosAviso; // al apagarlo
}

function TarjetaMiRitmo({ avisar }: { avisar: (aviso: DatosAviso) => void }) {
  const { energia, tiempos } = useAjustesRitmo();
  const filas: Fila[] = [
    {
      titulo: 'Lo importante, a tu mejor hora',
      texto: 'Al reorganizar tu día, lo de prioridad alta va a tu mejor rato.',
      interruptor: energia,
      avisoSi: { titulo: 'Lo importante, a tu mejor hora', texto: 'Al reorganizar tu día, tus tareas importantes irán a tu mejor rato.' },
      avisoNo: { titulo: 'Reorganizar como siempre', texto: 'Al reorganizar tu día, Tachit usará el primer hueco libre.' },
    },
    {
      titulo: 'Usar mis tiempos de verdad',
      texto: 'Las tareas nuevas sin duración, con lo que sueles tardar.',
      interruptor: tiempos,
      avisoSi: { titulo: 'Usar mis tiempos de verdad', texto: 'Las tareas nuevas sin duración se crearán con lo que sueles tardar.' },
      avisoNo: { titulo: 'Duración de siempre', texto: 'Las tareas nuevas sin duración vuelven a 30 min.' },
    },
  ];

  const alCambiar = async (fila: Fila, nuevo: boolean) => {
    const ok = await fila.interruptor.cambiar(nuevo);
    avisar(ok ? (nuevo ? fila.avisoSi : fila.avisoNo) : { titulo: 'No se pudo guardar', texto: 'Revisa la conexión e inténtalo de nuevo.' });
  };

  return (
    <CajaAjustes titulo="Mi ritmo" subtitulo="También están en Mi ritmo.">
      {filas.map((fila) => (
        <div key={fila.titulo} className="flex items-center gap-3">
          <div className="grow">
            <div className="text-[15px] font-bold">{fila.titulo}</div>
            <div className="text-[13px] text-[#5b6b7c]">{fila.texto}</div>
          </div>
          <Interruptor
            activo={fila.interruptor.activo}
            alCambiar={(nuevo) => alCambiar(fila, nuevo)}
            etiqueta={fila.titulo}
            desactivado={!fila.interruptor.disponible}
          />
        </div>
      ))}
    </CajaAjustes>
  );
}

export default TarjetaMiRitmo;
