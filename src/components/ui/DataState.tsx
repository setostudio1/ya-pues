import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import Button from '@/components/ui/Button';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function LoadingState() {
  const theme = useTheme();
  const styles = getStyles(theme);
  return <View style={styles.container}><ActivityIndicator color={theme.colors.primary} /><Text style={styles.text}>Cargando tus datos…</Text></View>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const styles = getStyles(useTheme());
  return (
    <View style={[styles.container, styles.errorContainer]}>
      <Text accessibilityRole="alert" style={[styles.text, styles.errorText]}>{message}</Text>
      {onRetry && <Button label="Reintentar" onPress={onRetry} variant="secondary" />}
    </View>
  );
}

export function EmptyState({ message }: { message: string }) {
  const styles = getStyles(useTheme());
  return <View style={styles.container}><Text style={styles.text}>{message}</Text></View>;
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  container: { gap: theme.spacing.md, padding: theme.spacing.xl, borderWidth: 1,
    borderColor: theme.colors.border, borderRadius: theme.radius.lg, backgroundColor: theme.colors.card },
  errorContainer: { backgroundColor: theme.colors.coralSoft, borderColor: theme.colors.coral },
  errorText: { color: theme.colors.dangerInk },
  text: { ...theme.typography.body, color: theme.colors.textMutedStrong, fontSize: theme.text.body },
}));
