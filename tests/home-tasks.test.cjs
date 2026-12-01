const assert = require('node:assert/strict');
const test = require('node:test');

const { createSourceLoader } = require('./helpers/loadSource.cjs');
const { organizeHomeTasks } = createSourceLoader()('utils/homeTasks');

const task = (id, dueDate, dueTime = '12:00') => ({ id, dueDate, dueTime });

test('destaca el plazo pendiente más cercano y deja las completadas al final sin duplicar tareas', () => {
  const tasks = [task('later', '2030-12-05'), task('done', '2030-12-01'),
    task('next', '2030-12-03', '09:00'), task('same-day', '2030-12-03', '18:00')];
  const result = organizeHomeTasks(tasks, new Set(['done']));
  assert.equal(result.priority.id, 'next');
  assert.equal(result.pendingCount, 3);
  assert.deepEqual(result.remaining.map((entry) => entry.id), ['same-day', 'later', 'done']);
  assert.deepEqual(tasks.map((entry) => entry.id), ['later', 'done', 'next', 'same-day']);
});

test('mantiene visibles los compromisos vencidos antes que los futuros', () => {
  const result = organizeHomeTasks([task('future', '2099-12-01'), task('overdue', '2020-01-01')], new Set());
  assert.equal(result.priority.id, 'overdue');
});

test('sin pendientes permite mostrar el estado al día y conserva las completadas', () => {
  const result = organizeHomeTasks([task('done', '2030-12-01')], new Set(['done']));
  assert.equal(result.priority, undefined);
  assert.equal(result.pendingCount, 0);
  assert.equal(result.remaining.length, 1);
  assert.deepEqual(organizeHomeTasks([], new Set()), { priority: undefined, pendingCount: 0, remaining: [] });
});
