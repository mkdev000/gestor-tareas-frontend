// pantallas/Ajustes.tsx
// Pantalla de Ajustes (Fase 10), como en el prototipo: tarjetas en 2 columnas en la web (1 en el móvil).
//  - Tema (paso 4.2) y Tu horario ocupan todo el ancho
//  - Mi ritmo (paso 10.4.2), Tus categorías (paso 10.4.3) y Cuenta y seguridad (paso 10.4.4)
// Las demás tarjetas llegan en los siguientes pasos (datos y borrar la cuenta).
// La sesión y tus ajustes ya los pide el marco (marco/RutaProtegida.tsx y marco/MarcoApp.tsx).
// El título "Ajustes" lo pone el marco (cabecera en la web, título grande en el móvil).
import { useCallback, useState } from 'react';
import AvisoFlotante, { type DatosAviso } from '../componentes/base/AvisoFlotante';
import SelectorTema from '../tema/SelectorTema';
import TarjetaHorario from './ajustes/TarjetaHorario';
import TarjetaMiRitmo from './ajustes/TarjetaMiRitmo';
import TarjetaCategorias from './ajustes/TarjetaCategorias';
import TarjetaCuenta from './ajustes/TarjetaCuenta';

function Ajustes() {
  // Un solo aviso para toda la pantalla: si cambias dos cosas seguidas, el nuevo sustituye al anterior
  const [aviso, setAviso] = useState<DatosAviso | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);

  return (
    <div className="grid max-w-[1100px] grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="lg:col-span-2">
        <SelectorTema />
      </div>
      <TarjetaHorario avisar={setAviso} />
      <TarjetaMiRitmo avisar={setAviso} />
      <TarjetaCategorias avisar={setAviso} />
      <TarjetaCuenta avisar={setAviso} />
      {aviso && <AvisoFlotante aviso={aviso} alCerrar={cerrarAviso} />}
    </div>
  );
}

export default Ajustes;
