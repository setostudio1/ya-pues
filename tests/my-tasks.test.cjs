const assert = require('node:assert/strict');
const test = require('node:test');
const { createSourceLoader } = require('./helpers/loadSource.cjs');
const component = (name) => ({ __esModule: true, default: name });
const now = new Date('2026-12-09T12:00:00').getTime();
const task = (id, changes = {}) => ({
  id, title: id, dueDate: '2026-12-10', dueTime: '18:00', intensity: 'low', ...changes,
});
const completion = (taskId, when) => ({ taskId, date: when.slice(0, 10), createdAt: new Date(when).toISOString() });

function harness(overrides = {}) {
  const states = [];
  let cursor = 0;
  const load = createSourceLoader({
    react: { useState: (initial) => {
      const slot = cursor++;
      if (!(slot in states)) states[slot] = typeof initial === 'function' ? initial() : initial;
      return [states[slot], (next) => { states[slot] = typeof next === 'function' ? next(states[slot]) : next; }];
    }, useEffect: () => {}, useCallback: (fn) => fn },
    'react/jsx-runtime': require('react/jsx-runtime'),
    'react-native': { StyleSheet: { create: (styles) => styles }, View: 'View', Text: 'Text', Pressable: 'Pressable', FlatList: 'FlatList', ScrollView: 'ScrollView', Platform: { OS: 'ios' } },
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView' },
    'expo-router': { Link: 'Link', useFocusEffect: () => {} },
    '@expo/vector-icons/Ionicons': component('Icon'),
    '@/hooks/useTheme': { useTheme: () => load('constants/theme').themes.dark },
    '@/components/ui/ScreenHeader': component('ScreenHeader'),
    '@/components/ui/Button': component('Button'),
    '@/components/ui/DataState': { EmptyState: 'EmptyState', LoadingState: 'LoadingState', ErrorState: 'ErrorState' },
    '@/components/home/CalendarSyncStatus': component('CalendarSyncStatus'),
    ...overrides,
  });
  return { load, render: (Component, props = {}) => { cursor = 0; return Component(props); } };
}

function findAll(node, predicate, results = []) {
  if (!node || typeof node !== 'object') return results;
  if (predicate(node)) results.push(node);
  for (const child of [node.props?.children].flat(Infinity)) findAll(child, predicate, results);
  return results;
}

test('Pendientes incluye vencidas y ordena por plazo; Historial usa la fecha de completación e incluye archivadas', () => {
  const load = createSourceLoader();
  const { organizeMyTasks } = load('utils/myTasks');
  const tasks = [task('future'), task('overdue', { dueDate: '2026-12-08' }), task('done'),
    task('archived', { archivedAt: '2026-12-09T10:00:00' }), task('hidden', { archivedAt: '2026-12-09T10:00:00' })];
  const completions = [completion('done', '2026-12-09T09:00:00'), completion('archived', '2026-12-09T11:00:00'), completion('other-account', '2026-12-09T11:30:00')];
  tasks.forEach(Object.freeze);
  Object.freeze(tasks);
  Object.freeze(completions);
  const groups = organizeMyTasks(tasks, completions, now);
  assert.deepEqual(Array.from(groups.pending, (entry) => entry.task.id), ['overdue', 'future']);
  assert.equal(groups.pending[0].status, 'overdue');
  assert.deepEqual(Array.from(groups.history, (entry) => entry.task.id), ['archived', 'done']);
  assert.equal(tasks[0].id, 'future');
  assert.equal(groups.history[0].task.archivedAt, '2026-12-09T10:00:00');
});

test('una tarea vencida sigue siendo accionable y una completada fuera de plazo conserva ese estado', () => {
  const { organizeMyTasks } = createSourceLoader()('utils/myTasks');
  const tasks = [task('late', { dueDate: '2026-12-08' }), task('pending', { dueDate: '2026-12-08' })];
  const groups = organizeMyTasks(tasks, [completion('late', '2026-12-09T10:00:00')], now);
  assert.equal(groups.history[0].status, 'completedLate');
  assert.equal(groups.pending[0].task.id, 'pending');
  assert.equal(groups.pending[0].status, 'overdue');
});

test('Mis tareas cambia de filtro, conserva las acciones de pendientes y presenta el historial en consulta', () => {
  const calls = [];
  const entries = [task('pending'), task('done', { archivedAt: '2026-12-09T10:00:00' })];
  const app = harness({
    '@/hooks/useStoredTasks': { useStoredTasks: () => ({ tasks: [entries[0]], allTasks: entries,
      completions: [completion('done', '2026-12-09T11:00:00')], loading: false, error: '', reload: async () => {} }) },
    '@/hooks/useTaskActions': { useTaskActions: () => ({ busyId: null, saveError: '', completeTask: (id) => calls.push(`complete:${id}`), deleteTask: (id) => calls.push(`delete:${id}`) }) },
    '@/hooks/useTaskReminderSync': { useTaskReminderSync: () => {} },
    '@/components/home/TaskCard': component('TaskCard'),
  });
  const Screen = app.load('components/tasks/MyTasks').default;
  const render = () => findAll(app.render(Screen), (n) => n.type === 'FlatList')[0];
  let list = render();
  assert.equal(list.props.data[0].task.id, 'pending');
  let row = list.props.renderItem({ item: list.props.data[0] });
  const activeCard = findAll(row, (n) => n.type === 'TaskCard')[0];
  assert.equal(activeCard.props.readOnly, false);
  activeCard.props.onComplete();
  activeCard.props.onDelete();
  assert.deepEqual(calls, ['complete:pending', 'delete:pending']);
  findAll(list.props.ListHeaderComponent, (n) => n.props?.accessibilityLabel === 'Historial, 1 tarea')[0].props.onPress();
  list = render();
  assert.equal(list.props.data[0].task.id, 'done');
  row = list.props.renderItem({ item: list.props.data[0] });
  assert.equal(findAll(row, (n) => n.type === 'TaskCard')[0].props.readOnly, true);
  assert.ok(findAll(row, (n) => Array.isArray(n.props?.children) && n.props.children.join('').includes('Archivada')).length);
});

test('el modo de consulta de TaskCard no expone completar, editar ni quitar', () => {
  const app = harness({
    '@/components/home/TaskCardActions': component('TaskCardActions'),
    '@/components/home/CompanionAvatars': component('CompanionAvatars'),
  });
  const Card = app.load('components/home/TaskCard').default;
  const props = { task: task('done'), status: 'completed', busy: false, disabled: false, onComplete: () => {}, onDelete: () => {} };
  assert.equal(findAll(app.render(Card, { ...props, readOnly: true }), (n) => n.type === 'TaskCardActions').length, 0);
  assert.equal(findAll(app.render(Card, props), (n) => n.type === 'TaskCardActions').length, 1);
});

test('las completadas conservan Archivar con confirmación y no ofrecen editar ni completar', () => {
  const app = harness({ 'expo-router': { router: { push: () => {} } } });
  const Actions = app.load('components/home/TaskCardActions').default;
  let archived = 0;
  const props = { taskId: 'done', taskTitle: 'Mi proyecto', status: 'completed', busy: false, disabled: false,
    onComplete: () => { throw new Error('A completed task cannot be completed again'); }, onDelete: () => { archived++; } };
  let tree = app.render(Actions, props);
  assert.equal(findAll(tree, (n) => n.props?.accessibilityLabel === 'Editar Mi proyecto').length, 0);
  assert.equal(findAll(tree, (n) => n.props?.accessibilityLabel === 'Completar Mi proyecto').length, 0);
  findAll(tree, (n) => n.props?.accessibilityLabel === 'Archivar Mi proyecto')[0].props.onPress();
  assert.equal(archived, 0);
  tree = app.render(Actions, props);
  findAll(tree, (n) => n.props?.accessibilityLabel === 'Sí, archivar Mi proyecto')[0].props.onPress();
  assert.equal(archived, 1);
});

test('la barra fija dos pestañas a cada lado del botón central, incluso con rutas desordenadas', () => {
  const app = harness();
  const Nav = app.load('components/ui/BottomNav').default;
  const names = ['profile', 'task-created', 'my-tasks', 'index', 'streak'];
  const titles = { profile: 'Perfil', 'my-tasks': 'Mis tareas', index: 'Inicio', streak: 'Racha' };
  const routes = names.map((name) => ({ name, key: name }));
  const descriptors = Object.fromEntries(routes.map((route) => [route.key, { options: { title: titles[route.name] ?? route.name } }]));
  let navigated;
  const tree = app.render(Nav, { state: { routes, index: 2 }, descriptors, insets: { bottom: 24 },
    emitter: { emit: () => ({ defaultPrevented: false }) }, navigateToTab: (key) => { navigated = key; } });
  const [left, center, right] = tree.props.children[1].props.children;
  const tabs = (node) => findAll(node, (n) => n.props?.accessibilityRole === 'tab');
  assert.deepEqual(tabs(left).map((n) => n.props.accessibilityLabel), ['Inicio', 'Mis tareas']);
  assert.deepEqual(tabs(right).map((n) => n.props.accessibilityLabel), ['Racha', 'Perfil']);
  assert.equal(left.props.style, right.props.style);
  assert.equal(left.props.style.flex, 1);
  assert.equal(center.props.style.width, 72);
  assert.equal(center.props.style.alignItems, 'center');
  assert.equal(findAll(center, (n) => n.props?.accessibilityLabel === 'Crear tarea').length, 1);
  const selected = tabs(left)[1];
  assert.equal(selected.props.accessibilityState.selected, true);
  tabs(right)[1].props.onPress();
  assert.equal(navigated, 'profile');
  assert.equal(findAll(tree, (n) => n.props?.accessibilityLabel === 'task-created').length, 0);
});

test('Inicio mantiene la tarea destacada y la racha semanal y enlaza con Mis tareas', () => {
  const app = harness({
    '@/components/home/TaskCard': component('TaskCard'),
    '@/components/home/WeeklyStreak': component('WeeklyStreak'),
    '@/components/home/HomeEmptyFocus': component('HomeEmptyFocus'),
  });
  const Home = app.load('components/home/HomeTaskList').default;
  const tasks = [task('first'), task('second', { dueDate: '2026-12-11' })];
  const tree = app.render(Home, { header: null, tasks, allTasks: tasks, completions: [], loading: false, error: '', saveError: '', busyId: null, onRetry: () => {}, onComplete: () => {}, onDelete: () => {} });
  assert.equal(findAll(tree, (n) => n.type === 'TaskCard').length, 1);
  assert.equal(findAll(tree, (n) => n.type === 'WeeklyStreak').length, 1);
  assert.equal(findAll(tree, (n) => n.type === 'Link' && n.props.href === '/my-tasks').length, 1);
});
