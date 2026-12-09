import { StyleSheet, TextInput, View } from 'react-native';

import { TITLE_LENGTH } from '@/constants/tasks';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
};

export default function FillForm({ value, onChangeText }: Props) {
  const theme = useTheme();
  const styles = getStyles(theme);
  return (
    <View style={styles.container}>
      <TextInput
        accessibilityLabel="Nombre de la tarea"
        style={styles.input}
        placeholder="Ej. Hacer tarea de taller con Seto"
        placeholderTextColor={theme.colors.textMuted}
        value={value}
        onChangeText={onChangeText}
        maxLength={TITLE_LENGTH.max}
        multiline
      />
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  container: { backgroundColor: theme.colors.card, borderRadius: theme.radius.md,
    padding: theme.spacing.lg, minHeight: 176, borderWidth: 1, borderColor: theme.colors.cardDepth },
  input: { ...theme.typography.body, minHeight: 132, fontSize: theme.text.heading, lineHeight: 29,
    color: theme.colors.text, textAlignVertical: 'top' },
}));
