import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function HomeEmptyFocus({ hasTasks }: { hasTasks: boolean }) {
  const styles = getStyles(useTheme());
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>{hasTasks ? 'No tienes tareas pendientes' : 'Todavía no tienes tareas'}</Text>
      <Button label="Crear tarea" onPress={() => router.push(ROUTES.setDate)} />
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  card: { padding: theme.spacing.lg, gap: theme.spacing.md, borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.primarySoft, borderWidth: 1, borderColor: theme.colors.border },
  title: { ...theme.typography.title, fontSize: theme.text.heading, lineHeight: 26, color: theme.colors.text },
}));
