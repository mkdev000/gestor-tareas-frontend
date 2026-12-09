// marco/useAjustes.ts
// Tus ajustes (Fase 10, paso 10.4.1), en UN solo sitio para toda la app.
// Antes, cada pantalla los pedía por su cuenta (Tareas, Mi día y Mi ritmo hacían cada una su GET /api/ajustes,
// y el horario otro más). Ahora:
//  - useCargarAjustes(): los pide UNA vez al entrar (GET /api/ajustes). Solo lo usa MarcoApp.
//  - ContextoAjustes: MarcoApp los «reparte» a todas las pantallas (como tu historial de Mi ritmo).
//  - useAjustes(): cualquier pantalla los lee y los cambia con cambiar({ ... }).
// Al cambiar algo: se ve al momento y se manda PATCH /api/ajustes solo con lo que cambia. Los cambios se mandan en fila
// (uno detrás de otro); si alguno falla, se vuelve a leer lo que tienes guardado en tu cuenta, para no enseñar algo que no es.
// El tema va aparte (tema/ProveedorTema.tsx), porque se usa también en la pantalla de entrar.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { pedirConSesion } from '../utils/sesion';

export interface Ajustes {
  nombre: string;
  email: string;
  dia_inicio: number;
  dia_fin: number;
  dia_completo: boolean;
  energia_al_reorganizar: boolean;
  corregir_tiempos: boolean;
}

// Lo que se puede cambiar desde la app (nunca el email)
export type CambioAjustes = Partial<Omit<Ajustes, 'email'>>;

export interface EstadoAjustes {
  ajustes: Ajustes;
  cargados: boolean; // ya se sabe lo que tienes guardado (antes, son los de por defecto)
  guardando: boolean;
  cambiar: (cambio: CambioAjustes) => Promise<boolean>; // true si se ha guardado
}

export const AJUSTES_POR_DEFECTO: Ajustes = {
  nombre: '',
  email: '',
  dia_inicio: 8 * 60,
  dia_fin: 22 * 60,
  dia_completo: false,
  energia_al_reorganizar: false,
  corregir_tiempos: false,
};

// SEGURIDAD: lo que llega del servidor se revisa campo a campo; lo que no tiene la forma esperada se queda como por defecto.
// (El horario se revisa otra vez, con sus reglas, en utils/horario.ts antes de usarlo.)
export function leerAjustes(datos: unknown): Ajustes {
  const d = (typeof datos === 'object' && datos !== null ? datos : {}) as Record<string, unknown>;
  const texto = (v: unknown, max: number, porDefecto: string) => (typeof v === 'string' && v.length <= max ? v : porDefecto);
  const entero = (v: unknown, porDefecto: number) => (typeof v === 'number' && Number.isInteger(v) ? v : porDefecto);
  return {
    nombre: texto(d.nombre, 100, AJUSTES_POR_DEFECTO.nombre),
    email: texto(d.email, 254, AJUSTES_POR_DEFECTO.email),
    dia_inicio: entero(d.dia_inicio, AJUSTES_POR_DEFECTO.dia_inicio),
    dia_fin: entero(d.dia_fin, AJUSTES_POR_DEFECTO.dia_fin),
    dia_completo: d.dia_completo === true,
    energia_al_reorganizar: d.energia_al_reorganizar === true,
    corregir_tiempos: d.corregir_tiempos === true,
  };
}

const estadoInicial: EstadoAjustes = { ajustes: AJUSTES_POR_DEFECTO, cargados: false, guardando: false, cambiar: async () => false };
export const ContextoAjustes = createContext<EstadoAjustes>(estadoInicial);

export const useAjustes = () => useContext(ContextoAjustes);

export function useCargarAjustes(): EstadoAjustes {
  const [ajustes, setAjustes] = useState<Ajustes>(AJUSTES_POR_DEFECTO);
  const [cargados, setCargados] = useState(false);
  const [pendientes, setPendientes] = useState(0);
  const fila = useRef<Promise<unknown>>(Promise.resolve());
  const vivo = useRef(true);

  const leer = useCallback(async () => {
    try {
      const respuesta = await pedirConSesion('/api/ajustes');
      if (!respuesta.ok) return;
      const datos: unknown = await respuesta.json();
      if (vivo.current) {
        setAjustes(leerAjustes(datos));
        setCargados(true);
      }
    } catch {
      // Sin conexión: se quedan como están hasta que se puedan leer
    }
  }, []);

  useEffect(() => {
    vivo.current = true;
    (async () => {
      await leer(); // la primera vez, al entrar
    })();
    return () => {
      vivo.current = false;
    };
  }, [leer]);

  const cambiar = useCallback(
    async (cambio: CambioAjustes) => {
      setAjustes((a) => ({ ...a, ...cambio })); // se ve al momento
      setPendientes((n) => n + 1);
      const guardar = fila.current.then(() =>
        pedirConSesion('/api/ajustes', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cambio) }),
      );
      fila.current = guardar.catch(() => undefined); // aunque uno falle, la fila sigue
      try {
        const respuesta = await guardar;
        if (!respuesta.ok) throw new Error();
        return true;
      } catch {
        await leer(); // vuelve a lo que de verdad tienes guardado
        return false;
      } finally {
        if (vivo.current) setPendientes((n) => n - 1);
      }
    },
    [leer],
  );

  return useMemo(() => ({ ajustes, cargados, guardando: pendientes > 0, cambiar }), [ajustes, cargados, pendientes, cambiar]);
}
