// pantallas/ajustes/TarjetaBorrarCuenta.tsx
// «Borrar mi cuenta» (Fase 10, paso 10.4.5), la zona de peligro de Ajustes, igual que en el prototipo:
// caja rosa con borde de rayitas (a propósito distinta de las demás, para que se note que es delicado).
// En el móvil (paso 10.5): texto corto y el botón a todo el ancho, como en el prototipo móvil.
//  1. «Borrar mi cuenta…» abre el formulario.
//  2. Escribes BORRAR y, si tu cuenta tiene contraseña, tu contraseña. Hasta entonces el botón rojo está apagado.
//  3. POST /api/auth/borrar-cuenta (paso 10.2.5): el servidor lo vuelve a comprobar todo y borra TODO lo tuyo para siempre.
//  4. Se cierra la sesión aquí y vuelves a la pantalla de entrar, con un aviso.
// Seguridad: la ruta necesita la cookie de ESTE dispositivo (credentials: 'include'), y la contraseña solo vive en el formulario.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cerrarSesion, leerMetodoDeAcceso, pedirConSesion } from '../../utils/sesion';
import { puedeBorrar } from './datos';

const campo =
  'h-10 w-full max-w-[420px] rounded-[10px] border border-[#f3c9c0] bg-white px-3 font-jakarta text-[14px] text-[#0f1f2e] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#b42318]';
const boton =
  'h-10 cursor-pointer rounded-[10px] border border-[#dde3ea] bg-white px-4 font-jakarta text-[14px] font-bold text-[#0f1f2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tachit-acento-fuerte';

function TarjetaBorrarCuenta() {
  const navigate = useNavigate();
  const conContrasena = leerMetodoDeAcceso() !== 'google';
  const [abierto, setAbierto] = useState(false);
  const [confirmacion, setConfirmacion] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const puede = puedeBorrar(confirmacion, contrasena, conContrasena) && !enviando;

  const cerrar = () => {
    setAbierto(false);
    setConfirmacion('');
    setContrasena('');
    setError('');
  };

  const borrar = async () => {
    if (!puede) return;
    setEnviando(true);
    try {
      const respuesta = await pedirConSesion('/api/auth/borrar-cuenta', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(conContrasena ? { confirmacion, contrasena } : { confirmacion }),
      });
      if (!respuesta.ok) {
        const datos: { mensaje?: unknown } = await respuesta.json().catch(() => ({}));
        setError(typeof datos.mensaje === 'string' ? datos.mensaje : 'No se ha podido borrar la cuenta. Inténtalo de nuevo.');
        setContrasena('');
        return;
      }
      await cerrarSesion(); // olvida todo lo que quedaba en este navegador
      navigate('/login', { replace: true, state: { aviso: 'Tu cuenta y todos tus datos se han borrado. Gracias por usar Tachit.' } });
    } catch {
      setError('No se pudo conectar con el servidor. Inténtalo de nuevo.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="flex flex-col gap-2 rounded-[20px] border border-dashed border-[#f3c9c0] bg-[#fff8f7] p-4 lg:col-span-2 lg:gap-1.5 lg:rounded-2xl lg:p-[22px]">
      <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center lg:gap-4">
        <div className="lg:min-w-[220px] lg:grow">
          <h2 className="text-[15px] font-extrabold text-[#b42318] lg:text-[17px]">Borrar mi cuenta</h2>
          {/* En el móvil, el texto corto del prototipo móvil */}
          <p className="mt-1 text-[12px] leading-normal text-[#5b6b7c] lg:hidden">Para siempre, con todas tus tareas, categorías e historial.</p>
          <p className="mt-1 hidden text-[13px] leading-normal text-[#5b6b7c] lg:block">
            Se borran tu cuenta, tus tareas, tus categorías y tu historial, para siempre. Antes puedes descargar tus datos en «Copia de seguridad y datos».
          </p>
        </div>
        {!abierto && (
          <button
            type="button"
            onClick={() => setAbierto(true)}
            className="h-11 w-full cursor-pointer rounded-xl border border-[#f3c9c0] bg-white px-4 font-jakarta text-[14px] font-extrabold text-[#b42318] lg:h-10 lg:w-auto lg:rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b42318]"
          >
            Borrar mi cuenta…
          </button>
        )}
      </div>
      {abierto && (
        <form
          className="mt-1 flex flex-col gap-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            borrar();
          }}
        >
          <p id="borrar-instrucciones" className="text-[13px] text-[#33475b]">
            Escribe <b>BORRAR</b>
            {conContrasena ? ' y tu contraseña' : ''} para confirmar
          </p>
          <input
            type="text"
            aria-label="Escribe BORRAR para confirmar"
            aria-describedby="borrar-instrucciones"
            className={campo}
            value={confirmacion}
            onChange={(e) => {
              setConfirmacion(e.target.value.slice(0, 20));
              setError('');
            }}
            autoComplete="off"
            spellCheck={false}
          />
          {conContrasena && (
            <input
              type="password"
              className={campo}
              value={contrasena}
              onChange={(e) => {
                setContrasena(e.target.value.slice(0, 200));
                setError('');
              }}
              placeholder="Tu contraseña"
              aria-label="Tu contraseña"
              autoComplete="current-password"
            />
          )}
          {error && (
            <p role="alert" className="text-[12.5px] font-bold text-[#b42318]">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={!puede}
              className="h-10 cursor-pointer rounded-[10px] border-0 bg-[#b42318] px-4 font-jakarta text-[14px] font-extrabold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b42318] disabled:cursor-default disabled:bg-[#f1d9d5]"
            >
              {enviando ? 'Borrando…' : 'Borrar mi cuenta para siempre'}
            </button>
            <button type="button" className={boton} onClick={cerrar}>
              Cancelar
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export default TarjetaBorrarCuenta;
