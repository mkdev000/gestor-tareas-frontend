// marco/MarcoApp.tsx
// El marco común de todas las pantallas con sesión (Fase 4, pasos 4.4, 4.5 y 4.6).
// <Outlet /> es el "hueco" donde React Router pone la pantalla que toca (Mi día, Tareas...).
// Alrededor del hueco, según el ancho de la pantalla (diseño "responsive"):
//  - ancha (1024 px o más, "lg"): la barra lateral a la izquierda y la cabecera arriba (paso 4.5)
//  - estrecha (móvil): el título grande arriba, la barra de abajo y el menú lateral (paso 4.6)
// No hay que elegir a mano: Tailwind enseña una cosa u otra con "hidden lg:block" / "lg:hidden".
// Lo que vale para todas las pantallas se hace aquí UNA vez:
//  - traer el tema que elegiste en tu cuenta
//  - pedir los datos de las barras (anillo, categorías) y pasárselos a cada una
//  - pedir tu historial de Mi ritmo UNA vez y compartirlo con todas las pantallas (paso 9.9): de ahí sale la racha
//  - pedir tus ajustes (tu horario, los interruptores de Mi ritmo, tu nombre...) UNA vez y compartirlos con todas las pantallas (pasos 10.3 y 10.4.1)
//  - enseñar el aviso de bienvenida al entrar ("Sesión iniciada", "Cuenta creada con Google"...)
//  - «Hoy es un día especial» (paso 7.7): si hoy hay una tarea con tarta, el confeti y su tarjeta
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import AvisoFlotante, { type DatosAviso } from '../componentes/base/AvisoFlotante';
import { useTema } from '../tema/contextoTema';
import BarraLateral from './BarraLateral';
import Cabecera from './Cabecera';
import BarraInferior from './BarraInferior';
import MenuMovil from './MenuMovil';
import DiaEspecial from './DiaEspecial';
import ConmutadorVista from '../pantallas/calendario/ConmutadorVista';
import { useResumenBarra } from './useResumenBarra';
import { ContextoRitmo, useCargarRitmo } from '../pantallas/ritmo/useRitmo';
import { ContextoAjustes, useCargarAjustes } from './useAjustes';
import { rachaAmable, tachadasDe, ultimos7Dias } from '../pantallas/ritmo/ritmo';
import { hoyISO } from '../utils/dias';

// El nombre de cada pantalla, para la cabecera (web) y el título grande (móvil)
const TITULOS: Record<string, string> = {
  '/hoy': 'Mi día',
  '/tareas': 'Tareas',
  '/calendario': 'Calendario',
  '/ritmo': 'Mi ritmo',
  '/ajustes': 'Ajustes',
};

// La misma medida que "lg" de Tailwind: desde aquí se ve el diseño web
const ANCHO_WEB = '(min-width: 1024px)';

function MarcoApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cargarTemaDeLaCuenta } = useTema();
  const resumen = useResumenBarra();
  // Tu historial (para la racha del menú y para las pantallas que lo usan) y la racha amable, la misma que en Mi ritmo
  const ritmo = useCargarRitmo();
  // Tus ajustes: tu horario (Mi día y Mi ritmo), los interruptores de Mi ritmo y lo de la pantalla de Ajustes
  const ajustes = useCargarAjustes();
  const racha = useMemo(() => {
    if (!ritmo.historial) return null;
    const hoy = hoyISO();
    const tachadas = tachadasDe(ritmo.historial.eventos);
    const amable = rachaAmable(tachadas, hoy);
    return { dias: amable.dias, ultimos7: ultimos7Dias(new Set(tachadas.map((t) => t.dia)), amable, hoy) };
  }, [ritmo.historial]);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const abrirMenu = useCallback(() => setMenuAbierto(true), []);
  const cerrarMenu = useCallback(() => setMenuAbierto(false), []);

  useEffect(() => {
    cargarTemaDeLaCuenta();
  }, [cargarTemaDeLaCuenta]);

  // Si giras la tablet o agrandas la ventana hasta el diseño web con el menú abierto, se cierra solo
  // (si no, la página se quedaría sin poder hacer scroll por culpa del menú escondido)
  useEffect(() => {
    const consulta = window.matchMedia(ANCHO_WEB);
    const alCambiar = () => {
      if (consulta.matches) setMenuAbierto(false);
    };
    consulta.addEventListener('change', alCambiar);
    return () => consulta.removeEventListener('change', alCambiar);
  }, []);

  // El aviso de bienvenida llega desde la pantalla de acceso dentro del "state" de la navegación
  const bienvenidaRecibida = (location.state as { bienvenida?: DatosAviso } | null)?.bienvenida ?? null;
  const [bienvenida, setBienvenida] = useState<DatosAviso | null>(bienvenidaRecibida);
  const cerrarBienvenida = useCallback(() => setBienvenida(null), []);

  // Borramos ese "state" del historial: si recargas la página, el aviso no vuelve a salir
  useEffect(() => {
    if (bienvenidaRecibida) navigate(location.pathname, { replace: true, state: null });
  }, [bienvenidaRecibida, location.pathname, navigate]);

  // "Nueva tarea" (el botón de la cabecera y el rombo del móvil): te lleva a Tareas y avisa de que quieres
  // crear una. Allí, en la web se pone el cursor en la caja de crear y en el móvil se abre la hoja de abajo (Fase 5)
  const nuevaTarea = () => navigate('/tareas', { state: { nuevaTarea: Date.now() } });
  const titulo = TITULOS[location.pathname] ?? '';

  return (
    <ContextoRitmo.Provider value={ritmo}>
      <ContextoAjustes.Provider value={ajustes}>
        <div className="flex min-h-screen bg-tachit-fondo font-jakarta text-[#0f1f2e]">
          {/* Web: la barra lateral */}
          <div className="hidden lg:block">
            <BarraLateral resumen={resumen} />
          </div>

          <div className="flex min-w-0 grow flex-col">
            {/* Web: la cabecera (ella misma se esconde en el móvil, para poder quedarse pegada arriba al hacer scroll) */}
            <Cabecera titulo={titulo} alNuevaTarea={nuevaTarea} />
            {/* Móvil: abajo se deja sitio (pb-[120px]) para que la barra flotante no tape nada */}
            <main className="grow px-5 pt-8 pb-[120px] lg:px-8 lg:pt-7 lg:pb-10">
              {/* Móvil: el título grande de la pantalla, como en el prototipo móvil
              (menos en Mi día: allí "Hoy" tiene su propia cabecera con el día, paso 7.6) */}
              {/* En el Calendario, al lado del título va «Mes | Semana» (paso 8.4), como en el prototipo móvil */}
              {location.pathname !== '/hoy' && (
                <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
                  <h1 className="m-0 text-[30px] font-extrabold tracking-[-1px]">{titulo}</h1>
                  {location.pathname === '/calendario' && <ConmutadorVista />}
                </div>
              )}
              <Outlet />
            </main>
          </div>

          {/* Móvil: la barra de abajo y el menú lateral */}
          <div className="lg:hidden">
            <BarraInferior
              pendientes={resumen.pendientes}
              hechasHoy={resumen.hechasHoy}
              menuAbierto={menuAbierto}
              alAbrirMenu={abrirMenu}
              alNuevaTarea={nuevaTarea}
            />
          </div>
          <MenuMovil abierto={menuAbierto} alCerrar={cerrarMenu} racha={racha} />

          {bienvenida && <AvisoFlotante aviso={bienvenida} alCerrar={cerrarBienvenida} />}
          {/* "Ver en el calendario" lleva a ese día (el Calendario lo usará cuando se rehaga en la Fase 8) */}
          <DiaEspecial especial={resumen.especial} alVerCalendario={(dia) => navigate('/calendario', { state: { dia } })} />
        </div>
      </ContextoAjustes.Provider>
    </ContextoRitmo.Provider>
  );
}

export default MarcoApp;
