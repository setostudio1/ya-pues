import type { Task, TaskCompletion } from '@/types/tasks';
import { isDateKey, today } from '@/utils/tasks';

// Días de calendario, sin depender de la duración de un día durante cambios de hora.
export function longestHistoricalStreak(tasks: readonly Task[], completions: readonly TaskCompletion[], now = new Date()): number {
  const taskIds = new Set(tasks.map((task) => task.id));
  const seenTasks = new Set<string>();
  const days = new Set<number>();
  const currentDay = today(now);
  for (const completion of completions) {
    if (!taskIds.has(completion.taskId) || seenTasks.has(completion.taskId)) continue;
    seenTasks.add(completion.taskId);
    if (!isDateKey(completion.date) || completion.date > currentDay) continue;
    const [year, month, day] = completion.date.split('-').map(Number);
    days.add(Date.UTC(year, month - 1, day) / (24 * 60 * 60 * 1000));
  }
  let best = 0;
  let run = 0;
  let previous: number | undefined;
  for (const day of [...days].sort((a, b) => a - b)) {
    run = previous !== undefined && day === previous + 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}
