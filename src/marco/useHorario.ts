// marco/useHorario.ts
// Tu horario (Fase 10, paso 10.3), compartido con todas las pantallas, como tu historial de Mi ritmo (useRitmo):
//  - useCargarHorario(): lo pide UNA vez a tu cuenta (GET /api/ajustes). Solo lo usa MarcoApp.
//  - ContextoHorario: MarcoApp lo «reparte» a todas las pantallas que van dentro.
//  - useHorario(): cualquier pantalla lo lee. Fuera del marco (o mientras llega) es el de siempre, de 8:00 a 22:00.
// En el paso 10.4 (Ajustes) se añadirá cómo cambiarlo desde la pantalla de Ajustes.
import { createContext, useContext, useEffect, useState } from 'react';
import { pedirConSesion } from '../utils/sesion';
import { HORARIO_POR_DEFECTO, horarioDeAjustes, type Horario } from '../utils/horario';

export const ContextoHorario = createContext<Horario>(HORARIO_POR_DEFECTO);

export const useHorario = () => useContext(ContextoHorario);

export function useCargarHorario(): Horario {
  const [horario, setHorario] = useState<Horario>(HORARIO_POR_DEFECTO);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const respuesta = await pedirConSesion('/api/ajustes');
        if (!respuesta.ok) return;
        const datos: unknown = await respuesta.json();
        // horarioDeAjustes comprueba lo que llega: si algo no cuadra, se queda el de siempre
        if (vivo) setHorario(horarioDeAjustes(datos));
      } catch {
        // Sin conexión: el de siempre, hasta que se pueda leer
      }
    })();
    return () => {
      vivo = false;
    };
  }, []);

  return horario;
}
