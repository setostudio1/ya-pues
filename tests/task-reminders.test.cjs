const assert = require('node:assert/strict');
const test = require('node:test');
const { createSourceLoader } = require('./helpers/loadSource.cjs');

const task = { id: 'task-1', title: 'Preparar presentación', dueDate: '2099-12-05',
  dueTime: '18:00', createdAt: '2099-12-01T12:00:00.000Z' };

function harness(platform = 'android') {
  const pending = new Map();
  const scheduled = [];
  let savedTasks = [];
  let granted = true;
  let enabled = true;
  let importance = 5;
  let failNextSchedule = false;
  const load = createSourceLoader({
    'react-native': { Platform: { OS: platform } },
    'expo-notifications': {
      AndroidImportance: { NONE: 0 },
      SchedulableTriggerInputTypes: { DATE: 'date' },
      async getPermissionsAsync() { return { granted }; },
      async getNotificationChannelAsync() { return { importance }; },
      async getAllScheduledNotificationsAsync() { return [...pending.values()]; },
      async cancelScheduledNotificationAsync(id) { pending.delete(id); },
      async scheduleNotificationAsync(entry) {
        if (failNextSchedule) {
          failNextSchedule = false;
          throw new Error('notification scheduling failed');
        }
        assert.equal(pending.has(entry.identifier), false, 'duplicate scheduling request');
        pending.set(entry.identifier, entry);
        scheduled.push(entry);
      },
    },
    '@/notifications/notifications': { askNotificationPermission: async () => granted },
    '@/notifications/webReminders': {
      getWebNotificationIds: () => new Set(pending.keys()),
      scheduleWebNotification(time, message) {
        assert.equal(pending.has(message.id), false, 'duplicate web notice');
        const entry = { identifier: message.id, content: { title: message.title, body: message.body,
          data: { route: message.route, taskId: message.taskId } }, trigger: { date: new Date(time) } };
        pending.set(message.id, entry);
        scheduled.push(entry);
      },
      cancelWebNotification: (id) => pending.delete(id),
      cancelWebTaskNotifications: () => pending.clear(),
    },
    '@/storage/data': { loadTasks: async () => savedTasks, loadCompletions: async () => [] },
    '@/storage/preferences': { loadTaskRemindersEnabled: async () => enabled },
  });
  return {
    pending,
    scheduled,
    reminders: load('notifications/taskReminders'),
    tasks: load('utils/tasks'),
    messages: load('notifications/reminderMessages'),
    save(tasks) { savedTasks = tasks; },
    disable() { enabled = false; },
    deny() { granted = false; },
    blockChannel() { importance = 0; },
    failNextSchedule() { failNextSchedule = true; },
  };
}

test('a new task defaults to the deadline only; all advance options use the expected date and title', async () => {
  const h = harness();
  const options = [
    [h.tasks.createTaskDraft().advanceReminder, null],
    [{ kind: 'five' }, '2099-12-05T17:55:00'],
    [{ kind: 'ten' }, '2099-12-05T17:50:00'],
    [{ kind: 'days', days: 2 }, '2099-12-03T18:00:00'],
  ];
  for (const [advanceReminder, advanceDate] of options) {
    await h.reminders.scheduleTaskReminders({ ...task, advanceReminder }, { replace: true });
    assert.equal(h.pending.size, advanceDate ? 2 : 1);
    assert.equal(+h.pending.get('task-1/due').trigger.date, +new Date('2099-12-05T18:00:00'));
    if (advanceDate) {
      assert.equal(+h.pending.get('task-1/advance').trigger.date, +new Date(advanceDate));
    }
    for (const entry of h.pending.values()) {
      assert.ok(entry.content.title.includes(task.title));
      assert.ok(entry.content.body.includes(task.title));
      assert.notEqual(entry.content.body, 'Toca para ver tu compromiso.');
      assert.equal(entry.trigger.channelId, 'default');
    }
  }
});

test('native and web notices use the same dynamic content at their scheduled delivery time', async () => {
  for (const platform of ['android', 'ios', 'web']) {
    const h = harness(platform);
    for (const advanceReminder of [{ kind: 'five' }, { kind: 'ten' }, { kind: 'days', days: 2 }]) {
      await h.reminders.scheduleTaskReminders({ ...task, advanceReminder }, { replace: true });
      for (const [notice, moment] of [['advance', 'advance'], ['due', 'due']]) {
        const entry = h.pending.get(`task-1/${notice}`);
        const expected = h.messages.taskReminderMessage(task, +entry.trigger.date, moment);
        assert.equal(entry.content.title, expected.title);
        assert.equal(entry.content.body, expected.body);
        assert.equal(entry.content.data.taskId, task.id);
        assert.equal(entry.content.data.route, notice === 'due' ? '/notification-4' : '/notification-1');
      }
      assert.match(h.pending.get('task-1/advance').content.body,
        advanceReminder.kind === 'five' ? /5 minutos/ : advanceReminder.kind === 'ten' ? /10 minutos/ : /2 días/);
    }
  }
});

test('existing generic advance and deadline notices migrate once without changing dates or other reminders', async () => {
  const h = harness();
  const saved = { ...task, advanceReminder: { kind: 'ten' } };
  h.save([saved]);
  await h.reminders.scheduleTaskReminders(saved);
  const dates = [...h.pending.values()].map((entry) => +entry.trigger.date);
  for (const entry of h.pending.values()) entry.content.body = 'Toca para ver tu compromiso.';
  const daily = { identifier: 'daily', content: { body: 'Revisa tus actividades pendientes del día.' } };
  h.pending.set('daily', daily);
  await h.reminders.syncTaskReminders([saved], []);
  assert.equal(h.pending.size, 3);
  assert.equal(h.pending.get('daily'), daily);
  assert.deepEqual(['task-1/due', 'task-1/advance'].map((id) => +h.pending.get(id).trigger.date), dates);
  assert.match(h.pending.get('task-1/advance').content.body, /10 minutos/);
  const count = h.scheduled.length;
  await Promise.all([h.reminders.syncTaskReminders([saved], []), h.reminders.scheduleSavedTaskReminders(task.id)]);
  assert.equal(h.scheduled.length, count, 'migration and sync must be idempotent');
});

test('legacy notices vary by actual remaining time and preserve a previously snoozed timer during migration', async () => {
  const h = harness();
  h.save([task]);
  await h.reminders.scheduleTaskReminders(task);
  const bodies = [...h.pending.values()].map((entry) => entry.content.body);
  assert.equal(new Set(bodies).size, 4);
  assert.match(bodies[0], /1 día/);
  assert.match(bodies[1], /2 horas/);
  assert.match(bodies[2], /45 minutos/);
  assert.match(bodies[3], /15 minutos/);
  const paused = h.pending.get('task-1/notification-2');
  paused.trigger.date = new Date('2099-12-05T17:20:00');
  for (const entry of h.pending.values()) entry.content.body = 'Toca para ver tu compromiso.';
  await h.reminders.syncTaskReminders([task], []);
  assert.equal(h.pending.get('task-1/notification-2'), paused, 'do not move an existing snooze');
  assert.equal(h.pending.size, 4);
  assert.match(h.pending.get('task-1/notification-3').content.body, /45 minutos/);
});

test('a failed content migration can be retried and completed tasks are not scheduled again', async () => {
  const h = harness();
  const saved = { ...task, advanceReminder: { kind: 'ten' } };
  h.save([saved]);
  await h.reminders.scheduleTaskReminders(saved);
  for (const entry of h.pending.values()) entry.content.body = 'Toca para ver tu compromiso.';
  h.failNextSchedule();
  await assert.rejects(h.reminders.syncTaskReminders([saved], []), /scheduling failed/);
  await h.reminders.syncTaskReminders([saved], []);
  assert.equal(h.pending.size, 2);
  assert.match(h.pending.get('task-1/advance').content.body, /10 minutos/);
  await h.reminders.cancelTaskReminders(task.id);
  await h.reminders.syncTaskReminders([saved], [{ taskId: task.id }]);
  assert.equal(h.pending.size, 0);
});

test('snoozing replaces its old notice and uses the remaining time after ten minutes; late snoozes are rejected', async (t) => {
  t.mock.method(Date, 'now', () => +new Date('2099-12-05T17:00:00'));
  const h = harness();
  await h.reminders.scheduleTaskReminders(task);
  assert.equal(await h.reminders.snoozeTaskReminder(task), 'scheduled');
  const paused = h.pending.get('task-1/notification-2');
  assert.equal(+paused.trigger.date, +new Date('2099-12-05T17:10:00'));
  assert.match(paused.content.body, /50 minutos/);
  assert.match(paused.content.body, /pausa|pospusiste|sigue aquí/);
  assert.equal(h.pending.has('task-1/notification-1'), false);
  const count = h.pending.size;
  assert.equal(await h.reminders.snoozeTaskReminder(task), 'scheduled');
  assert.equal(h.pending.size, count);
  Date.now.mock.mockImplementation(() => +new Date('2099-12-05T17:55:00'));
  assert.equal(await h.reminders.snoozeTaskReminder(task), 'tooLate');
  await h.reminders.cancelTaskReminders(task.id);
  assert.equal(h.pending.size, 0);
});

test('the ten-second test notice is identified as an example and needs no real task', async () => {
  const h = harness();
  assert.equal(await h.reminders.scheduleTestReminder(), 'scheduled');
  const entry = h.pending.get('test-reminder');
  assert.match(entry.content.title, /^Prueba · /);
  assert.match(entry.content.body, /^Ejemplo: .*10 minutos/);
  assert.equal(entry.content.data.taskId, undefined);
  assert.equal(entry.content.data.route, '/notification-1');
  assert.equal(await h.reminders.scheduleTestReminder(), 'scheduled');
  assert.equal(h.pending.size, 1);
});

test('editing replaces previous alerts and a stale sync cannot reschedule a deleted task', async () => {
  const h = harness();
  await h.reminders.scheduleTaskReminders(task);
  assert.equal(h.pending.size, 4);
  const update = { ...task, dueDate: '2099-12-06', dueTime: '19:00', advanceReminder: { kind: 'ten' } };
  h.save([update]);
  await Promise.all([
    h.reminders.scheduleTaskReminders(update, { replace: true }),
    h.reminders.syncTaskReminders([task], []),
    h.reminders.scheduleSavedTaskReminders(task.id),
  ]);
  assert.deepEqual([...h.pending.keys()], ['task-1/due', 'task-1/advance']);
  assert.equal(+h.pending.get('task-1/advance').trigger.date, +new Date('2099-12-06T18:50:00'));
  assert.match(h.pending.get('task-1/advance').content.body, /10 minutos/);
  h.save([]);
  await h.reminders.cancelTaskReminders(task.id);
  await h.reminders.syncTaskReminders([update], []);
  assert.equal(h.pending.size, 0);
});

test('validation rejects an expired advance time and invalid day counts', () => {
  const h = harness();
  const now = +new Date('2099-12-05T17:55:00');
  assert.throws(() => h.tasks.validateAdvanceReminder({ ...task, advanceReminder: { kind: 'five' } }, now),
    h.tasks.ExpiredAdvanceReminderError);
  assert.doesNotThrow(() => h.tasks.validateAdvanceReminder({ ...task, advanceReminder: { kind: 'none' } }, now));
  for (const days of [0, -1, 1.5, Infinity]) {
    assert.throws(() => h.tasks.validateAdvanceReminder({ ...task, advanceReminder: { kind: 'days', days } }, now),
      /número entero/);
  }
});

test('the scheduler reports app, system and Android channel settings and leaves no old alerts after editing', async () => {
  for (const [restrict, status] of [['disable', 'disabled'], ['deny', 'denied'], ['blockChannel', 'denied']]) {
    const h = harness();
    const reminder = { ...task, advanceReminder: { kind: 'five' } };
    await h.reminders.scheduleTaskReminders(reminder);
    h[restrict]();
    assert.equal(await h.reminders.taskReminderAvailability(), status);
    await h.reminders.scheduleTaskReminders(reminder, { replace: true });
    assert.equal(h.pending.size, 0);
  }
});
