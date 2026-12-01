import type { Task } from '@/types/tasks';
import { taskDueTime } from '@/utils/tasks';

export function organizeHomeTasks(tasks: readonly Task[], completedIds: ReadonlySet<string>) {
  const pending = tasks.filter((task) => !completedIds.has(task.id))
    .sort((a, b) => taskDueTime(a) - taskDueTime(b));
  const completed = tasks.filter((task) => completedIds.has(task.id))
    .sort((a, b) => taskDueTime(b) - taskDueTime(a));

  return {
    priority: pending[0],
    pendingCount: pending.length,
    remaining: [...pending.slice(1), ...completed],
  };
}
