// pantallas/ajustes/TarjetaCuenta.tsx
// La tarjeta «Cuenta y seguridad» de Ajustes (Fase 10, paso 10.4.4), igual que en el prototipo (idea B: tú arriba y tus acciones debajo):
//  - arriba, un recuadro con tu inicial, tu nombre, tu email y cómo entras (email y contraseña, o Google)
//  - debajo, una fila por acción; las que tienen formulario se abren debajo de la fila (aria-expanded):
//      · Cambiar tu nombre            → PATCH /api/ajustes { nombre } (con useAjustes, como el resto de Ajustes)
//      · Cambiar contraseña           → POST /api/auth/cambiar-contrasena { actual, nueva } (si entras con Google, no hay)
//      · Cerrar sesión en los demás   → GET /api/auth/sesiones y POST /api/auth/cerrar-otras-sesiones
//      · Cerrar sesión                → la misma salida que el pase de la barra lateral (useCuenta)
// Seguridad:
//  - Las rutas de /api/auth necesitan saber cuál es ESTE dispositivo: eso va en la cookie de sesión (httpOnly, este código no la lee).
//    Por eso esas peticiones llevan credentials: 'include', para que el navegador mande la cookie.
//  - Las contraseñas solo viven en el formulario mientras lo escribes: no se guardan en ningún sitio y se borran al terminar o cancelar.
//  - Lo que llega del servidor se comprueba antes de usarlo (abiertasSeguras, mensajeDe).
import { useEffect, useState } from 'react';
import type { DatosAviso } from '../../componentes/base/AvisoFlotante';
import RequisitosContrasena from '../../components/RequisitosContrasena';
import { useAjustes } from '../../marco/useAjustes';
import { useCuenta } from '../../marco/useCuenta';
import { evaluarContrasena } from '../../utils/contrasena';
import { pedirConSesion } from '../../utils/sesion';
import CajaAjustes from './CajaAjustes';
import { MAX_NOMBRE_CUENTA, abiertasSeguras, errorContrasena, inicialDe, limpiarNombreCuenta, textoSesiones } from './cuenta';

const fila =
  'flex w-full items-center gap-3 border-0 border-t border-solid border-[#eef2f6] bg-transparent px-1 py-3 text-left font-jakarta text-[#0f1f2e] ' +
  'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte disabled:cursor-default disabled:opacity-55';
const icono = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-tachit-acento-suave text-tachit-acento-fuerte';
const iconoRojo = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[#fff1ef] text-[#b42318]';
const desplegable = 'flex flex-col gap-2 rounded-xl border border-[#e3e8ef] bg-[#f7f9fc] p-3 sm:pl-[60px]';
const campo =
  'h-10 w-full rounded-[10px] border border-[#dde3ea] bg-white px-3 font-jakarta text-[14px] text-[#0f1f2e] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-tachit-acento-fuerte';
const boton =
  'h-[38px] cursor-pointer rounded-[10px] border border-[#dde3ea] bg-white px-3.5 font-jakarta text-[13.5px] font-bold text-[#0f1f2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte disabled:opacity-50';
const lleno =
  'h-[38px] cursor-pointer rounded-[10px] border-0 bg-tachit-acento-fuerte px-3.5 font-jakarta text-[13.5px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte disabled:opacity-50';

type Abierto = 'nombre' | 'contrasena' | null;

// Lee el mensaje de error del servidor (si no hay, uno general)
async function mensajeDe(respuesta: Response, porDefecto: string) {
  const datos: { mensaje?: unknown } = await respuesta.json().catch(() => ({}));
  return typeof datos.mensaje === 'string' ? datos.mensaje : porDefecto;
}

// La flechita de la derecha de cada fila: «›» cerrada, «⌃» abierta
function Flecha({ abierta = false }: { abierta?: boolean }) {
  return (
    <span aria-hidden="true" className="text-[15px] font-extrabold text-[#9aa7b5]">
      {abierta ? '⌃' : '›'}
    </span>
  );
}

function Textos({ titulo, sub, rojo = false }: { titulo: string; sub: string; rojo?: boolean }) {
  return (
    <span className="min-w-0 grow">
      <span className={'block text-[14.5px] font-bold ' + (rojo ? 'text-[#b42318]' : '')}>{titulo}</span>
      <span className="mt-px block text-[12px] font-medium text-[#5b6b7c]">{sub}</span>
    </span>
  );
}

const candado = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

function TarjetaCuenta({ avisar }: { avisar: (aviso: DatosAviso) => void }) {
  const { ajustes, cambiar } = useAjustes();
  const { metodo, salir } = useCuenta();
  const conGoogle = metodo === 'google';

  const [abierto, setAbierto] = useState<Abierto>(null);
  const [nombre, setNombre] = useState('');
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repite, setRepite] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false); // evita el doble clic mientras se guarda
  const [abiertas, setAbiertas] = useState<number | null>(null); // en cuántos dispositivos estás dentro (null = aún no se sabe)

  const evaluacion = evaluarContrasena(nueva);

  // Al abrir Ajustes: en cuántos dispositivos estás dentro
  useEffect(() => {
    let vigente = true;
    (async () => {
      try {
        const respuesta = await pedirConSesion('/api/auth/sesiones', { credentials: 'include' });
        if (!respuesta.ok) return;
        const n = abiertasSeguras(await respuesta.json().catch(() => null));
        if (vigente && n !== null) setAbiertas(n);
      } catch {
        // Sin conexión: la fila se queda con el texto de «este dispositivo» y sin poder pulsarse
      }
    })();
    return () => {
      vigente = false;
    };
  }, []);

  // Borra todo lo que se había escrito (sobre todo las contraseñas) al cerrar un formulario
  const limpiar = () => {
    setActual('');
    setNueva('');
    setRepite('');
    setError('');
  };

  const alternar = (que: Exclude<Abierto, null>) => {
    limpiar();
    if (abierto === que) return setAbierto(null);
    if (que === 'nombre') setNombre(ajustes.nombre);
    setAbierto(que);
  };

  const guardarNombre = async () => {
    if (enviando) return;
    const limpio = limpiarNombreCuenta(nombre);
    if (!limpio) return avisar({ titulo: 'Falta el nombre', texto: 'Escribe cómo quieres que te llame Tachit.' });
    if (limpio === ajustes.nombre) return setAbierto(null);
    setEnviando(true);
    const ok = await cambiar({ nombre: limpio });
    setEnviando(false);
    if (!ok) return avisar({ titulo: 'No se ha guardado', texto: 'Inténtalo de nuevo en un momento.' });
    localStorage.setItem('nombre', limpio); // el pase de la barra lateral saluda con este nombre (no es secreto)
    setAbierto(null);
    avisar({ titulo: 'Nombre cambiado', texto: `Ahora eres ${limpio}.` });
  };

  const guardarContrasena = async () => {
    if (enviando) return;
    const problema = errorContrasena(actual, nueva, repite, evaluacion.valida);
    if (problema) return setError(problema);
    setEnviando(true);
    try {
      const respuesta = await pedirConSesion('/api/auth/cambiar-contrasena', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actual, nueva }),
      });
      if (!respuesta.ok) return setError(await mensajeDe(respuesta, 'No se ha podido cambiar la contraseña.'));
      limpiar();
      setAbierto(null);
      setAbiertas(1); // el servidor ha cerrado las sesiones de los demás dispositivos
      avisar({ titulo: 'Contraseña cambiada', texto: 'Por seguridad, se han cerrado las sesiones de tus otros dispositivos.' });
    } catch {
      setError('No se pudo conectar con el servidor. Inténtalo de nuevo.');
    } finally {
      setEnviando(false);
    }
  };

  const cerrarDemas = async () => {
    if (enviando || abiertas === null || abiertas <= 1) return;
    setEnviando(true);
    try {
      const respuesta = await pedirConSesion('/api/auth/cerrar-otras-sesiones', { method: 'POST', credentials: 'include' });
      if (!respuesta.ok) return avisar({ titulo: 'No se han cerrado', texto: await mensajeDe(respuesta, 'Inténtalo de nuevo en un momento.') });
      setAbiertas(1);
      avisar({ titulo: 'Sesiones cerradas', texto: 'Solo sigues dentro en este dispositivo.' });
    } catch {
      avisar({ titulo: 'Sin conexión', texto: 'No se pudo conectar con el servidor.' });
    } finally {
      setEnviando(false);
    }
  };

  const variasSesiones = abiertas !== null && abiertas > 1;

  return (
    <CajaAjustes titulo="Cuenta y seguridad">
      {/* Tú: inicial, nombre, email y cómo entras */}
      <div className="flex items-center gap-3.5 rounded-[14px] border border-tachit-acento-borde/60 bg-tachit-acento-suave p-3.5">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-white text-[21px] font-extrabold text-tachit-acento-fuerte shadow-[0_2px_6px_rgba(27,37,89,0.1)]"
        >
          {inicialDe(ajustes.nombre)}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[17px] font-extrabold">{ajustes.nombre || 'Tu cuenta'}</span>
          <span className="block truncate text-[12.5px] text-[#5b6b7c]">{ajustes.email}</span>
          <span className="mt-1.5 inline-flex h-[22px] items-center rounded-full border border-tachit-acento-borde/60 bg-white px-[9px] text-[11px] font-extrabold text-[#33475b]">
            {conGoogle ? 'G · Entras con Google' : '✉ Entras con email y contraseña'}
          </span>
        </span>
      </div>

      <div className="flex flex-col">
        {/* Cambiar tu nombre */}
        <button type="button" className={fila} onClick={() => alternar('nombre')} aria-expanded={abierto === 'nombre'}>
          <span aria-hidden="true" className={icono}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 20h4L19 9l-4-4L4 16z" />
              <path d="M13.5 6.5l4 4" />
            </svg>
          </span>
          <Textos titulo="Cambiar tu nombre" sub="Así te llama Tachit" />
          <Flecha abierta={abierto === 'nombre'} />
        </button>
        {abierto === 'nombre' && (
          <div className={desplegable}>
            <input
              type="text"
              className={campo}
              value={nombre}
              onChange={(e) => setNombre(e.target.value.slice(0, MAX_NOMBRE_CUENTA))}
              aria-label="Tu nombre"
              maxLength={MAX_NOMBRE_CUENTA}
              autoComplete="name"
            />
            <div className="flex gap-2">
              <button type="button" className={lleno} onClick={guardarNombre} disabled={enviando}>
                Guardar
              </button>
              <button type="button" className={boton} onClick={() => alternar('nombre')}>
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Cambiar contraseña (si entras con Google, no tienes) */}
        {conGoogle ? (
          <div className="flex items-center gap-3 border-t border-[#eef2f6] px-1 py-3">
            <span aria-hidden="true" className={icono}>
              {candado}
            </span>
            <Textos titulo="Contraseña" sub="Entras con Google: no tienes contraseña en Tachit" />
          </div>
        ) : (
          <button type="button" className={fila} onClick={() => alternar('contrasena')} aria-expanded={abierto === 'contrasena'}>
            <span aria-hidden="true" className={icono}>
              {candado}
            </span>
            <Textos titulo="Cambiar contraseña" sub="Necesitas la actual" />
            <Flecha abierta={abierto === 'contrasena'} />
          </button>
        )}
        {!conGoogle && abierto === 'contrasena' && (
          <form
            className={desplegable}
            onSubmit={(e) => {
              e.preventDefault();
              guardarContrasena();
            }}
          >
            <input
              type="password"
              className={campo}
              value={actual}
              onChange={(e) => {
                setActual(e.target.value.slice(0, 200));
                setError('');
              }}
              placeholder="Contraseña actual"
              aria-label="Contraseña actual"
              autoComplete="current-password"
            />
            <input
              type="password"
              className={campo}
              value={nueva}
              onChange={(e) => {
                setNueva(e.target.value.slice(0, 200));
                setError('');
              }}
              placeholder="Contraseña nueva"
              aria-label="Contraseña nueva"
              aria-describedby="requisitos-cambiar-contrasena"
              autoComplete="new-password"
            />
            <input
              type="password"
              className={campo}
              value={repite}
              onChange={(e) => {
                setRepite(e.target.value.slice(0, 200));
                setError('');
              }}
              placeholder="Repite la nueva"
              aria-label="Repite la contraseña nueva"
              autoComplete="new-password"
            />
            <RequisitosContrasena id="requisitos-cambiar-contrasena" evaluacion={evaluacion} />
            {error && (
              <p role="alert" className="text-[12.5px] font-bold text-[#b42318]">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="submit" className={lleno} disabled={enviando}>
                Cambiar contraseña
              </button>
              <button type="button" className={boton} onClick={() => alternar('contrasena')}>
                Cancelar
              </button>
            </div>
            <p className="text-[12px] text-[#5b6b7c]">Al cambiarla, se cierran tus sesiones en los demás dispositivos.</p>
          </form>
        )}

        {/* Cerrar sesión en los demás dispositivos */}
        <button type="button" className={fila} onClick={cerrarDemas} disabled={!variasSesiones || enviando}>
          <span aria-hidden="true" className={icono}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="13" height="10" rx="2" />
              <rect x="15" y="9" width="6" height="11" rx="1.5" />
              <path d="M7 19h5" />
            </svg>
          </span>
          <Textos titulo="Cerrar sesión en los demás dispositivos" sub={textoSesiones(abiertas ?? 1)} />
          {variasSesiones && <Flecha />}
        </button>

        {/* Cerrar sesión aquí */}
        <button type="button" className={fila} onClick={salir}>
          <span aria-hidden="true" className={iconoRojo}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
              <path d="M10 16l4-4-4-4" />
              <path d="M14 12H4" />
            </svg>
          </span>
          <Textos titulo="Cerrar sesión" sub="En este dispositivo" rojo />
          <Flecha />
        </button>
      </div>
    </CajaAjustes>
  );
}

export default TarjetaCuenta;
