// utils/horario.ts
// «Tu horario» (Fase 10, paso 10.3): a qué hora empieza y acaba tu día en Tachit.
// Antes era siempre de 8:00 a 22:00 (INICIO_DIA y FIN_DIA, fijos). Ahora sale de tus ajustes (migración 017):
//   dia_inicio y dia_fin, en minutos desde las 0:00, y «Día completo» (dia_completo), que usa el día entero (0 a 24 h).
// Lo usan Mi día (la libreta, el hilo, los huecos libres, «Reorganizar») y Mi ritmo («¿Te cabe lo de hoy?», tu mejor rato...).

export interface Horario {
  inicio: number; // minutos desde las 0:00 (480 = 8:00)
  fin: number; // minutos desde las 0:00 (1320 = 22:00; 1440 = las 24:00)
}

// Mientras no se sabe el tuyo (o si lo que llega del servidor no tiene sentido): el de siempre
export const HORARIO_POR_DEFECTO: Horario = { inicio: 8 * 60, fin: 22 * 60 };
export const DIA_ENTERO: Horario = { inicio: 0, fin: 24 * 60 };
// Lo mínimo que puede durar tu día (las mismas reglas que el servidor)
export const DIA_MINIMO = 2 * 60;

// La hora en la que acaba tu día, para enseñarla: con «Día completo» acaba a las 24:00 (y no a las «0:00» del día siguiente)
export const textoFinDia = (minutos: number) => (minutos >= 24 * 60 ? '24:00' : `${Math.floor(minutos / 60)}:${String(minutos % 60).padStart(2, '0')}`);

const horaEnPunto = (valor: unknown, min: number, max: number): valor is number =>
  typeof valor === 'number' && Number.isInteger(valor) && valor % 60 === 0 && valor >= min && valor <= max;

// SEGURIDAD: lo que llega del servidor (GET /api/ajustes) se comprueba antes de usarlo.
// Si algo no cuadra (no es un número, no es una hora en punto, el día dura menos de 2 horas...), se usa el de por defecto,
// así un dato raro nunca puede dejar la libreta de Mi día rota o con un tamaño imposible.
export function horarioDeAjustes(datos: unknown): Horario {
  if (typeof datos !== 'object' || datos === null) return HORARIO_POR_DEFECTO;
  const { dia_inicio, dia_fin, dia_completo } = datos as Record<string, unknown>;
  if (dia_completo === true) return DIA_ENTERO;
  if (!horaEnPunto(dia_inicio, 0, 24 * 60 - DIA_MINIMO) || !horaEnPunto(dia_fin, DIA_MINIMO, 24 * 60)) return HORARIO_POR_DEFECTO;
  if (dia_fin - dia_inicio < DIA_MINIMO) return HORARIO_POR_DEFECTO;
  return { inicio: dia_inicio, fin: dia_fin };
}

// ---- La regla de «Tu horario» (Ajustes, paso 10.4) ----
export interface Horas {
  ini: number;
  fin: number;
}

// Mueve una de las dos horas (la de empezar o la de acabar) a «minutos», redondeando a la hora en punto
// y sin romper las reglas: de 0 a 24 h y al menos 2 horas de día (si no cabe, se queda en el límite)
export function moverHora({ ini, fin }: Horas, cual: 'ini' | 'fin', minutos: number): Horas {
  const redondo = Math.round(minutos / 60) * 60;
  return cual === 'ini' ? { ini: Math.max(0, Math.min(redondo, fin - DIA_MINIMO)), fin } : { ini, fin: Math.min(24 * 60, Math.max(redondo, ini + DIA_MINIMO)) };
}
