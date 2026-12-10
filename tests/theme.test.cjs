const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const test = require('node:test');
const { createSourceLoader } = require('./helpers/loadSource.cjs');

function setup() {
  let scheme = 'light';
  const load = createSourceLoader({
    react: { createContext: () => ({}), useContext: () => null },
    'react-native': {
      useColorScheme: () => scheme,
      StyleSheet: { create: (styles) => styles },
      View: 'View', Text: 'Text', Pressable: 'Pressable', TextInput: 'TextInput',
    },
    'react/jsx-runtime': require('react/jsx-runtime'),
  });
  return { load, setScheme: (value) => { scheme = value; } };
}

function contrast(a, b) {
  function luminance(hex) {
    const rgb = hex.slice(1).match(/../g).map((v) => parseInt(v, 16) / 255)
      .map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  }
  const values = [luminance(a), luminance(b)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test('las dos paletas comparten los tokens actuales y conservan los 34 colores claros originales', () => {
  const { load } = setup();
  const { lightColors, darkColors } = load('constants/colors');
  assert.equal(Object.keys(lightColors).length, 35); // #61 añadió streakProgress.
  assert.deepEqual(Object.keys(darkColors).sort(), Object.keys(lightColors).sort());
  const { streakProgress, ...originalLightColors } = lightColors;
  assert.ok(streakProgress);
  assert.equal(crypto.createHash('sha256').update(JSON.stringify(originalLightColors)).digest('hex'), 'c4c4ec8a800e0bdfec2ec98c803d5d38778861b209febe55658cc9794f2a0630');
});

test('los textos oscuros tienen al menos 4.5:1 en las superficies que usan', () => {
  const { load } = setup();
  const { darkColors: c } = load('constants/colors');
  const pairs = [
    ...['background', 'card', 'surfaceMuted'].flatMap((bg) =>
      ['text', 'textMuted', 'textMutedStrong', 'primary', 'successInk', 'dangerInk', 'streakRingStrong'].map((fg) => [fg, bg])),
    ['primaryDark', 'primarySoft'], ['primaryDark', 'accentSoft'],
    ['successInk', 'mintSoft'], ['dangerInk', 'coralSoft'],
    ['card', 'primary'], ['card', 'primaryDark'], ['card', 'dangerInk'],
    ['background', 'accent'],
  ];
  for (const [fg, bg] of pairs) assert.ok(contrast(c[fg], c[bg]) >= 4.5, `${fg}/${bg}: ${contrast(c[fg], c[bg]).toFixed(2)}`);
});

test('el tema cambia en ambos sentidos y usa claro cuando el sistema no informa un modo', () => {
  const { load, setScheme } = setup();
  const { useTheme } = load('hooks/useTheme');
  const { themes, createThemedStyles } = load('constants/theme');
  const styles = createThemedStyles((theme) => ({ backgroundColor: theme.colors.card }));
  assert.equal(useTheme(), themes.light);
  const firstStyles = styles(useTheme());
  setScheme('dark');
  assert.equal(useTheme(), themes.dark);
  assert.equal(styles(useTheme()).backgroundColor, themes.dark.colors.card);
  setScheme('light');
  assert.equal(styles(useTheme()), firstStyles);
  setScheme(null);
  assert.equal(useTheme(), themes.light);
});

test('campos, etiquetas y opciones seleccionadas se actualizan sin perder sus valores', () => {
  const { load, setScheme } = setup();
  const InputField = load('components/ui/InputField.tsx').default;
  const OptionCard = load('components/ui/OptionCard.tsx').default;
  const ScreenHeader = load('components/ui/ScreenHeader.tsx').default;
  const { themes } = load('constants/theme');
  for (const mode of ['light', 'dark', 'light']) {
    setScheme(mode);
    const colors = themes[mode].colors;
    const input = InputField({ label: 'Tarea', value: 'Leer de noche', error: 'Revisa el plazo' });
    const field = input.props.children[1];
    assert.equal(field.props.value, 'Leer de noche');
    assert.equal(field.props.placeholderTextColor, colors.textMuted);
    assert.equal(field.props.style[0].backgroundColor, colors.surfaceMuted);
    assert.equal(field.props.style[0].color, colors.text);
    assert.equal(field.props.style.at(-1).borderColor, colors.dangerInk);
    const option = OptionCard({ label: 'Foto', selected: true, onPress: () => {} });
    assert.equal(option.props.style({ pressed: false })[1].backgroundColor, colors.primarySoft);
    assert.equal(option.props.children.props.style[1].color, colors.primaryDark);
    const header = ScreenHeader({ title: 'Racha' });
    assert.equal(header.props.children[1].props.style.color, colors.text);
  }
});

test('intensidades y avisos resuelven sus colores desde la paleta activa', () => {
  const { load } = setup();
  const { darkColors } = load('constants/colors');
  const { intensityColors } = load('constants/tasks');
  const { webReminderAccents } = load('constants/reminders');
  assert.equal(intensityColors(darkColors).high, darkColors.intensityHigh);
  assert.equal(webReminderAccents(darkColors).personal.color, darkColors.dangerInk);
});
