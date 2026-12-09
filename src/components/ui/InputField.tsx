import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = TextInputProps & { label: string; error?: string };

export default function InputField({ label, error, style, multiline, accessibilityHint, ...props }: Props) {
  const theme = useTheme();
  const styles = getStyles(theme);
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={theme.colors.textMuted}
        {...props}
        accessibilityHint={[accessibilityHint, error].filter(Boolean).join('. ') || undefined}
        multiline={multiline}
        style={[styles.input, multiline && styles.multiline, style, !!error && styles.invalidInput]}
      />
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  container: { gap: theme.spacing.sm },
  label: { ...theme.typography.label, color: theme.colors.text, fontSize: theme.text.small, lineHeight: 21 },
  input: { ...theme.typography.body, minHeight: 56, borderWidth: theme.border.standard, borderColor: theme.colors.border,
    borderRadius: theme.radius.md, backgroundColor: theme.colors.surfaceMuted,
    paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.md,
    fontSize: theme.text.body, color: theme.colors.text },
  multiline: { minHeight: 128, textAlignVertical: 'top' },
  invalidInput: { borderColor: theme.colors.dangerInk },
  error: { ...theme.typography.body, color: theme.colors.dangerInk, fontSize: theme.text.small, lineHeight: 20 },
}));
