// pantallas/ritmo/useRitmo.ts
// Pide tu historial a GET /api/ritmo (paso 9.2) y lo deja listo para Mi ritmo (paso 9.4).
//  - Pide las últimas 9 semanas (lo que necesitan la racha, el mapa de energía y la semana de arriba).
//  - Lo que llega se revisa con leerHistorial (nunca se usa sin mirarlo).
//  - Si alguna pantalla toca el "timbre" de las tareas (al tachar, crear o borrar), se vuelve a pedir.
// Paso 9.9: se pide UNA sola vez, en el marco (MarcoApp, con useCargarRitmo), y se comparte con un contexto de React:
// el menú del móvil, Tareas, Mi día y Mi ritmo leen lo mismo con useRitmo() (y useRacha() para la racha).
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { pedirConSesion } from '../../utils/sesion';
import { alCambiarTareas } from '../../utils/avisosTareas';
import { hoyISO, sumarDias } from '../../utils/dias';
import { leerHistorial, rachaAmable, tachadasDe, type HistorialRitmo } from './ritmo';

export interface EstadoRitmo {
  historial: HistorialRitmo | null; // null mientras llega (o si falla)
  error: string;
}

// La «mochila» que comparte el marco con todas las pantallas
export const ContextoRitmo = createContext<EstadoRitmo | null>(null);

const DIAS_DE_HISTORIAL = 62;

// Lo usa SOLO el marco: pide el historial y lo vuelve a pedir con el timbre
export function useCargarRitmo(): EstadoRitmo {
  const [historial, setHistorial] = useState<HistorialRitmo | null>(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  // El timbre: cuando cambian las tareas, se vuelve a pedir el historial
  useEffect(() => alCambiarTareas(() => setVersion((v) => v + 1)), []);

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      try {
        const hoy = hoyISO();
        // Las fechas van en la URL; URLSearchParams las escribe bien (sin trucos con el texto)
        const consulta = new URLSearchParams({ desde: sumarDias(hoy, -DIAS_DE_HISTORIAL), hasta: hoy });
        const respuesta = await pedirConSesion(`/api/ritmo?${consulta}`);
        // 401: la sesión ha caducado del todo (el portero, RutaProtegida, ya nos lleva a "Entrar")
        if (!activo || respuesta.status === 401) return;
        if (!respuesta.ok) throw new Error();
        const leido = leerHistorial(await respuesta.json().catch(() => null));
        if (!leido) throw new Error();
        if (!activo) return;
        setHistorial(leido);
        setError('');
      } catch {
        if (activo) setError('No se pudo cargar tu ritmo. Revisa la conexión e inténtalo de nuevo.');
      }
    };
    cargar();
    // Si sales de la pantalla antes de que llegue la respuesta, no se toca nada
    return () => {
      activo = false;
    };
  }, [version]);

  return useMemo(() => ({ historial, error }), [historial, error]);
}

// Lo usan las pantallas: el historial que ya ha pedido el marco
export function useRitmo(): EstadoRitmo {
  const ritmo = useContext(ContextoRitmo);
  if (!ritmo) throw new Error('useRitmo solo funciona dentro del marco de la app (MarcoApp)');
  return ritmo;
}

// La racha amable (la misma de Mi ritmo) y los días en que tachaste algo. null mientras llega el historial
export function useRacha() {
  const { historial } = useRitmo();
  return useMemo(() => {
    if (!historial) return null;
    const tachadas = tachadasDe(historial.eventos);
    return { racha: rachaAmable(tachadas, hoyISO()), dias: new Set(tachadas.map((t) => t.dia)) };
  }, [historial]);
}
