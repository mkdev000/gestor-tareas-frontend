// pantallas/tareas/pulso.ts
// Dos herramientas para las horas que usa toda la app: «18:30:00» → minutos, y minutos → «18:30».
// (Aquí estaban el «Pulso del día» de la Fase 5 y el horario fijo de 8:00 a 22:00. El pulso ya no lo usaba
// ninguna pantalla y el horario ahora es el tuyo: utils/horario.ts, paso 10.3.)

// "18:30:00" → 1110 minutos (o null si no hay hora)
export function minutosDe(hora: string | null): number | null {
  if (!hora) return null;
  const [h, m] = hora.split(':').map(Number);
  return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
}

// 1110 → "18:30"
export function textoHora(minutos: number) {
  const m = ((minutos % 1440) + 1440) % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}
