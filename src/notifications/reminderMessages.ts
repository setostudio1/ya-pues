import type { ReminderVariant } from '@/types/reminders';
import type { Task } from '@/types/tasks';
import { taskDueTime } from '@/utils/tasks';

export type ReminderMoment = ReminderVariant | 'advance' | 'due' | 'snoozed';

const MINUTE = 60 * 1000;
const MESSAGES = {
  early: [
    ['Un paso hoy, menos apuro mañana', 'Hazle espacio hoy. Tu yo del futuro te lo va a agradecer.'],
    ['Tu próximo compromiso te espera', 'Un primer paso ahora te deja más cerca de cumplir.'],
    ['YaPues, vamos con tiempo', 'Empieza por algo pequeño y gana impulso.'],
  ],
  soon: [
    ['Hora de ponerse en marcha', 'YaPues, un paso a la vez. ¡Tú puedes!'],
    ['¿Le damos a tu tarea?', 'Haz el siguiente paso y acércate a la meta.'],
    ['Tu compromiso tiene hora', 'Reserva este rato para avanzar. ¡Vamos!'],
  ],
  urgent: [
    ['La cuenta regresiva ya empezó', 'Enfócate en el siguiente paso. ¡YaPues!'],
    ['Último tramo, tú puedes', 'Dale un empujón a tu compromiso.'],
    ['YaPues, vamos a lo concreto', 'Elige qué puedes terminar ahora y ve por ello.'],
  ],
  personal: [
    ['¡YaPues! Un último empujón', 'Vamos con lo importante. Cada minuto cuenta.'],
    ['Tu meta está aquí cerquita', 'Pon el foco en cerrar tu compromiso.'],
    ['Este rato es para tu tarea', 'Respira, enfócate y da el siguiente paso.'],
  ],
  snoozed: [
    ['Volvemos a tu compromiso', 'Lo pospusiste un rato. ¿Retomamos con un paso pequeño?'],
    ['YaPues, aquí seguimos', 'Terminó la pausa del aviso. ¡Vamos con tu tarea!'],
    ['¿Seguimos donde quedamos?', 'Tu compromiso sigue aquí. Dale el siguiente empujón.'],
  ],
  due: [
    ['¡Llegó la hora, YaPues!', 'Llegó la hora límite. Si ya terminaste, marca tu tarea como completada.'],
    ['Es la hora de tu compromiso', 'Tu plazo es ahora. Revisa el resultado y registra lo que cumpliste.'],
    ['Tu tarea tiene cita ahora', 'Llegó el plazo. Si la cumpliste, ¡a marcarla como completada!'],
  ],
} as const;

function remainingTime(milliseconds: number): string {
  if (milliseconds < MINUTE) return 'menos de 1 minuto';
  const minutes = Math.ceil(milliseconds / MINUTE);
  const parts: string[] = [];
  const days = Math.floor(minutes / (24 * 60));
  const hours = Math.floor(minutes / 60) % 24;
  const rest = minutes % 60;
  if (days) parts.push(`${days} ${days === 1 ? 'día' : 'días'}`);
  if (hours) parts.push(`${hours} ${hours === 1 ? 'hora' : 'horas'}`);
  if (rest) parts.push(`${rest} ${rest === 1 ? 'minuto' : 'minutos'}`);
  return parts.join(' y ');
}

// Stable selection: reopening the app does not randomly change a pending message.
function messageIndex(taskId: string, moment: ReminderMoment, fireAt: number): number {
  let hash = 0;
  for (const character of `${taskId}:${moment}:${fireAt}`) {
    hash = (Math.imul(hash, 31) + character.codePointAt(0)!) >>> 0;
  }
  return hash % 3;
}

export function taskReminderMessage(task: Pick<Task, 'id' | 'title' | 'dueDate' | 'dueTime'>, fireAt: number, moment: ReminderMoment) {
  const remaining = taskDueTime(task) - fireAt;
  const normalized = task.title.replace(/\s+/g, ' ').trim() || 'Tu tarea';
  const characters = Array.from(normalized);
  const title = characters.length > 70 ? `${characters.slice(0, 69).join('')}…` : normalized;
  const bucket = remaining <= 0 ? 'due' : moment === 'snoozed' ? 'snoozed'
    : remaining <= 15 * MINUTE ? 'personal' : remaining < 60 * MINUTE ? 'urgent'
      : remaining < 24 * 60 * MINUTE ? 'soon' : 'early';
  const [heading, encouragement] = MESSAGES[bucket][messageIndex(task.id, moment, fireAt)];
  const context = remaining > 0 ? `Tiempo hasta el plazo: ${remainingTime(remaining)}.`
    : remaining === 0 ? '' : 'El plazo ya pasó. Revisa cómo va tu tarea.';
  return {
    title: `${heading}: ${title}`,
    body: `«${title}». ${context} ${encouragement}`.replace(/\s+/g, ' ').trim(),
  };
}
