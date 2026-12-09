import { openBrowserAsync } from 'expo-web-browser';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export const PRIVACY_POLICY_URL = 'https://setostudio1.github.io/ya-pues/privacidad.html';

export default function PrivacyPolicyLink({ style }: { style?: StyleProp<ViewStyle> }) {
  const styles = getStyles(useTheme());
  return (
    <Pressable accessibilityRole="link" accessibilityLabel="Política de privacidad"
      accessibilityHint="Abre la política de privacidad de Ya Pues en el navegador."
      onPress={() => { void openBrowserAsync(PRIVACY_POLICY_URL).catch(() => undefined); }}
      style={({ pressed }) => [styles.link, pressed && styles.pressed, style]}>
      <Text style={styles.label}>Política de privacidad</Text>
    </Pressable>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  link: { minWidth: 48, minHeight: 48, justifyContent: 'center', paddingHorizontal: theme.spacing.sm },
  label: { ...theme.typography.label, fontSize: theme.text.small, color: theme.colors.textMutedStrong,
    textDecorationLine: 'underline' },
  pressed: { opacity: 0.7 },
}));
