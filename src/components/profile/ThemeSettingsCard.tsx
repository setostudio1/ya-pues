import { StyleSheet, Text, View } from 'react-native';

import OptionCard from '@/components/ui/OptionCard';
import { createThemedStyles } from '@/constants/theme';
import { useThemeSettings } from '@/context/ThemeProvider';
import { useTheme } from '@/hooks/useTheme';
import type { ThemePreference } from '@/storage/theme';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Sistema' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
];

export default function ThemeSettingsCard() {
  const styles = getStyles(useTheme());
  const { preference, selectTheme, loading, saving, error } = useThemeSettings();
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.heading}>Tema</Text>
      <Text style={styles.description}>Sistema sigue la apariencia de tu celular. También puedes elegir un tema para Ya Pues.</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Tema de la aplicación" style={styles.options}>
        {OPTIONS.map((option) => <OptionCard key={option.value} label={option.label}
          selected={preference === option.value} disabled={loading || saving}
          onPress={() => { void selectTheme(option.value); }} />)}
      </View>
      {saving && <Text accessibilityLiveRegion="polite" style={styles.description}>Guardando tema…</Text>}
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  card: { ...theme.surfaces.card, gap: theme.spacing.md },
  heading: { ...theme.typography.heading, fontSize: theme.text.body, color: theme.colors.text },
  description: { ...theme.typography.body, fontSize: theme.text.small, lineHeight: 22, color: theme.colors.textMutedStrong },
  options: { gap: theme.spacing.sm },
  error: { ...theme.typography.body, fontSize: theme.text.small, color: theme.colors.dangerInk },
}));
