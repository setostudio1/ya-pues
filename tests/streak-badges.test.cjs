const assert = require('node:assert/strict');
const test = require('node:test');
const { createSourceLoader } = require('./helpers/loadSource.cjs');
const settle = () => new Promise((resolve) => setImmediate(resolve));
const NOW = new Date('2026-12-09T12:00:00');

function history(length, ownerId = 'a', ending = NOW) {
  const tasks = [];
  const completions = [];
  for (let index = 0; index < length; index++) {
    const date = new Date(ending);
    date.setDate(date.getDate() - length + index + 1);
    const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const id = `${ownerId}-${index}`;
    tasks.push({ id, ownerId, createdAt: date.toISOString(), dueDate: day, dueTime: '23:59', title: id });
    completions.push({ id: `completed-${id}`, taskId: id, date: day, createdAt: date.toISOString() });
  }
  return { tasks, completions };
}

function storageHarness(values = new Map(), settings = {}) {
  const load = createSourceLoader({
    '@react-native-async-storage/async-storage': {
      getItem: async (key) => {
        if (settings.failRead) throw new Error('read');
        return values.get(key) ?? null;
      },
      setItem: async (key, value) => {
        if (settings.failBadgeWrite && key.includes('streak-badges')) throw new Error('write');
        values.set(key, value);
      },
    },
    '@/calendar/syncStatus': { publishCalendarSyncStatus: () => {} },
    '@/calendar/syncTaskCalendars': { syncSavedCalendars: async () => {} },
  });
  return { load, values };
}

test('los hitos se desbloquean exactamente a los 3, 7 y 30 días', async () => {
  for (const [days, expected] of [[0, []], [2, []], [3, [3]], [6, [3]], [7, [3, 7]], [29, [3, 7]], [30, [3, 7, 30]]]) {
    const { load } = storageHarness();
    const { tasks, completions } = history(days);
    const earned = await load('storage/streakBadges').syncStreakBadges('a', tasks, completions, NOW);
    assert.deepEqual(Array.from(earned), expected, `${days} days`);
  }
});

test('perder la racha, vaciar el historial y reiniciar no revoca logros ya guardados', async () => {
  const app = storageHarness();
  const { tasks, completions } = history(7);
  const badges = app.load('storage/streakBadges');
  await badges.syncStreakBadges('a', tasks, completions, NOW);
  const later = new Date('2026-12-20T12:00:00');
  assert.equal(app.load('utils/tasks').calculateProgress(tasks, completions, later).streak, 0);
  const reopened = storageHarness(app.values);
  assert.deepEqual(Array.from(await reopened.load('storage/streakBadges').syncStreakBadges('a', [], [], later)), [3, 7]);
});

test('se reconocen rachas históricas y tareas archivadas antes de añadir la función', async () => {
  const app = storageHarness();
  const { tasks, completions } = history(30, 'a', new Date('2026-09-01T12:00:00'));
  tasks.forEach((task) => { task.archivedAt = '2026-10-01T12:00:00'; });
  assert.equal(app.load('utils/tasks').calculateProgress(tasks, completions, NOW).streak, 0);
  assert.deepEqual(Array.from(await app.load('storage/streakBadges').syncStreakBadges('a', tasks, completions, NOW)), [3, 7, 30]);
});

test('los logros de una cuenta no aparecen en otra, aunque se reciban tareas mezcladas', async () => {
  const { load } = storageHarness();
  const { tasks, completions } = history(7, 'a');
  const badges = load('storage/streakBadges');
  await badges.syncStreakBadges('a', tasks, completions, NOW);
  assert.deepEqual(Array.from(await badges.syncStreakBadges('b', tasks, completions, NOW)), []);
  assert.deepEqual(Array.from(await badges.loadStreakBadges('a')), [3, 7]);
  assert.deepEqual(Array.from(await badges.loadStreakBadges('b')), []);
});

test('varias tareas por día, duplicados, días futuros y completaciones ajenas no inflan una racha', () => {
  const longest = storageHarness().load('utils/streakBadges').longestHistoricalStreak;
  const tasks = [{ id: 'one' }, { id: 'two' }, { id: 'three' }, { id: 'future' }, { id: 'invalid' }];
  const completions = [
    { taskId: 'one', date: '2026-12-07' }, { taskId: 'one', date: '2026-12-08' },
    { taskId: 'two', date: '2026-12-07' }, { taskId: 'three', date: '2026-12-09' },
    { taskId: 'future', date: '2026-12-10' }, { taskId: 'invalid', date: '2026-02-30' },
    { taskId: 'unknown', date: '2026-12-08' },
  ];
  assert.equal(longest(tasks, completions, NOW), 1);
  const leap = history(3, 'a', new Date('2024-03-01T12:00:00'));
  assert.equal(longest(leap.tasks, leap.completions, NOW), 3);
});

test('escrituras concurrentes no pueden reemplazar una insignia mayor por una menor', async () => {
  const { load } = storageHarness();
  const badges = load('storage/streakBadges');
  const thirty = history(30);
  const three = history(3);
  await Promise.all([
    badges.syncStreakBadges('a', thirty.tasks, thirty.completions, NOW),
    badges.syncStreakBadges('a', three.tasks, three.completions, NOW),
  ]);
  assert.deepEqual(Array.from(await badges.loadStreakBadges('a')), [3, 7, 30]);
});

test('un error de guardado admite reintentar y no bloquea la cola', async () => {
  const settings = { failBadgeWrite: true };
  const { load } = storageHarness(new Map(), settings);
  const data = history(3);
  const badges = load('storage/streakBadges');
  await assert.rejects(badges.syncStreakBadges('a', data.tasks, data.completions, NOW));
  settings.failBadgeWrite = false;
  assert.deepEqual(Array.from(await badges.syncStreakBadges('a', data.tasks, data.completions, NOW)), [3]);
});

test('completar la tercera fecha guarda la insignia sin abrir Racha y las repeticiones no duplican tareas', async () => {
  const app = storageHarness();
  const data = history(3, 'a', new Date());
  app.values.set('ya-pues:tasks:v1', JSON.stringify(data.tasks));
  app.values.set('ya-pues:completions:v1', JSON.stringify(data.completions.slice(0, 2)));
  const storage = app.load('storage/data');
  const badges = app.load('storage/streakBadges');
  await storage.recordCompletion(data.tasks[2].id, 'a');
  assert.deepEqual(Array.from(await badges.loadStreakBadges('a')), [3]);
  await storage.recordCompletion(data.tasks[2].id, 'a');
  assert.equal((await storage.loadCompletions()).length, 3);
  await assert.rejects(storage.recordCompletion(data.tasks[2].id, 'b'));
});

test('un fallo de insignias conserva la completación y Racha puede recuperar el logro después', async () => {
  const settings = { failBadgeWrite: true };
  const app = storageHarness(new Map(), settings);
  const data = history(3, 'a', new Date());
  app.values.set('ya-pues:tasks:v1', JSON.stringify(data.tasks));
  app.values.set('ya-pues:completions:v1', JSON.stringify(data.completions.slice(0, 2)));
  const storage = app.load('storage/data');
  await storage.recordCompletion(data.tasks[2].id, 'a');
  assert.equal((await storage.loadCompletions()).length, 3);
  settings.failBadgeWrite = false;
  assert.deepEqual(Array.from(await app.load('storage/streakBadges').syncStreakBadges('a', await storage.loadTasks('a'), await storage.loadCompletions())), [3]);
});

test('las tres insignias muestran estados y etiquetas accesibles sin depender solo del color', () => {
  const load = createSourceLoader({
    'react-native': { StyleSheet: { create: (styles) => styles }, View: 'View', Text: 'Text' },
    'react/jsx-runtime': require('react/jsx-runtime'),
    '@expo/vector-icons/Ionicons': { __esModule: true, default: 'Icon' },
    '@/hooks/useTheme': { useTheme: () => load('constants/theme').themes.dark },
  });
  const Badges = load('components/streak/StreakBadges').default;
  const tree = Badges({ earned: [3] });
  const badges = tree.props.children[2];
  assert.equal(badges.length, 3);
  assert.match(badges[0].props.accessibilityLabel, /3 días de racha, ganada/);
  assert.match(badges[1].props.accessibilityLabel, /7 días de racha, bloqueada/);
  assert.match(badges[2].props.accessibilityLabel, /30 días de racha, bloqueada/);
  assert.equal(badges[0].props.children[0].props.name, 'ribbon-outline');
  assert.equal(badges[1].props.children[0].props.name, 'lock-closed-outline');
});

test('el hook descarta resultados tardíos de la cuenta anterior y permite reintentar errores', async () => {
  const slots = [];
  let cursor = 0;
  let effects = [];
  let userId = 'a';
  let resolveFirst;
  let fail = false;
  const first = new Promise((resolve) => { resolveFirst = resolve; });
  const load = createSourceLoader({
    react: {
      useState: (initial) => {
        const position = cursor++;
        if (!(position in slots)) slots[position] = initial;
        return [slots[position], (value) => { slots[position] = typeof value === 'function' ? value(slots[position]) : value; }];
      },
      useEffect: (fn, deps) => {
        const position = cursor++;
        const old = slots[position];
        if (!old || deps.some((value, i) => value !== old.deps[i])) {
          old?.cleanup?.();
          const effect = { deps };
          slots[position] = effect;
          effects.push(() => { effect.cleanup = fn(); });
        }
      },
    },
    '@/context/SessionContext': { useSession: () => ({ user: { id: userId } }) },
    '@/storage/streakBadges': { syncStreakBadges: (id) => id === 'a' ? first : fail ? Promise.reject(new Error('read')) : Promise.resolve([]) },
  });
  const { useStreakBadges } = load('hooks/useStreakBadges');
  const tasks = [];
  const completions = [];
  function render() {
    cursor = 0;
    const result = useStreakBadges(tasks, completions);
    const queued = effects;
    effects = [];
    queued.forEach((effect) => effect());
    return result;
  }
  assert.equal(render().loading, true);
  userId = 'b';
  fail = true;
  render();
  resolveFirst([3, 7, 30]);
  await settle();
  assert.ok(render().error);
  assert.deepEqual(Array.from(render().earned), []);
  fail = false;
  render().retry();
  assert.equal(render().loading, true);
  await settle();
  assert.equal(render().error, '');
  assert.deepEqual(Array.from(render().earned), []);
});
