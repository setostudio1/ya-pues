import type { Task, TaskCompletion, TaskStatus } from '@/types/tasks';
import { getTaskStatus, taskDueTime } from '@/utils/tasks';

export type MyTaskEntry = { task: Task; completion?: TaskCompletion; status: TaskStatus };

export function organizeMyTasks(tasks: readonly Task[], completions: readonly TaskCompletion[], now = Date.now()) {
  const completionByTask = new Map(completions.map((completion) => [completion.taskId, completion]));
  const pending: MyTaskEntry[] = [];
  const history: MyTaskEntry[] = [];
  for (const task of tasks) {
    const completion = completionByTask.get(task.id);
    const entry = { task, completion, status: getTaskStatus(task, completion, now) };
    if (completion) history.push(entry);
    else if (!task.archivedAt) pending.push(entry);
  }
  pending.sort((a, b) => taskDueTime(a.task) - taskDueTime(b.task));
  history.sort((a, b) => Date.parse(b.completion!.createdAt) - Date.parse(a.completion!.createdAt));
  return { pending, history };
}
