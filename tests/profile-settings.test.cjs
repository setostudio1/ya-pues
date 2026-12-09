const assert = require('node:assert/strict');
const test = require('node:test');
const React = require('react');
const { createSourceLoader } = require('./helpers/loadSource.cjs');
const settle = () => new Promise((resolve) => setImmediate(resolve));
const component = (name) => ({ __esModule: true, default: name });

function harness(extra = {}) {
  const slots = [];
  let cursor = 0;
  let effects = [];
  const contexts = new Map();
  const react = {
    ...React,
    useContext: (context) => contexts.get(context) ?? null,
    useCallback: (fn) => fn,
    useState: (initial) => {
      const slot = cursor++;
      if (!(slot in slots)) slots[slot] = typeof initial === 'function' ? initial() : initial;
      return [slots[slot], (value) => { slots[slot] = typeof value === 'function' ? value(slots[slot]) : value; }];
    },
    useRef: (initial) => {
      const slot = cursor++;
      if (!(slot in slots)) slots[slot] = { current: initial };
      return slots[slot];
    },
    useEffect: (fn, deps) => {
      const slot = cursor++;
      const previous = slots[slot];
      if (!previous || deps.some((value, i) => value !== previous.deps[i])) {
        previous?.cleanup?.();
        const effect = { deps };
        slots[slot] = effect;
        effects.push(() => { effect.cleanup = fn(); });
      }
    },
  };
  const load = createSourceLoader({
    react,
    'react/jsx-runtime': require('react/jsx-runtime'),
    'react-native': { useColorScheme: () => 'light', Platform: { OS: 'ios' }, StyleSheet: { create: (styles) => styles }, View: 'View', Text: 'Text', Pressable: 'Pressable' },
    '@/components/ui/Button': component('Button'),
    ...extra,
  });
  function render(Component, props = {}) {
    cursor = 0;
    const result = Component(props);
    const pending = effects;
    effects = [];
    pending.forEach((effect) => effect());
    return result;
  }
  return { load, render, contexts };
}

function find(node, predicate) {
  if (!node || typeof node !== 'object') return null;
  if (predicate(node)) return node;
  for (const child of [node.props?.children].flat(Infinity)) {
    const result = find(child, predicate);
    if (result) return result;
  }
  return null;
}

test('el tema elegido persiste, se restaura y Sistema vuelve a seguir los cambios del celular', async () => {
  const storage = new Map();
  let system = 'light';
  let override = 'auto';
  function app() {
    return harness({
      'react-native': { useColorScheme: () => override === 'auto' ? system : override, Platform: { OS: 'ios' }, Appearance: { setColorScheme: (mode) => { override = mode; } } },
      '@react-native-async-storage/async-storage': {
        getItem: async (key) => storage.get(key) ?? null,
        setItem: async (key, value) => { storage.set(key, value); },
      },
    });
  }
  const first = app();
  const Provider = first.load('context/ThemeProvider').ThemeProvider;
  const render = () => first.render(Provider).props.value;
  assert.equal(render().loading, true);
  await settle();
  assert.equal(render().preference, 'system');
  await render().selectTheme('dark');
  assert.equal(render().theme.scheme, 'dark');
  assert.equal(override, 'dark');
  const reopened = app();
  const ReopenedProvider = reopened.load('context/ThemeProvider').ThemeProvider;
  const again = () => reopened.render(ReopenedProvider).props.value;
  again();
  await settle();
  assert.equal(again().preference, 'dark');
  assert.equal(again().theme.scheme, 'dark');
  await again().selectTheme('light');
  assert.equal(again().theme.scheme, 'light');
  system = 'dark';
  assert.equal(again().theme.scheme, 'light');
  await again().selectTheme('system');
  again();
  assert.equal(override, 'auto');
  assert.equal(again().theme.scheme, 'dark');
  system = 'light';
  assert.equal(again().theme.scheme, 'light');
});

test('un error de tema permite reintentar y no aplica una elección que no pudo guardarse', async () => {
  let failRead = true;
  let failWrite = true;
  const app = harness({
    'react-native': { useColorScheme: () => 'light', Platform: { OS: 'ios' }, Appearance: { setColorScheme: () => {} } },
    '@react-native-async-storage/async-storage': {
      getItem: async () => { if (failRead) throw new Error('read'); return 'system'; },
      setItem: async () => { if (failWrite) throw new Error('write'); },
    },
  });
  const Provider = app.load('context/ThemeProvider').ThemeProvider;
  const render = () => app.render(Provider).props.value;
  render();
  await settle();
  assert.equal(render().loading, false);
  assert.ok(render().error);
  await render().selectTheme('dark');
  assert.equal(render().preference, 'system');
  assert.ok(render().error);
  failRead = false;
  failWrite = false;
  await render().selectTheme('dark');
  assert.equal(render().preference, 'dark');
  assert.equal(render().error, '');
});

test('las pantallas reciben el tema compartido en lugar del tema del sistema cuando hay una elección manual', () => {
  const app = harness();
  const { ThemeContext } = app.load('context/ThemeContext');
  const { themes } = app.load('constants/theme');
  app.contexts.set(ThemeContext, { theme: themes.dark });
  assert.equal(app.load('hooks/useTheme').useTheme(), themes.dark);
});

test('Cerrar sesión exige confirmar; Cancelar no ejecuta ninguna acción y no se duplica la confirmación', async () => {
  const calls = [];
  let release;
  const ended = new Promise((resolve) => { release = resolve; });
  const app = harness({
    '@/context/SessionContext': { useSession: () => ({ endSession: async () => { calls.push('endSession'); await ended; } }) },
    '@/context/TaskDraftContext': { useTaskDraft: () => ({ resetDraft: () => calls.push('resetDraft') }) },
    '@/notifications/taskReminders': { cancelAllTaskReminders: async () => { calls.push('cancelReminders'); } },
  });
  const Section = app.load('components/profile/SignOutSection').default;
  const render = () => app.render(Section);
  find(render(), (n) => n.props?.label === 'Cerrar sesión').props.onPress();
  assert.deepEqual(calls, []);
  assert.ok(find(render(), (n) => n.props?.label === 'Sí, cerrar sesión'));
  find(render(), (n) => n.props?.label === 'Cancelar').props.onPress();
  assert.deepEqual(calls, []);
  assert.equal(find(render(), (n) => n.props?.label === 'Sí, cerrar sesión'), null);
  find(render(), (n) => n.props?.label === 'Cerrar sesión').props.onPress();
  const confirm = find(render(), (n) => n.props?.label === 'Sí, cerrar sesión').props.onPress;
  confirm();
  confirm();
  await settle();
  assert.deepEqual(calls, ['cancelReminders', 'endSession']);
  assert.equal(find(render(), (n) => n.props?.label === 'Cancelar').props.disabled, true);
  release();
  await settle();
  assert.deepEqual(calls, ['cancelReminders', 'endSession', 'resetDraft']);
});

test('si falla el cierre de sesión se conserva el borrador y se puede reintentar', async () => {
  let fails = true;
  let resets = 0;
  const app = harness({
    '@/context/SessionContext': { useSession: () => ({ endSession: async () => { if (fails) throw new Error('session'); } }) },
    '@/context/TaskDraftContext': { useTaskDraft: () => ({ resetDraft: () => { resets++; } }) },
    '@/notifications/taskReminders': { cancelAllTaskReminders: async () => {} },
  });
  const Section = app.load('components/profile/SignOutSection').default;
  const render = () => app.render(Section);
  find(render(), (n) => n.props?.label === 'Cerrar sesión').props.onPress();
  find(render(), (n) => n.props?.label === 'Sí, cerrar sesión').props.onPress();
  await settle();
  assert.ok(find(render(), (n) => n.props?.accessibilityRole === 'alert' && /No pudimos/.test(n.props.children)));
  assert.equal(resets, 0);
  fails = false;
  find(render(), (n) => n.props?.label === 'Sí, cerrar sesión').props.onPress();
  await settle();
  assert.equal(resets, 1);
});

test('Perfil muestra la cuenta, los ajustes reales, la política y la versión de Ya Pues', () => {
  const app = harness({
    'expo-constants': { expoConfig: { version: '1.5.0' } },
    '@/context/SessionContext': { useSession: () => ({ user: { name: 'Ana Pérez', email: 'ana@example.com' } }) },
    '@/components/profile/SignOutSection': component('SignOutSection'),
    '@/components/profile/ThemeSettingsCard': component('ThemeSettingsCard'),
    '@/components/reminders/ReminderSettings': component('ReminderSettings'),
    '@/components/ui/PrivacyPolicyLink': component('PrivacyPolicyLink'),
    '@/components/ui/Screen': component('Screen'),
    '@/components/ui/ScreenHeader': component('ScreenHeader'),
  });
  const Profile = app.load('components/profile/ProfileSettings').default;
  const tree = app.render(Profile);
  for (const text of ['Ana Pérez', 'ana@example.com']) assert.ok(find(tree, (n) => n.props?.children === text));
  assert.ok(find(tree, (n) => Array.isArray(n.props?.children) && n.props.children.join('') === 'Versión 1.5.0'));
  for (const type of ['ThemeSettingsCard', 'ReminderSettings', 'PrivacyPolicyLink', 'SignOutSection']) assert.ok(find(tree, (n) => n.type === type));
});

test('Inicio no contiene la acción de cerrar sesión y la pestaña Perfil tiene navegación accesible', () => {
  const app = harness({
    'expo-image': { Image: 'Image' },
    '@/assets/images/home/mascot.png': 1,
    '@expo/vector-icons/Ionicons': component('Icon'),
    'expo-router': { Link: 'Link' },
  });
  const Header = app.load('components/home/HomeHeader').default;
  assert.equal(find(app.render(Header, { name: 'Ana' }), (n) => n.props?.accessibilityLabel === 'Cerrar sesión'), null);
  const Nav = app.load('components/ui/BottomNav').default;
  const routes = ['index', 'streak', 'task-created', 'profile'].map((name) => ({ key: name, name }));
  const descriptors = Object.fromEntries(routes.map((route) => [route.key, { options: { title: { index: 'Inicio', streak: 'Racha', profile: 'Perfil' }[route.name] ?? route.name } }]));
  let navigated;
  const nav = app.render(Nav, { state: { routes, index: 0 }, descriptors, insets: { bottom: 0 }, emitter: { emit: () => ({ defaultPrevented: false }) }, navigateToTab: (key) => { navigated = key; } });
  const tab = find(nav, (n) => n.props?.accessibilityLabel === 'Perfil');
  assert.ok(tab);
  assert.equal(tab.props.accessibilityRole, 'tab');
  tab.props.onPress();
  assert.equal(navigated, 'profile');
  assert.equal(find(nav, (n) => n.props?.accessibilityLabel === 'task-created'), null);
});
