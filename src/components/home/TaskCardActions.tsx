import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { TaskStatus } from '@/types/tasks';

type Props = {
  taskId: string;
  taskTitle: string;
  status: TaskStatus;
  busy: boolean;
  disabled: boolean;
  featured?: boolean;
  onComplete: () => void;
  onDelete: () => void;
};

const COMPLETED_LABELS: Partial<Record<TaskStatus, string>> = {
  completed: 'Completada',
  completedLate: 'Completada fuera de plazo',
};

export default function TaskCardActions({ taskId, taskTitle, status, busy, disabled, featured, onComplete, onDelete }: Props) {
  const theme = useTheme();
  const styles = getStyles(theme);
  const [isConfirming, setIsConfirming] = useState(false);
  const isCompleted = status === 'completed' || status === 'completedLate';
  const removeLabel = isCompleted ? 'Archivar' : 'Eliminar';

  if (isConfirming) {
    return (
      <View style={styles.container}>
        <Text style={[styles.question, featured ? styles.lightText : styles.darkText]}>¿{removeLabel} esta tarea?</Text>
        <View style={styles.row}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Sí, ${removeLabel.toLowerCase()} ${taskTitle}`}
            disabled={disabled} accessibilityState={{ disabled }} onPress={() => { setIsConfirming(false); onDelete(); }}
            style={({ pressed }) => [styles.confirmButton, (pressed || disabled) && styles.dimmed]}>
            <Text style={styles.confirmText}>Sí, {removeLabel.toLowerCase()}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="No, mantener la tarea"
            onPress={() => setIsConfirming(false)} style={({ pressed }) => [styles.confirmButton, styles.cancelButton, pressed && styles.dimmed]}>
            <Text style={[styles.confirmText, styles.darkText]}>Cancelar</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.actionRow}>
      {!isCompleted && <View style={styles.mainAction}>
        <Button label={busy ? 'Guardando…' : 'Completar'}
          accessibilityLabel={`Completar ${taskTitle}`} disabled={disabled} variant="secondary"
          accessibilityState={{ busy }} onPress={onComplete}
          style={[styles.completeButton, featured && styles.featuredButton]} />
      </View>}
      {isCompleted && <Text style={[styles.completed, status === 'completedLate' && styles.completedLate]}>
        {COMPLETED_LABELS[status]}
      </Text>}
      <View style={styles.secondaryActions}>
        {!isCompleted && <Pressable accessibilityRole="button" accessibilityLabel={`Editar ${taskTitle}`} disabled={disabled}
          onPress={() => router.push({ pathname: ROUTES.editTask, params: { id: taskId } })}
          accessibilityState={{ disabled }} style={({ pressed }) => [styles.iconButton, featured && styles.featuredIconButton, (pressed || disabled) && styles.dimmed]}>
          <Ionicons name="create-outline" size={20} color={featured ? theme.colors.card : theme.colors.primaryDark} accessible={false} />
        </Pressable>}
        <Pressable accessibilityRole="button" accessibilityLabel={`${removeLabel} ${taskTitle}`}
          disabled={disabled} accessibilityState={{ disabled }} onPress={() => setIsConfirming(true)}
          style={({ pressed }) => [styles.iconButton, featured && styles.featuredIconButton, (pressed || disabled) && styles.dimmed]}>
          <Ionicons name={isCompleted ? 'archive-outline' : 'trash-outline'} size={20}
            color={featured ? theme.colors.card : isCompleted ? theme.colors.textMutedStrong : theme.colors.dangerInk} accessible={false} />
        </Pressable>
      </View>
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  container: { gap: theme.spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.spacing.sm },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.spacing.sm },
  mainAction: { flexGrow: 1, flexShrink: 1, flexBasis: 112 },
  secondaryActions: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  iconButton: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: theme.radius.sm,
    borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.card },
  darkText: { color: theme.colors.textMutedStrong },
  lightText: { color: theme.colors.card },
  featuredIconButton: { backgroundColor: 'transparent', borderColor: theme.colors.card },
  featuredButton: { backgroundColor: theme.colors.card },
  completeButton: { minHeight: 48, paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.md, borderRadius: theme.radius.sm },
  completed: { ...theme.typography.label, flex: 1, color: theme.colors.successInk, fontSize: theme.text.small },
  completedLate: { color: theme.colors.dangerInk },
  question: { ...theme.typography.label, fontSize: theme.text.small },
  confirmButton: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center',
    borderRadius: theme.radius.sm, backgroundColor: theme.colors.dangerInk, paddingHorizontal: theme.spacing.md },
  cancelButton: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border },
  confirmText: { ...theme.typography.label, fontSize: theme.text.small, color: theme.colors.card },
  dimmed: { opacity: 0.5 },
}));
