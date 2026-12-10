const assert = require('node:assert/strict');
const test = require('node:test');
const React = require('react');
const { createSourceLoader } = require('./helpers/loadSource.cjs');

const settle = () => new Promise((resolve) => setImmediate(resolve));

function providerHarness(store = new Map(), options = {}) {
  const slots = [];
  let cursor = 0;
  let effects = [];
  const writes = [];
  const load = createSourceLoader({
    react: {
      ...React,
      useCallback: (fn) => fn,
      useState: (initial) => {
        const position = cursor++;
        if (!(position in slots)) slots[position] = initial;
        return [slots[position], (value) => { slots[position] = typeof value === 'function' ? value(slots[position]) : value; }];
      },
      useRef: (initial) => {
        const position = cursor++;
        if (!(position in slots)) slots[position] = { current: initial };
        return slots[position];
      },
      useEffect: (fn, deps) => {
        const position = cursor++;
        const previous = slots[position];
        if (!previous || deps.some((value, i) => value !== previous.deps[i])) {
          previous?.cleanup?.();
          const effect = { deps };
          slots[position] = effect;
          effects.push(() => { effect.cleanup = fn(); });
        }
      },
    },
    'react/jsx-runtime': require('react/jsx-runtime'),
    '@react-native-async-storage/async-storage': { __esModule: true, default: {
      getItem: async (key) => {
        if (options.failRead) throw new Error('read failed');
        return store.get(key) ?? null;
      },
      setItem: async (key, value) => {
        writes.push({ key, value });
        if (options.failWrite) throw new Error('write failed');
        if (options.waitForWrite) await options.waitForWrite;
        store.set(key, value);
      },
    } },
  });
  const { OnboardingProvider } = load('context/OnboardingContext.tsx');
  function render() {
    cursor = 0;
    const element = OnboardingProvider({ children: null });
    const pendingEffects = effects;
    effects = [];
    pendingEffects.forEach((effect) => effect());
    return element.props.value;
  }
  return { render, load, writes, store };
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

test('una instalación nueva espera la lectura y muestra el recorrido sin marcarlo como terminado', async () => {
  const app = providerHarness();
  assert.equal(app.render().status, 'loading');
  await settle();
  assert.equal(app.render().status, 'needed');
  assert.equal(app.writes.length, 0);
  const reopened = providerHarness(app.store);
  reopened.render();
  await settle();
  assert.equal(reopened.render().status, 'needed');
});

test('al terminar se guarda la preferencia y una nueva ejecución omite el recorrido', async () => {
  const app = providerHarness();
  app.render();
  await settle();
  await app.render().complete();
  assert.equal(app.render().status, 'completed');
  const reopened = providerHarness(app.store);
  assert.equal(reopened.render().status, 'loading');
  await settle();
  assert.equal(reopened.render().status, 'completed');
  // Borrar los datos simula una instalación limpia.
  const reinstalled = providerHarness(new Map());
  reinstalled.render();
  await settle();
  assert.equal(reinstalled.render().status, 'needed');
});

test('no sale del recorrido hasta guardar y los toques repetidos comparten una sola escritura', async () => {
  let release;
  const waitForWrite = new Promise((resolve) => { release = resolve; });
  const app = providerHarness(new Map(), { waitForWrite });
  app.render();
  await settle();
  const value = app.render();
  const first = value.complete();
  const second = value.complete();
  assert.equal(first, second);
  assert.equal(app.render().saving, true);
  assert.equal(app.render().status, 'needed');
  assert.equal(app.writes.length, 1);
  release();
  await first;
  assert.equal(app.render().status, 'completed');
  assert.equal(app.render().saving, false);
});

test('una lectura fallida permite reintentar sin tratarla como primera apertura', async () => {
  const options = { failRead: true };
  const app = providerHarness(new Map(), options);
  app.render();
  await settle();
  assert.equal(app.render().status, 'error');
  options.failRead = false;
  app.render().retry();
  assert.equal(app.render().status, 'loading');
  await settle();
  assert.equal(app.render().status, 'needed');
});

test('un guardado fallido conserva el recorrido y permite guardar de nuevo', async () => {
  const options = { failWrite: true };
  const app = providerHarness(new Map(), options);
  app.render();
  await settle();
  await app.render().complete();
  assert.equal(app.render().status, 'needed');
  assert.ok(app.render().saveError);
  assert.equal(app.render().saving, false);
  options.failWrite = false;
  await app.render().complete();
  assert.equal(app.render().status, 'completed');
  assert.equal(app.render().saveError, '');
});

test('los cuatro pasos tienen progreso, Anterior y Saltar; Saltar persiste desde cualquiera', async () => {
  for (const skipAt of [0, 1, 2, 3]) {
    const app = providerHarness();
    let page = 0;
    let saving = false;
    const load = createSourceLoader({
      react: { createContext: () => ({}), useContext: () => null, useState: () => [page, (update) => { page = update(page); }] },
      'react/jsx-runtime': require('react/jsx-runtime'),
      'react-native': { useColorScheme: () => 'dark', StyleSheet: { create: (styles) => styles }, View: 'View', Text: 'Text', Pressable: 'Pressable' },
      '@expo/vector-icons/Ionicons': { __esModule: true, default: 'Icon' },
      '@/components/ui/Button': { __esModule: true, default: 'Button' },
      '@/components/ui/Screen': { __esModule: true, default: 'Screen' },
      '@/context/OnboardingContext': { useOnboarding: () => ({ complete: app.load('storage/onboarding').saveOnboardingCompleted, saving, saveError: '' }) },
    });
    const Tour = load('components/onboarding/OnboardingTour.tsx').default;
    for (let i = 0; i < skipAt; i++) find(Tour(), (n) => n.props?.label === 'Siguiente').props.onPress();
    const screen = Tour();
    const progress = find(screen, (n) => n.props?.accessibilityRole === 'progressbar');
    assert.equal(progress.props.accessibilityValue.now, skipAt + 1);
    assert.equal(progress.props.accessibilityValue.max, 4);
    assert.equal(!!find(screen, (n) => n.props?.label === 'Anterior'), skipAt > 0);
    if (skipAt > 0) {
      find(screen, (n) => n.props?.label === 'Anterior').props.onPress();
      assert.equal(page, skipAt - 1);
      find(Tour(), (n) => n.props?.label === 'Siguiente').props.onPress();
    }
    find(Tour(), (n) => n.props?.accessibilityLabel === 'Saltar introducción').props.onPress();
    await settle();
    const reopened = providerHarness(app.store);
    reopened.render();
    await settle();
    assert.equal(reopened.render().status, 'completed');
    saving = true;
    assert.equal(find(Tour(), (n) => n.props?.accessibilityLabel === 'Saltar introducción').props.disabled, true);
    assert.equal(find(Tour(), (n) => n.type === 'Button' && n.props?.label === 'Guardando…').props.disabled, true);
  }
});

test('Empezar finaliza el último paso y los cuatro temas están explicados', async () => {
  let page = 0;
  let completed = false;
  const load = createSourceLoader({
    react: { createContext: () => ({}), useContext: () => null, useState: () => [page, (update) => { page = update(page); }] },
    'react/jsx-runtime': require('react/jsx-runtime'),
    'react-native': { useColorScheme: () => 'light', StyleSheet: { create: (styles) => styles }, View: 'View', Text: 'Text', Pressable: 'Pressable' },
    '@expo/vector-icons/Ionicons': { __esModule: true, default: 'Icon' },
    '@/components/ui/Button': { __esModule: true, default: 'Button' },
    '@/components/ui/Screen': { __esModule: true, default: 'Screen' },
    '@/context/OnboardingContext': { useOnboarding: () => ({ complete: async () => { completed = true; }, saving: false, saveError: '' }) },
  });
  const { ONBOARDING_STEPS } = load('constants/onboarding');
  assert.equal(ONBOARDING_STEPS.length, 4);
  assert.equal(ONBOARDING_STEPS.map((step) => step.topic).join(','), 'Tarea,Recordatorio,Compromiso,Racha');
  const Tour = load('components/onboarding/OnboardingTour.tsx').default;
  for (let i = 0; i < 3; i++) find(Tour(), (n) => n.props?.label === 'Siguiente').props.onPress();
  assert.equal(completed, false);
  find(Tour(), (n) => n.props?.label === 'Empezar').props.onPress();
  await settle();
  assert.equal(completed, true);
  assert.equal(page, 3);
  // Varios toques antes del siguiente render no deben salir del rango de pasos.
  page = 0;
  const next = find(Tour(), (n) => n.props?.label === 'Siguiente').props.onPress;
  for (let i = 0; i < 8; i++) next();
  assert.equal(page, 3);
  const back = find(Tour(), (n) => n.props?.label === 'Anterior').props.onPress;
  for (let i = 0; i < 8; i++) back();
  assert.equal(page, 0);
});

test('el arranque protege las rutas hasta terminar, espera ambas lecturas y habilita la sesión existente', () => {
  const session = { user: null, loading: false };
  const onboarding = { status: 'needed', retry: () => {} };
  let remindersEnabled;
  const Stack = Object.assign(() => null, { Protected: 'Protected', Screen: 'StackScreen' });
  const load = createSourceLoader({
    '@/styles/global.css': {},
    react: { createContext: () => ({}), useContext: () => null, useEffect: () => {} },
    'react/jsx-runtime': require('react/jsx-runtime'),
    'react-native': { Platform: { OS: 'web' }, useColorScheme: () => 'light' },
    'expo-router': { Stack, SplashScreen: { preventAutoHideAsync: async () => {}, hide: () => {} } },
    'expo-status-bar': { StatusBar: 'StatusBar' },
    'expo-system-ui': { setBackgroundColorAsync: async () => {} },
    '@/components/reminders/WebNotificationBanner': { __esModule: true, default: 'Banner' },
    '@/components/ui/DataState': { ErrorState: 'ErrorState' },
    '@/components/ui/Screen': { __esModule: true, default: 'Screen' },
    '@/context/ThemeProvider': { ThemeProvider: 'ThemeProvider', useThemeSettings: () => ({ loading: false }) },
    '@/context/OnboardingContext': { OnboardingProvider: 'Provider', useOnboarding: () => onboarding },
    '@/context/SessionContext': { SessionProvider: 'SessionProvider', useSession: () => session },
    '@/context/TaskDraftContext': { TaskDraftProvider: 'TaskDraftProvider' },
    '@/hooks/useTaskCalendarSync': { useTaskCalendarSync: () => {} },
    '@/notifications/useReminderNavigation': { useReminderNavigation: (enabled) => { remindersEnabled = enabled; } },
    '@/utils/webShell': { removeWebShell: () => {} },
  });
  const Layout = load('app/_layout.tsx').default;
  function render() {
    const tree = Layout();
    return find(tree, (n) => n.type?.name === 'RootNavigator').type();
  }
  function routes(tree) {
    const names = [];
    function visit(node) {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'Protected' && !node.props.guard) return;
      if (node.type === 'StackScreen') names.push(node.props.name);
      [node.props?.children].flat(Infinity).forEach(visit);
    }
    visit(tree);
    return names;
  }
  assert.deepEqual(routes(render()), ['onboarding']);
  session.user = { id: 'existing-user' };
  assert.deepEqual(routes(render()), ['onboarding']);
  assert.equal(remindersEnabled, false);
  onboarding.status = 'loading';
  assert.equal(render(), null);
  onboarding.status = 'completed';
  session.loading = true;
  assert.equal(render(), null);
  session.loading = false;
  const signedInRoutes = routes(render());
  assert.ok(signedInRoutes.includes('(tabs)'));
  assert.ok(!signedInRoutes.includes('onboarding'));
  assert.equal(remindersEnabled, true);
  session.user = null;
  assert.deepEqual(routes(render()), ['(auth)/start-page', '(auth)/login', '(auth)/register', 'welcome']);
  onboarding.status = 'error';
  assert.equal(render().props.children.type, 'ErrorState');
});
