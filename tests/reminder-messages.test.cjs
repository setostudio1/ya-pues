const assert = require('node:assert/strict');
const test = require('node:test');
const { createSourceLoader } = require('./helpers/loadSource.cjs');

const { taskReminderMessage } = createSourceLoader()('notifications/reminderMessages');
const task = { id: 'one', title: 'Preparar proyecto', dueDate: '2099-12-05', dueTime: '18:00' };
const due = +new Date('2099-12-05T18:00:00');
const MINUTE = 60 * 1000;

test('copy describes the time remaining at delivery, including minute, hour and day boundaries', () => {
  const cases = [
    [0.5, 'menos de 1 minuto'], [1, '1 minuto'], [5, '5 minutos'], [15, '15 minutos'],
    [45, '45 minutos'], [60, '1 hora'], [61, '1 hora y 1 minuto'],
    [120, '2 horas'], [1440, '1 día'], [2880, '2 días'], [1501, '1 día y 1 hora y 1 minuto'],
  ];
  for (const [minutes, expected] of cases) {
    const { title, body } = taskReminderMessage(task, due - minutes * MINUTE, 'advance');
    assert.ok(title.includes(task.title));
    assert.ok(body.includes(`«${task.title}»`));
    assert.ok(body.includes(`Tiempo hasta el plazo: ${expected}.`), body);
    assert.ok(!body.includes('Toca para ver tu compromiso'));
  }
});

test('urgency changes at 24 hours, one hour and fifteen minutes, without sending negative countdowns', () => {
  const copy = (minutes) => taskReminderMessage(task, due - minutes * MINUTE, 'advance');
  const stages = [copy(2880), copy(120), copy(45), copy(5), copy(0)];
  assert.equal(new Set(stages.map((message) => message.title.split(':')[0])).size, 5);
  assert.match(copy(0).body, /plazo|hora límite/);
  assert.doesNotMatch(copy(0).body, /Tiempo hasta el plazo|0 minutos|menos de 1 minuto/);
});

test('snoozing uses return-to-task copy and the time left after the pause', () => {
  const copy = taskReminderMessage(task, due - 50 * MINUTE, 'snoozed');
  assert.match(copy.body, /50 minutos/);
  assert.match(copy.body, /pausa|pospusiste|sigue aquí/);
  assert.notDeepEqual(copy, taskReminderMessage(task, due - 50 * MINUTE, 'advance'));
});

test('messages vary across tasks and moments, and remain stable when scheduled again', () => {
  const fireAt = due - 120 * MINUTE;
  const headings = new Set();
  for (let index = 0; index < 12; index++) {
    const entry = { ...task, id: `task-${index}`, title: `Tarea ${index}` };
    const first = taskReminderMessage(entry, fireAt, 'advance');
    assert.deepEqual(first, taskReminderMessage(entry, fireAt, 'advance'));
    headings.add(first.title.split(':')[0]);
    assert.ok(first.body.includes(entry.title));
  }
  assert.ok(headings.size > 1);
});

test('empty and long titles stay readable and Unicode characters are not split', () => {
  const blank = taskReminderMessage({ ...task, title: '  \n  ' }, due, 'due');
  assert.ok(blank.title.includes('Tu tarea'));
  const long = taskReminderMessage({ ...task, title: '😀'.repeat(120) }, due, 'due');
  assert.ok(long.title.endsWith(`${'😀'.repeat(69)}…`));
  assert.doesNotMatch(long.title, /\uFFFD/);
  const multiline = taskReminderMessage({ ...task, title: 'Mi\n proyecto\t final' }, due, 'due');
  assert.ok(multiline.title.endsWith('Mi proyecto final'));
  assert.doesNotMatch(multiline.body, /\n|\t/);
});
