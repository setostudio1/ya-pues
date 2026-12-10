import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { REMINDER_VARIANTS, REMINDERS, SNOOZE_MINUTES } from '@/constants/reminders';
import { askNotificationPermission } from '@/notifications/notifications';
import { taskReminderMessage, type ReminderMoment } from '@/notifications/reminderMessages';
import {
  cancelWebNotification, cancelWebTaskNotifications, getWebNotificationIds, scheduleWebNotification,
} from '@/notifications/webReminders';
import { loadCompletions, loadTasks } from '@/storage/data';
import { loadTaskRemindersEnabled } from '@/storage/preferences';
import type { ReminderResult, ReminderRoute, ReminderVariant } from '@/types/reminders';
import type { Task, TaskCompletion } from '@/types/tasks';
import { advanceReminderTime, taskDueTime } from '@/utils/tasks';

const CHANNEL_ID = 'default';
const TEST_ID = 'test-reminder';
const MINUTE = 60 * 1000;
const TASK_NOTICE_IDS = ['due', 'advance'] as const;
let reminderQueue: Promise<unknown> = Promise.resolve();

function enqueueReminderChange<T>(change: () => Promise<T>): Promise<T> {
  const result = reminderQueue.then(change);
  reminderQueue = result.catch(() => undefined);
  return result;
}

export function isReminderRoute(value: unknown): value is ReminderRoute {
  return REMINDER_VARIANTS.some((variant) => REMINDERS[variant].route === value);
}

const isWeb = Platform.OS === 'web';

export async function hasNotificationPermission(): Promise<boolean> {
  if (isWeb) {
    return true;
  }
  const current = await Notifications.getPermissionsAsync();
  if (!current.granted) return false;
  if (Platform.OS !== 'android') return true;
  const channel = await Notifications.getNotificationChannelAsync(CHANNEL_ID);
  // eslint-disable-next-line import/namespace -- AndroidImportance is re-exported with `export *`.
  return channel?.importance !== Notifications.AndroidImportance.NONE;
}

export async function requestReminderPermission(): Promise<boolean> {
  return isWeb || ((await askNotificationPermission()) && (await hasNotificationPermission()));
}

export async function taskReminderAvailability(): Promise<'enabled' | 'disabled' | 'denied'> {
  if (!(await loadTaskRemindersEnabled())) return 'disabled';
  return (await hasNotificationPermission()) ? 'enabled' : 'denied';
}

export async function hasExactReminderPermission(): Promise<boolean> {
  return Platform.OS !== 'android' || (await Notifications.getExactAlarmPermissionsAsync()).granted;
}

export async function requestExactReminderPermission(): Promise<void> {
  if (Platform.OS === 'android') await Notifications.requestExactAlarmPermissionsAsync();
}

function reminderId(taskId: string, variant: ReminderVariant) {
  return `${taskId}${REMINDERS[variant].route}`;
}

function reminderTime(task: Task, variant: ReminderVariant): number | null {
  const due = taskDueTime(task);
  let time = due - REMINDERS[variant].minutesBefore * MINUTE;
  if (variant === 'initial') {
    time = Math.max(time, Date.parse(task.createdAt) + MINUTE);
  }
  return time > Date.now() && time < due ? time : null;
}

type ReminderData = { route: ReminderRoute; taskId?: string };
type ReminderMessage = { title: string; body: string };

async function scheduleAt(id: string, time: number, message: ReminderMessage, variant: ReminderVariant, data: ReminderData) {
  if (isWeb) {
    scheduleWebNotification(time, { id, kind: variant, ...message, ...data });
    return;
  }
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { ...message, data },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(time), channelId: CHANNEL_ID },
  });
}

async function cancelById(id: string) {
  if (isWeb) cancelWebNotification(id);
  else await Notifications.cancelScheduledNotificationAsync(id);
}

async function pendingReminders(): Promise<Map<string, string | null | undefined>> {
  if (isWeb) {
    return new Map([...getWebNotificationIds()].map((id) => [id, undefined]));
  }
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return new Map(scheduled.map((entry) => [entry.identifier, entry.content.body]));
}

async function scheduleMissingReminders(task: Task, pending: Map<string, string | null | undefined>) {
  async function schedule(id: string, time: number, variant: ReminderVariant, moment: ReminderMoment) {
    if (pending.has(id)) {
      // Older unstarted notices may be snoozed. Their original fire time cannot
      // be recovered reliably on iOS; keep them rather than move a user's pause.
      if (pending.get(id) !== 'Toca para ver tu compromiso.' || variant === 'unstarted') return;
      await cancelById(id);
    }
    const message = taskReminderMessage(task, time, moment);
    await scheduleAt(id, time, message, variant, { route: REMINDERS[variant].route, taskId: task.id });
    pending.set(id, message.body);
  }
  if (task.advanceReminder !== undefined) {
    const times = { due: taskDueTime(task), advance: advanceReminderTime(task) };
    for (const notice of TASK_NOTICE_IDS) {
      const id = `${task.id}/${notice}`;
      const time = times[notice];
      if (time === undefined || !(time > Date.now())) continue;
      const variant = notice === 'due' ? 'personal' : 'initial';
      await schedule(id, time, variant, notice);
    }
    return;
  }
  for (const variant of REMINDER_VARIANTS) {
    const id = reminderId(task.id, variant);
    const time = reminderTime(task, variant);
    if (time !== null) await schedule(id, time, variant, variant);
  }
}

export function scheduleTaskReminders(task: Task, { replace = false } = {}): Promise<void> {
  return enqueueReminderChange(async () => {
    if (replace) await cancelTaskReminderIds(task.id);
    if ((await taskReminderAvailability()) === 'enabled') {
      await scheduleMissingReminders(task, await pendingReminders());
    }
  });
}

export async function scheduleSavedTaskReminders(taskId: string): Promise<void> {
  await enqueueReminderChange(async () => {
    if ((await taskReminderAvailability()) !== 'enabled') return;
    const [tasks, completions] = await Promise.all([loadTasks(), loadCompletions()]);
    const task = tasks.find((entry) => entry.id === taskId);
    if (task && !completions.some((entry) => entry.taskId === taskId)) {
      await scheduleMissingReminders(task, await pendingReminders());
    }
  });
}

export async function syncTaskReminders(tasks: Task[], completions: TaskCompletion[]): Promise<void> {
  await enqueueReminderChange(async () => {
    if ((await taskReminderAvailability()) !== 'enabled') return;
    const pending = await pendingReminders();
    const visibleIds = new Set(tasks.map((task) => task.id));
    const [savedTasks, savedCompletions] = await Promise.all([loadTasks(), loadCompletions()]);
    const completedIds = new Set([...completions, ...savedCompletions].map((entry) => entry.taskId));
    for (const task of savedTasks) {
      if (visibleIds.has(task.id) && !completedIds.has(task.id)) {
        await scheduleMissingReminders(task, pending);
      }
    }
  });
}

export async function syncSavedTaskReminders(userId?: string): Promise<void> {
  const [tasks, completions] = await Promise.all([loadTasks(userId), loadCompletions()]);
  await syncTaskReminders(tasks, completions);
}

async function cancelTaskReminderIds(taskId: string): Promise<void> {
  const ids = [
    ...REMINDER_VARIANTS.map((variant) => reminderId(taskId, variant)),
    ...TASK_NOTICE_IDS.map((notice) => `${taskId}/${notice}`),
  ];
  const results = await Promise.allSettled(ids.map(cancelById));
  const failure = results.find((result) => result.status === 'rejected');
  if (failure) throw failure.reason;
}

export function cancelTaskReminders(taskId: string): Promise<void> {
  return enqueueReminderChange(() => cancelTaskReminderIds(taskId));
}

export function cancelAllTaskReminders(): Promise<void> {
  return enqueueReminderChange(cancelAllTaskReminderIds);
}

async function cancelAllTaskReminderIds(): Promise<void> {
  if (isWeb) {
    cancelWebTaskNotifications();
    return;
  }
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const entry of scheduled) {
    if (typeof entry.content.data?.taskId === 'string') {
      await Notifications.cancelScheduledNotificationAsync(entry.identifier);
    }
  }
}

export async function snoozeTaskReminder(task: Task): Promise<ReminderResult> {
  if (!(await loadTaskRemindersEnabled())) {
    return 'disabled';
  }
  const fireAt = Date.now() + SNOOZE_MINUTES * MINUTE;
  if (fireAt >= taskDueTime(task)) {
    return 'tooLate';
  }
  if (!(await requestReminderPermission())) {
    return 'denied';
  }

  const { route } = REMINDERS.unstarted;
  await cancelById(reminderId(task.id, 'initial'));
  await cancelById(reminderId(task.id, 'unstarted'));
  await scheduleAt(reminderId(task.id, 'unstarted'), fireAt, taskReminderMessage(task, fireAt, 'snoozed'), 'unstarted', { route, taskId: task.id });
  return 'scheduled';
}

export async function scheduleTestReminder(): Promise<ReminderResult> {
  if (!(await requestReminderPermission())) {
    return 'denied';
  }

  const fireAt = Date.now() + 10 * 1000;
  const due = new Date(fireAt + 10 * MINUTE);
  const example = { id: TEST_ID, title: 'Tu primera tarea', dueDate: `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, '0')}-${String(due.getDate()).padStart(2, '0')}`,
    dueTime: `${String(due.getHours()).padStart(2, '0')}:${String(due.getMinutes()).padStart(2, '0')}` };
  const message = taskReminderMessage(example, fireAt, 'advance');
  await cancelById(TEST_ID);
  await scheduleAt(TEST_ID, fireAt, { title: `Prueba · ${message.title}`, body: `Ejemplo: ${message.body}` }, 'initial', { route: REMINDERS.initial.route });
  return 'scheduled';
}
