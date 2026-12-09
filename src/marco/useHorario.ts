// marco/useHorario.ts
// Tu horario (Fase 10, paso 10.3), para cualquier pantalla: useHorario().
// Paso 10.4.1: ya no lo pide por su cuenta; sale de tus ajustes (marco/useAjustes.ts), que se piden una sola vez.
// horarioDeAjustes lo comprueba: si algo no cuadra, o mientras llega, es el de siempre (8:00–22:00).
import { useMemo } from 'react';
import { useAjustes } from './useAjustes';
import { horarioDeAjustes, type Horario } from '../utils/horario';

export function useHorario(): Horario {
  const { ajustes } = useAjustes();
  const { dia_inicio, dia_fin, dia_completo } = ajustes;
  return useMemo(() => horarioDeAjustes({ dia_inicio, dia_fin, dia_completo }), [dia_inicio, dia_fin, dia_completo]);
}
