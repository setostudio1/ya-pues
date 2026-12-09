import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ROUTES } from '@/constants/routes';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { Task } from '@/types/tasks';
import { taskDueTime } from '@/utils/tasks';

export default function HomeReminders({ tasks, completedIds }: {
  tasks: Task[]; completedIds: ReadonlySet<string>;
}) {
  const theme = useTheme();
  const styles = getStyles(theme);
  const reminders = tasks.filter((task) => !completedIds.has(task.id))
    .sort((a, b) => taskDueTime(a) - taskDueTime(b)).slice(0, 2);

  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>Recordatorios</Text>
        <Text style={styles.caption}>Consulta los avisos de tus próximos compromisos</Text>
      </View>
      <View style={styles.cards}>
        {reminders.map((task) => (
          <Link key={task.id} href={{ pathname: ROUTES.reminderInitial, params: { taskId: task.id } }} asChild>
            <Pressable accessibilityRole="button" accessibilityLabel={`Abrir recordatorio de ${task.title}`}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
              <View style={styles.icon}>
                <Ionicons name="notifications-outline" size={22} color={theme.colors.primary} accessible={false} />
              </View>
              <View style={styles.copy}>
                <Text style={styles.taskTitle}>{task.title}</Text>
                <View style={styles.deadline}>
                  <Ionicons name="time-outline" size={14} color={theme.colors.textMutedStrong} accessible={false} />
                  <Text style={styles.deadlineText}>{task.dueDate.split('-').reverse().join('/')} · {task.dueTime}</Text>
                </View>
              </View>
            </Pressable>
          </Link>
        ))}
        {reminders.length === 0 && <Text style={styles.caption}>No tienes tareas pendientes.</Text>}
      </View>
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  section: { gap: theme.spacing.md },
  heading: { gap: theme.spacing.xs },
  title: { ...theme.typography.title, color: theme.colors.text, fontSize: theme.text.heading, lineHeight: 26 },
  caption: { ...theme.typography.body, color: theme.colors.textMutedStrong, fontSize: theme.text.caption, lineHeight: 20 },
  cards: { flexDirection: theme.directions.homeReminderCards, gap: theme.spacing.md },
  card: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, minHeight: 72,
    backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border,
    borderRadius: theme.radius.md, padding: theme.spacing.md },
  icon: { width: 40, height: 40, borderRadius: theme.radius.sm, backgroundColor: theme.colors.primarySoft,
    alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0, gap: theme.spacing.xs, paddingVertical: theme.spacing.xs },
  taskTitle: { ...theme.typography.label, fontSize: theme.text.small, lineHeight: 20, color: theme.colors.text },
  deadline: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs },
  deadlineText: { ...theme.typography.body, flexShrink: 1, color: theme.colors.textMutedStrong, fontSize: theme.text.caption, lineHeight: 18 },
  pressed: { backgroundColor: theme.colors.surfaceMuted },
}));
