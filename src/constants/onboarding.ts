export const ONBOARDING_STEPS = [
  {
    topic: 'Tarea',
    icon: 'create-outline',
    title: 'Una tarea, una meta clara',
    description: 'Toca + en Inicio. Elige una fecha y hora límite y escribe qué quieres terminar.',
    exampleTitle: 'Terminar mi proyecto',
    exampleDetail: 'Mañana · 18:00',
  },
  {
    topic: 'Recordatorio',
    icon: 'notifications-outline',
    title: 'Un aviso en el momento justo',
    description: 'Elige si quieres un aviso antes del plazo. Activa las notificaciones cuando la app te lo pida para recibir tus recordatorios.',
    exampleTitle: 'Tu proyecto te espera',
    exampleDetail: 'Aviso 10 minutos antes',
  },
  {
    topic: 'Compromiso',
    icon: 'pencil-outline',
    title: 'Haz un compromiso concreto',
    description: 'Firma tu compromiso para guardar la tarea. Cuando la termines, toca Completar en Inicio para registrar tu avance.',
    exampleTitle: 'Mi compromiso',
    exampleDetail: 'Firmar y cumplir mi tarea',
  },
  {
    topic: 'Racha',
    icon: 'flame-outline',
    title: 'Un día a la vez',
    description: 'Completa al menos una tarea cada día para sumar días a tu racha. Revisa tu progreso en Racha y vuelve mañana para mantener el hábito.',
    exampleTitle: 'Una tarea completada',
    exampleDetail: 'Un día más de racha',
  },
] as const;
