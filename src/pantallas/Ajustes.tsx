// pantallas/Ajustes.tsx
// Pantalla de Ajustes (Fase 10), como en el prototipo: tarjetas en 2 columnas en la web.
// En el móvil (paso 10.5), como «Más ajustes» del prototipo móvil: una columna, con tú y Mi ritmo arriba.
//  - Tema (paso 4.2) y Tu horario ocupan todo el ancho
//  - Mi ritmo (paso 10.4.2), Tus categorías (paso 10.4.3), Cuenta y seguridad (paso 10.4.4)
//  - Copia de seguridad y datos, y Borrar mi cuenta (paso 10.4.5, esta última a todo el ancho)
//  - Preguntas frecuentes (paso 10.6): en la web, a todo el ancho y en 2 columnas, justo antes de Borrar mi cuenta.
//    En el móvil no salen aquí: están en Menú → Ayuda, como en el prototipo móvil.
// La sesión y tus ajustes ya los pide el marco (marco/RutaProtegida.tsx y marco/MarcoApp.tsx).
// El título "Ajustes" lo pone el marco (cabecera en la web, título grande en el móvil).
import { useCallback, useState } from 'react';
import AvisoFlotante, { type DatosAviso } from '../componentes/base/AvisoFlotante';
import SelectorTema from '../tema/SelectorTema';
import TarjetaHorario from './ajustes/TarjetaHorario';
import TarjetaMiRitmo from './ajustes/TarjetaMiRitmo';
import TarjetaCategorias from './ajustes/TarjetaCategorias';
import TarjetaCuenta from './ajustes/TarjetaCuenta';
import TarjetaDatos from './ajustes/TarjetaDatos';
import TarjetaBorrarCuenta from './ajustes/TarjetaBorrarCuenta';
import CabeceraAjustesMovil from './ajustes/CabeceraAjustesMovil';
import CajaAjustes from './ajustes/CajaAjustes';
import ListaPreguntas from './ajustes/ListaPreguntas';
import { useEsWeb } from '../utils/useEsWeb';

function Ajustes() {
  const esWeb = useEsWeb();
  // Un solo aviso para toda la pantalla: si cambias dos cosas seguidas, el nuevo sustituye al anterior
  const [aviso, setAviso] = useState<DatosAviso | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);
  const avisoFlotante = aviso && <AvisoFlotante aviso={aviso} alCerrar={cerrarAviso} />;

  // Móvil (paso 10.5), como «Más ajustes» del prototipo móvil: tú y Mi ritmo arriba, y debajo un apartado detrás de otro.
  // El tema se cambia con los puntitos del Menú, por eso aquí no sale.
  if (!esWeb)
    return (
      <div className="flex flex-col gap-[18px]">
        <CabeceraAjustesMovil />
        <TarjetaHorario avisar={setAviso} />
        <TarjetaMiRitmo avisar={setAviso} />
        <TarjetaCuenta avisar={setAviso} />
        <TarjetaCategorias avisar={setAviso} />
        <TarjetaDatos avisar={setAviso} />
        <TarjetaBorrarCuenta />
        {avisoFlotante}
      </div>
    );

  return (
    <div className="grid max-w-[1100px] grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="lg:col-span-2">
        <SelectorTema />
      </div>
      <TarjetaHorario avisar={setAviso} />
      <TarjetaMiRitmo avisar={setAviso} />
      <TarjetaCategorias avisar={setAviso} />
      <TarjetaCuenta avisar={setAviso} />
      <TarjetaDatos avisar={setAviso} />
      <CajaAjustes titulo="Preguntas frecuentes" subtitulo="Lo que más se pregunta, en corto." className="lg:col-span-2">
        <ListaPreguntas columnas={2} />
      </CajaAjustes>
      <TarjetaBorrarCuenta />
      {avisoFlotante}
    </div>
  );
}

export default Ajustes;
