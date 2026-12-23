// pantallas/ajustes/preguntas.ts
// Las preguntas frecuentes (Fase 10, paso 10.6), las mismas del prototipo y con el mismo texto.
// Solo están las que la app ya cumple HOY. Las que faltan se añaden en la fase en la que llega lo que cuentan:
//  - «¿Funciona sin conexión?» → Fase 12 (sin conexión)
//  - «¿Qué pasa al conectar Google Calendar?» → Fase 11 (Google)
//  - «¿Mis datos son míos?» recupera «y hacer una copia en tu Google Drive» → Fase 11
//  - «¿Cómo cambio el tema?» vuelve a ser «el tema o el idioma» → Fase 13 (idiomas)
// Así la app nunca promete algo que todavía no hace.

export interface PreguntaFrecuente {
  pregunta: string;
  respuesta: string;
}

export const PREGUNTAS: readonly PreguntaFrecuente[] = [
  {
    pregunta: '¿Cómo escribo una tarea rápida?',
    respuesta:
      'Escríbela como la dirías: “Gimnasio mañana a las 18 #Salud 1h”. Tachit detecta el día, la hora, la categoría y la duración, y te lo enseña antes de guardar.',
  },
  {
    pregunta: '¿Qué hace “Reorganizar mi día”?',
    respuesta:
      'Coge lo atrasado y lo que no tiene hora y lo coloca en el primer hueco libre, empezando por lo más importante. No toca lo que ya está bien. Si activas «Lo importante, a tu mejor hora» (en Mi ritmo), las tareas de prioridad alta van primero a tu mejor rato del día.',
  },
  {
    pregunta: '¿Cómo funciona la racha?',
    respuesta:
      'Suma un día por cada día en que tachas al menos una tarea. Cada semana (de lunes a domingo) tienes un día de descanso: si un día no tachas nada, la racha sigue y ese día sale con una lunita ☾. Si en la misma semana pasa otro día sin tachar, la racha se rompe. Hoy no la rompe mientras no termine el día.',
  },
  {
    pregunta: '¿Mis datos son míos?',
    respuesta: 'Sí. Puedes exportarlos en JSON o CSV cuando quieras.',
  },
  {
    pregunta: '¿Qué lleva cada archivo al exportar?',
    respuesta:
      'El JSON lleva todo lo tuyo: tu cuenta (nombre y email), tus ajustes, tus categorías, tus tareas con sus subtareas y categorías, tu historial (cuándo creaste, tachaste o moviste cada tarea) y tus cierres de semana; sirve como copia de seguridad completa. El CSV lleva solo tus tareas, una por fila, para abrirlas en Excel o Google Sheets: título, fecha, hora, duración, categorías, subtareas y si está hecha. En ninguno de los dos va tu contraseña ni nada privado de tu sesión.',
  },
  {
    pregunta: '¿Cómo edito una tarea?',
    respuesta:
      'En el móvil, toca la tarea en Tareas. En la web, pulsa la pluma que aparece junto a la papelera. Se abre el mismo panel de crear tarea en modo edición, con todo relleno: cambia lo que quieras y pulsa Guardar. Si cierras o cancelas, no se cambia nada.',
  },
  {
    pregunta: '¿Qué gestos hay en el móvil?',
    respuesta:
      'En la lista de Tareas: desliza una tarea a la derecha para completarla, a la izquierda para borrarla, y tócala para editarla. En Hoy, toca un bloque de la barra de colores para ir a esa tarea.',
  },
  {
    pregunta: '¿Para qué sirven los iconos de las tareas?',
    respuesta:
      'Al crear o editar una tarea puedes elegir un icono (tarta, regalo, médico, viaje…) en la sección Icono. Se verá en el calendario, en tu agenda y en la lista, para reconocer cada cosa de un vistazo.',
  },
  {
    pregunta: '¿Qué es el “día especial”?',
    respuesta:
      'Si hoy tienes una tarea con el icono de tarta, al abrir Tachit cae confeti y aparece un recordatorio con la hora, para que no se te pase felicitar. Puedes cerrarlo o ir directo a ese día en el calendario.',
  },
  {
    pregunta: '¿Qué es “Quedará así” y por qué pone 30 min?',
    respuesta:
      '“Quedará así” es el resumen de cómo se va a guardar la tarea: día, hora, duración, aviso y si se repite. Si no indicas cuánto dura, Tachit le pone 30 minutos (o lo que sueles tardar, si tienes activado «Usar mis tiempos de verdad»); puedes cambiarlo en Cuánto dura o escribiendo “1h” en la frase.',
  },
  {
    pregunta: '¿Cómo hago que una tarea se repita?',
    respuesta:
      'En la sección Se repite elige los días, “Laborables”, “Todos” o “Cada mes”. También puedes escribirlo: “Gimnasio cada lunes a las 19”. Al completarla, Tachit crea sola la siguiente.',
  },
  {
    pregunta: '¿Qué es “Tu semana, tarea a tarea”?',
    respuesta:
      'Está en Mi ritmo (en el móvil, dentro de Menú). Cada tarea de esta semana es una raya en su día: las hechas salen tachadas, las rojas se te han pasado y las grises están por hacer. Toca una raya para ir a esa tarea.',
  },
  {
    pregunta: '¿Qué es “¿Te cabe lo de hoy?”?',
    respuesta:
      'Compara lo que te queda por hacer hoy con el tiempo que queda hasta el final del día. La barra es lo que te queda; lo rayado, el tiempo que te sobra. Si no te cabe, «Reorganizar mi día» lo reparte en los huecos libres.',
  },
  {
    pregunta: '¿Qué es “Tu récord”?',
    respuesta:
      'Tu mejor racha de los últimos 2 meses y cuántos días te faltan para superarla. Cada punto es uno de los últimos 14 días: lleno si tachaste algo, con aro si fue tu día de descanso. La bandera es tu récord.',
  },
  {
    pregunta: '¿Qué es “Tu hora de tachar”?',
    respuesta:
      'Tachit apunta a qué hora tachas cada tarea. La onda sube cuando más tachas y el punto es tu mejor rato; toca un día de la semana para ver el suyo (hacen falta 5 tareas tachadas). Con el interruptor «Lo importante, a tu mejor hora», al reorganizar tu día las tareas importantes van ahí.',
  },
  {
    pregunta: '¿Cómo funciona el cierre de semana?',
    respuesta:
      'En Mi ritmo, a partir del viernes, “Empezar el cierre” te guía en 3 pasos: repasas lo que has tachado, eliges qué tareas pendientes pasan al lunes (se mueven de verdad) y marcas tu foco para la semana que viene. Se hace una vez por semana y son cinco minutos.',
  },
  {
    pregunta: '¿Qué es “Lo que se te atasca”?',
    respuesta:
      'Son las tareas que has pasado a otro día dos veces o más. Cada «mañana» tachado es una vez que la moviste, y la flecha dice cuándo toca ahora. Para cada una puedes partirla en pasos pequeños (el primero de solo 15 minutos), buscarle un hueco o soltarla si ya no tiene sentido.',
  },
  {
    pregunta: '¿Qué es “Lo que tardas de verdad”?',
    respuesta:
      'Al tachar una tarea con duración, Tachit te pregunta cuánto has tardado (si quieres). En Mi ritmo compara lo que apuntas con lo que tardas de verdad en cada categoría (hacen falta 3 tareas). Si activas «Usar mis tiempos de verdad», las tareas nuevas sin duración se crean con lo que sueles tardar: si en #Trabajo apuntas 30 minutos y tardas 40, tendrán 40.',
  },
  {
    pregunta: '¿Qué es “A qué le das tu tiempo”?',
    respuesta:
      'Un tique con lo que has tachado de cada categoría en las últimas 4 semanas y cuánto tiempo te ha llevado. En rojo, la que se te queda atrás (menos de la mitad tachada). Su vale te guarda 20 minutos libres para ella: tócalo y se apunta en tu día.',
  },
  {
    pregunta: '¿Qué es “¿Lo importante, primero?”?',
    respuesta:
      'Compara cuánto tachas de lo importante (prioridad alta) con lo demás, en las últimas 4 semanas. Cada hojita es una tarea; las tachadas, tachadas. Si lo importante va por detrás, la respuesta es «No».',
  },
  {
    pregunta: '¿Cómo cambio el tema?',
    respuesta: 'En el móvil, desde Menú → Tema. En la web, en Ajustes. El cambio es inmediato.',
  },
];

// El número que va delante de cada pregunta: 0 → «01», 9 → «10»
export function numeroPregunta(indice: number): string {
  return String(indice + 1).padStart(2, '0');
}
