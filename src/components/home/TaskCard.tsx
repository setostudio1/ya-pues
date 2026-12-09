import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import CompanionAvatars from '@/components/home/CompanionAvatars';
import TaskCardActions from '@/components/home/TaskCardActions';
import { INTENSITY_LABELS } from '@/constants/tasks';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { Task, TaskStatus } from '@/types/tasks';

type Props = {
  task: Task;
  status: TaskStatus;
  busy: boolean;
  disabled: boolean;
  featured?: boolean;
  readOnly?: boolean;
  onComplete: () => void;
  onDelete: () => void;
};

export default function TaskCard({ task, status, busy, disabled, featured = false, readOnly = false, onComplete, onDelete }: Props) {
  const theme = useTheme();
  const styles = getStyles(theme);
  const date = task.dueDate.split('-').reverse().join('/');
  const isCompleted = status === 'completed' || status === 'completedLate';
  const isOverdue = status === 'overdue';
  const blueSurface = featured && !isCompleted;
  const deadlineColor = blueSurface ? theme.colors.card : theme.colors.textMutedStrong;
  const statusLabel = isCompleted ? 'Completada' : isOverdue ? 'Plazo vencido' : 'Pendiente';

  return (
    <View style={[styles.card, featured && styles.featuredCard, isCompleted && styles.completedCard, isOverdue && styles.overdueCard]}>
      <View style={styles.topRow}>
        <View style={[styles.badge, blueSurface && styles.featuredBadge, isCompleted && styles.completedBadge, isOverdue && styles.overdueBadge]}>
          <Ionicons name={isCompleted ? 'checkmark-circle' : isOverdue ? 'alert-circle' : 'time-outline'} size={14}
            color={isCompleted ? theme.colors.successInk : isOverdue ? theme.colors.dangerInk : theme.colors.primaryDark} accessible={false} />
          <Text style={[styles.badgeText, isCompleted && styles.successText, isOverdue && styles.dangerText]}>{statusLabel}</Text>
        </View>
        <Text style={[styles.intensity, blueSurface && styles.lightText]}>Intensidad: {INTENSITY_LABELS[task.intensity]}</Text>
      </View>
      <Text accessibilityRole="header" style={[styles.title, featured && styles.featuredTitle, blueSurface && styles.lightText]}>{task.title}</Text>
      <View style={[styles.deadline, blueSurface && styles.featuredDeadline]}>
        <View style={styles.deadlineItem}>
          <Ionicons name="calendar-outline" size={16} color={deadlineColor} accessible={false} />
          <Text accessibilityLabel={`Fecha límite ${date}`} style={[styles.date, blueSurface && styles.lightText]}>{date}</Text>
        </View>
        <View style={styles.deadlineItem}>
          <Ionicons name="time-outline" size={16} color={deadlineColor} accessible={false} />
          <Text accessibilityLabel={`Hora límite ${task.dueTime}`} style={[styles.time, blueSurface && styles.lightText]}>{task.dueTime}</Text>
        </View>
      </View>
      <View style={styles.footer}>
        {!readOnly && <TaskCardActions taskId={task.id} taskTitle={task.title} status={status} busy={busy} disabled={disabled}
          featured={blueSurface} onComplete={onComplete} onDelete={onDelete} />}
        {!!task.companions?.length && <CompanionAvatars companions={task.companions} />}
      </View>
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  card: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border,
    padding: theme.spacing.lg, gap: theme.spacing.md, borderRadius: theme.radius.lg },
  featuredCard: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary, borderLeftColor: theme.colors.primary,
    borderLeftWidth: 4, boxShadow: theme.effects.streakCard },
  completedCard: { borderColor: theme.colors.mint, backgroundColor: theme.colors.card },
  overdueCard: { borderColor: theme.colors.coral, borderLeftColor: theme.colors.coral, borderLeftWidth: 4 },
  topRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.sm },
  badge: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs, alignSelf: 'flex-start',
    paddingVertical: theme.spacing.xs, paddingHorizontal: theme.spacing.sm, borderRadius: theme.radius.full, backgroundColor: theme.colors.primarySoft },
  completedBadge: { backgroundColor: theme.colors.mintSoft },
  featuredBadge: { backgroundColor: theme.colors.accentSoft },
  overdueBadge: { backgroundColor: theme.colors.coralSoft },
  badgeText: { ...theme.typography.label, fontSize: theme.text.caption, color: theme.colors.primaryDark },
  successText: { color: theme.colors.successInk },
  dangerText: { color: theme.colors.dangerInk },
  intensity: { ...theme.typography.body, fontSize: theme.text.caption, lineHeight: 18, color: theme.colors.textMutedStrong, flexShrink: 1 },
  title: { ...theme.typography.title, color: theme.colors.text, fontSize: theme.text.heading, lineHeight: 26 },
  featuredTitle: { fontSize: theme.text.subtitle, lineHeight: 30 },
  deadline: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: theme.spacing.lg, rowGap: theme.spacing.sm,
    padding: theme.spacing.md, borderRadius: theme.radius.sm, backgroundColor: theme.colors.surfaceMuted },
  deadlineItem: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  featuredDeadline: { backgroundColor: 'transparent' },
  lightText: { color: theme.colors.card },
  date: { ...theme.typography.body, color: theme.colors.textMutedStrong, fontSize: theme.text.small, lineHeight: 22 },
  time: { ...theme.typography.label, color: theme.colors.text, fontSize: theme.text.small, lineHeight: 22, fontVariant: ['tabular-nums'] },
  footer: { gap: theme.spacing.sm, paddingTop: theme.spacing.xs },
}));
