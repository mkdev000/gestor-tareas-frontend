// pantallas/ajustes/CajaAjustes.tsx
// La caja de cada apartado de Ajustes (Fase 10, paso 10.4). Diseño elegido (prototipo v226): «el desvanecido de esquina»
// + que la tarjeta suba un poquito al pasar el ratón. Lo de dentro de cada apartado no cambia.
//  - La esquina de arriba a la izquierda se tiñe suavemente del color de tu tema (var(--tachit-acento-suave)):
//    si cambias de tema, cambia sola.
//  - Un puntito de color junto al título.
//  - Al pasar el ratón: sube 3 px con una sombra suave, en 0,28 s y frenando al final (curva cubic-bezier).
//    Para que el texto no se vea borroso al moverse, la tarjeta va en su propia «capa» desde el principio
//    (will-change-[translate], transform-gpu y backface-hidden). Ojo: en Tailwind 4, «-translate-y» usa la propiedad CSS «translate»
//    (no «transform»), por eso la transición es de «translate». En el móvil no hay ratón, así que no se mueve
//    (en Tailwind 4, «hover:» solo funciona en pantallas con ratón). Y si tienes desactivadas las animaciones, tampoco.
// La tarjeta Tema (la bandeja) y «Borrar mi cuenta» (la zona de peligro) llevan su propia caja.
import type { ReactNode } from 'react';

interface Props {
  titulo: string;
  subtitulo?: string;
  className?: string;
  children: ReactNode;
}

function CajaAjustes({ titulo, subtitulo, className = '', children }: Props) {
  return (
    <section
      className={
        'flex transform-gpu flex-col gap-3.5 rounded-[20px] border border-[#e3e8ef] p-[22px] backface-hidden will-change-[translate] ' +
        'transition-[translate,box-shadow] duration-[280ms] ease-[cubic-bezier(.22,.61,.36,1)] ' +
        'hover:-translate-y-[3px] hover:shadow-[0_12px_28px_rgba(15,31,46,0.08)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ' +
        className
      }
      style={{ background: 'radial-gradient(120% 90% at 0% 0%, var(--tachit-acento-suave) 0%, rgba(255,255,255,0) 60%), #ffffff' }}
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="flex items-center gap-[9px] text-[17px] font-extrabold">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-[3px] bg-tachit-acento" />
          {titulo}
        </h2>
        {subtitulo && <p className="text-[13px] text-[#5b6b7c]">{subtitulo}</p>}
      </div>
      {children}
    </section>
  );
}

export default CajaAjustes;
