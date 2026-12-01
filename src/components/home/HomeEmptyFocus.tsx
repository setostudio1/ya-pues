import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { theme } from '@/constants/theme';

export default function HomeEmptyFocus({ hasTasks }: { hasTasks: boolean }) {
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>{hasTasks ? 'No tienes tareas pendientes' : 'Todavía no tienes tareas'}</Text>
      <Button label="Crear tarea" onPress={() => router.push(ROUTES.setDate)} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: theme.spacing.lg, gap: theme.spacing.md, borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.primarySoft, borderWidth: 1, borderColor: theme.colors.border },
  title: { ...theme.typography.title, fontSize: theme.text.heading, lineHeight: 26, color: theme.colors.text },
});
