// Preguntas de bienestar laboral que aparecen cuando la moto recibe daño.
// Son pausas cortas, educativas y en español para reforzar hábitos SST.

export interface PreguntaBienestar {
  id: number;
  pregunta: string;
  opciones: readonly string[];
  correcta: number;
  explicacion: string;
}

export interface RespuestaBienestar {
  indice: number;
  correcta: boolean;
  vida: number;
  puntos: number;
}

export const PREGUNTAS_BIENESTAR: readonly PreguntaBienestar[] = [
  {
    id: 1,
    pregunta: '¿Cada cuánto se recomienda hacer una pausa activa durante la jornada?',
    opciones: [
      'Solo al final del día',
      'Cada 2 horas, durante 5 a 10 minutos',
      'Únicamente cuando aparezca dolor fuerte',
    ],
    correcta: 1,
    explicacion:
      'Las pausas activas cada 2 horas reducen la fatiga física y mental. Incluyen estiramientos y movimiento suave.',
  },
  {
    id: 2,
    pregunta: '¿Cómo debe quedar la pantalla del computador?',
    opciones: [
      'Muy baja para no cansar el cuello',
      'En cualquier posición, no influye',
      'A la altura de los ojos y a un brazo de distancia',
    ],
    correcta: 2,
    explicacion:
      'La parte superior de la pantalla debe quedar a la altura de los ojos y a una distancia cómoda para evitar tensión cervical.',
  },
  {
    id: 3,
    pregunta: '¿Qué debes hacer si sientes dolor en el pecho o dificultad para respirar?',
    opciones: [
      'Suspender la tarea y buscar atención médica inmediata',
      'Tomar agua y continuar la jornada',
      'Esperar a que pase solo',
    ],
    correcta: 0,
    explicacion:
      'El dolor en el pecho y la dificultad respiratoria son señales de alarma. Detente, avisa y busca ayuda médica de inmediato.',
  },
  {
    id: 4,
    pregunta: 'Antes de levantar una carga pesada, lo correcto es...',
    opciones: [
      'Hacerlo con la espalda doblada para llegar más rápido',
      'Doblar las rodillas, mantener la espalda recta y pedir ayuda si hace falta',
      'Cargarla con los brazos totalmente extendidos',
    ],
    correcta: 1,
    explicacion:
      'La técnica segura protege la columna: acerca la carga, dobla las rodillas y evita girar el tronco con peso.',
  },
  {
    id: 5,
    pregunta: '¿Cuál es el mejor momento para hidratarse?',
    opciones: [
      'Solo cuando termina la jornada',
      'Solo después de comer',
      'Durante todo el día, antes de sentir sed',
    ],
    correcta: 2,
    explicacion:
      'La sed es una señal tardía. Beber agua a lo largo del día mantiene la concentración y regula la temperatura corporal.',
  },
  {
    id: 6,
    pregunta: 'Un riesgo psicosocial en el trabajo es...',
    opciones: [
      'Un tipo de casco de seguridad',
      'Una condición laboral que puede afectar la salud mental',
      'Una máquina de la planta',
    ],
    correcta: 1,
    explicacion:
      'Cargas excesivas, turnos largos o falta de apoyo pueden afectar la salud mental. Identificarlos y hablar a tiempo es clave.',
  },
  {
    id: 7,
    pregunta: '¿Cuál es una señal de fatiga visual?',
    opciones: [
      'Más energía y mejor concentración',
      'Respiración profunda y relajación',
      'Ojos secos, dolor de cabeza y visión borrosa',
    ],
    correcta: 2,
    explicacion:
      'La fatiga visual aparece tras horas frente a pantallas. Aplica la regla 20-20-20: cada 20 minutos, mira 20 segundos a 6 metros.',
  },
  {
    id: 8,
    pregunta: 'Ante un derrame de una sustancia química debes...',
    opciones: [
      'Avisar, aislar la zona y seguir el protocolo de emergencia',
      'Limpiarlo de inmediato sin protección',
      'Ignorarlo si el derrame es pequeño',
    ],
    correcta: 0,
    explicacion:
      'Nunca manipules un derrame sin el equipo adecuado. Avisa, aísla y sigue el plan de emergencias de tu empresa.',
  },
  {
    id: 9,
    pregunta: '¿Cuántas horas debe dormir un adulto para rendir bien?',
    opciones: [
      'Menos de 4 horas',
      'Entre 7 y 9 horas',
      'Más de 12 horas',
    ],
    correcta: 1,
    explicacion:
      'Dormir entre 7 y 9 horas mejora la atención, el ánimo y la recuperación física. El descanso también es seguridad.',
  },
  {
    id: 10,
    pregunta: 'Usar el EPP correctamente significa...',
    opciones: [
      'Ponerlo solo cuando hay una visita',
      'Compartirlo con un compañero',
      'Elegirlo según el riesgo y revisar su estado antes de usarlo',
    ],
    correcta: 2,
    explicacion:
      'El Elemento de Protección Personal debe corresponder al riesgo, estar en buen estado y usarse durante toda la tarea.',
  },
  {
    id: 11,
    pregunta: '¿Qué es una pausa activa?',
    opciones: [
      'Una breve interrupción con movimiento y estiramientos',
      'Un descanso para fumar',
      'Una reunión más de la jornada',
    ],
    correcta: 0,
    explicacion:
      'Las pausas activas rompen el sedentarismo, activan la circulación y ayudan a prevenir lesiones musculares.',
  },
  {
    id: 12,
    pregunta: 'Si un compañero muestra señales de agotamiento, ¿qué haces?',
    opciones: [
      'Ignorarlo para no interferir',
      'Escucharlo y orientarlo a los canales de apoyo',
      'Contarlo a todo el equipo',
    ],
    correcta: 1,
    explicacion:
      'El apoyo entre compañeros es parte del bienestar laboral. Escucha sin juzgar y facilita el acceso a ayuda profesional.',
  },
];

/** Devuelve una pregunta aleatoria evitando repetir la última. */
export function elegirPreguntaBienestar(ultimoId?: number): PreguntaBienestar {
  const disponibles =
    ultimoId == null
      ? PREGUNTAS_BIENESTAR
      : PREGUNTAS_BIENESTAR.filter((p) => p.id !== ultimoId);

  const lista = disponibles.length > 0 ? disponibles : PREGUNTAS_BIENESTAR;
  return lista[Math.floor(Math.random() * lista.length)];
}
