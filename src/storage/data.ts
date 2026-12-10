import AsyncStorage from '@react-native-async-storage/async-storage';

import { publishCalendarSyncStatus } from '@/calendar/syncStatus';
import { syncSavedCalendars } from '@/calendar/syncTaskCalendars';
import { syncStreakBadges } from '@/storage/streakBadges';
import type { StoredTask } from '@/types/calendar';
import type { Task, TaskCompletion, TaskDraft, TaskUpdate } from '@/types/tasks';
import { buildTask, createId, TaskValidationError, today } from '@/utils/tasks';

const TASKS_KEY = 'ya-pues:tasks:v1';
const COMPLETIONS_KEY = 'ya-pues:completions:v1';

let pendingWrite: Promise<unknown> = Promise.resolve();

function enqueueWrite<T>(write: () => Promise<T>): Promise<T> {
  const result = pendingWrite.then(write);
  pendingWrite = result.catch(() => undefined);
  return result;
}

async function readList<T>(key: string): Promise<T[]> {
  const saved = await AsyncStorage.getItem(key);
  return saved === null ? [] : JSON.parse(saved);
}

export async function loadTasks(userId?: string): Promise<Task[]> {
  const tasks = (await readList<StoredTask>(TASKS_KEY)).filter((task) => !task.calendarDeletedAt);
  const visible = userId === undefined
    ? tasks
    : tasks.filter((task) => task.ownerId === undefined || task.ownerId === userId);
  return visible.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function saveTasks(tasks: StoredTask[]): Promise<void> {
  await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

export function syncTaskCalendars(ownerId?: string): Promise<void> {
  return enqueueWrite(async () => {
    try {
      await syncSavedCalendars(await readList<StoredTask>(TASKS_KEY), ownerId, saveTasks);
    } catch {
      publishCalendarSyncStatus('No pudimos leer los vínculos del calendario. Vuelve a intentar.');
    }
  });
}

export function loadCompletions(): Promise<TaskCompletion[]> {
  return readList<TaskCompletion>(COMPLETIONS_KEY);
}

async function saveCompletions(completions: TaskCompletion[]): Promise<void> {
  await AsyncStorage.setItem(COMPLETIONS_KEY, JSON.stringify(completions));
}

export function addTask(draft: TaskDraft, ownerId?: string): Promise<Task> {
  return enqueueWrite(async () => {
    const tasks = await readList<StoredTask>(TASKS_KEY);
    const existing = tasks.find((task) => task.id === draft.id);
    if (existing) {
      return existing;
    }

    const task: Task = { ...buildTask(draft), ownerId };
    await saveTasks([task, ...tasks]);
    await syncSavedCalendars([task, ...tasks], ownerId, saveTasks);
    return task;
  });
}

export function recordCompletion(taskId: string, ownerId?: string): Promise<void> {
  return enqueueWrite(async () => {
    const [tasks, completions] = await Promise.all([loadTasks(), loadCompletions()]);
    const task = tasks.find((entry) => entry.id === taskId);
    if (!task || (ownerId && task.ownerId && task.ownerId !== ownerId)) {
      throw new Error('No se encontró esta tarea.');
    }
    let nextCompletions = completions;
    if (!completions.some((entry) => entry.taskId === taskId)) {
      const now = new Date();
      const completion = { id: createId(), taskId, date: today(now), createdAt: now.toISOString() };
      nextCompletions = [completion, ...completions];
      await saveCompletions(nextCompletions);
    }
    const badgeOwner = ownerId ?? task.ownerId;
    if (badgeOwner) {
      // La completación ya está guardada; un fallo de logros se recupera desde Racha.
      await syncStreakBadges(badgeOwner, tasks, nextCompletions).catch(() => undefined);
    }
  });
}

export function updateTask(taskId: string, changes: TaskUpdate): Promise<Task> {
  return enqueueWrite(async () => {
    const [tasks, completions] = await Promise.all([readList<StoredTask>(TASKS_KEY), loadCompletions()]);
    const existing = tasks.find((task) => task.id === taskId && !task.calendarDeletedAt);
    if (!existing) {
      throw new TaskValidationError('No se encontró esta tarea.');
    }
    if (completions.some((entry) => entry.taskId === taskId)) {
      throw new TaskValidationError('Una tarea completada no se puede editar.');
    }

    const updated: StoredTask = { ...existing, ...buildTask({ ...existing, ...changes }), createdAt: existing.createdAt };
    const next = tasks.map((task) => (task.id === taskId ? updated : task));
    await saveTasks(next);
    await syncSavedCalendars(next, existing.ownerId, saveTasks);
    return updated;
  });
}

export function deleteTask(taskId: string): Promise<void> {
  return enqueueWrite(async () => {
    const [tasks, completions] = await Promise.all([readList<StoredTask>(TASKS_KEY), loadCompletions()]);
    const existing = tasks.find((task) => task.id === taskId);
    const isCompleted = completions.some((entry) => entry.taskId === taskId);
    const remaining = tasks.flatMap((task) => {
      if (task.id !== taskId) return [task];
      if (isCompleted) return [{ ...task, calendar: undefined, archivedAt: new Date().toISOString() }];
      // Retain a hidden tombstone until the linked event can be removed, even
      // when permissions were revoked or the provider is temporarily unavailable.
      return task.calendarSync ? [{ ...task, calendarDeletedAt: new Date().toISOString() }] : [];
    });
    await saveTasks(remaining);
    await syncSavedCalendars(remaining, existing?.ownerId, saveTasks);
  });
}
