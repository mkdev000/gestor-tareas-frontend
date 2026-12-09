// pantallas/ritmo/useAjustesRitmo.ts
// Los dos interruptores de Mi ritmo (Fase 9, paso 9.5). Se guardan en tu cuenta (migración 008), así valen igual en la web y en el móvil:
//  - «Lo importante, a tu mejor hora» (Tu hora de tachar) → ajuste energia_al_reorganizar
//  - «Usar mis tiempos de verdad» (Lo que tardas de verdad) → ajuste corregir_tiempos
// Paso 10.4.1: ya no hace su propio GET /api/ajustes; lee y cambia tus ajustes compartidos (marco/useAjustes.ts).
// Así, si los cambias en Ajustes, Mi ritmo lo ve al momento (y al revés).
import { useAjustes } from '../../marco/useAjustes';

type Campo = 'energia_al_reorganizar' | 'corregir_tiempos';

export interface Interruptor {
  activo: boolean;
  disponible: boolean; // ya se sabe lo que tienes guardado y no se está guardando
  cambiar: (nuevo: boolean) => Promise<boolean>; // true si se ha guardado, false si no (para avisar)
}

export function useAjustesRitmo(): Record<'energia' | 'tiempos', Interruptor> {
  const { ajustes, cargados, guardando, cambiar } = useAjustes();
  const interruptor = (campo: Campo): Interruptor => ({
    activo: ajustes[campo],
    disponible: cargados && !guardando,
    cambiar: (nuevo) => cambiar({ [campo]: nuevo }),
  });
  return { energia: interruptor('energia_al_reorganizar'), tiempos: interruptor('corregir_tiempos') };
}
