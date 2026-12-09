import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState, type ReactNode } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import CalendarSyncStatus from '@/components/home/CalendarSyncStatus';
import HomeEmptyFocus from '@/components/home/HomeEmptyFocus';
import TaskCard from '@/components/home/TaskCard';
import WeeklyStreak from '@/components/home/WeeklyStreak';
import { ErrorState, LoadingState } from '@/components/ui/DataState';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { Task, TaskCompletion } from '@/types/tasks';
import { organizeHomeTasks } from '@/utils/homeTasks';
import { calculateProgress, getTaskStatus } from '@/utils/tasks';

const REFRESH_INTERVAL_MS = 60 * 1000;

type Props = {
  header: ReactNode;
  tasks: Task[];
  allTasks: Task[];
  completions: TaskCompletion[];
  loading: boolean;
  error: string;
  saveError: string;
  busyId: string | null;
  onRetry: () => void;
  onComplete: (taskId: string) => void;
  onDelete: (taskId: string) => void;
};

export default function HomeTaskList({
  header, tasks, allTasks, completions, loading, error, saveError, busyId, onRetry, onComplete, onDelete,
}: Props) {
  const theme = useTheme();
  const styles = getStyles(theme);
  const ready = !loading && !error;
  const completedIds = new Set(completions.map((entry) => entry.taskId));
  const completionByTask = new Map(completions.map((entry) => [entry.taskId, entry]));
  const { priority, remaining } = organizeHomeTasks(tasks, completedIds);
  const [expanded, setExpanded] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <FlatList
      style={styles.list}
      data={ready && expanded ? remaining : []}
      keyExtractor={(task) => task.id}
      extraData={now}
      contentContainerStyle={styles.listContent}
      ListHeaderComponentStyle={ready && !expanded ? styles.closedHeader : styles.expandedHeader}
      ItemSeparatorComponent={TaskSeparator}
      ListHeaderComponent={
        <View style={[styles.header, ready && !expanded && styles.closedHeader]}>
          {header}
          <CalendarSyncStatus />
          {loading && <LoadingState />}
          {!!error && <ErrorState message={error} onRetry={onRetry} />}
          {!!saveError && <ErrorState message={saveError} />}
          {ready && <>
            {priority ? <TaskCard key={priority.id} task={priority}
                status={getTaskStatus(priority, completionByTask.get(priority.id), now)} featured
                busy={busyId === priority.id} disabled={busyId !== null}
                onComplete={() => onComplete(priority.id)} onDelete={() => onDelete(priority.id)} />
                : <HomeEmptyFocus hasTasks={allTasks.length > 0} />}
            <WeeklyStreak compact progress={calculateProgress(allTasks, completions, new Date(now))} />
            {remaining.length > 0 && <Pressable accessibilityRole="button"
              accessibilityLabel={`${priority ? 'Otras tareas' : 'Tareas completadas'}, ${remaining.length}`}
              accessibilityState={{ expanded }} onPress={() => setExpanded((value) => !value)}
              style={({ pressed }) => [styles.disclosure, pressed && styles.pressed]}>
              <Text style={styles.sectionTitle}>{priority ? 'Otras tareas' : 'Tareas completadas'}</Text>
              <Text style={styles.count}>{remaining.length}</Text>
              <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={theme.colors.textMutedStrong} accessible={false} />
            </Pressable>}
          </>}
        </View>
      }
      renderItem={({ item, index }) => (
        <Animated.View entering={FadeInDown.delay(Math.min(index, 3) * 60)}>
          <TaskCard task={item} status={getTaskStatus(item, completionByTask.get(item.id), now)} busy={busyId === item.id}
            disabled={busyId !== null} onComplete={() => onComplete(item.id)} onDelete={() => onDelete(item.id)} />
        </Animated.View>
      )}
    />
  );
}

function TaskSeparator() {
  const styles = getStyles(useTheme());
  return <View style={styles.separator} />;
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  list: { flex: 1, width: '100%', maxWidth: theme.layout.maxWidth },
  listContent: { flexGrow: 1, paddingBottom: theme.spacing.xl },
  header: { gap: theme.spacing.lg },
  closedHeader: { flexGrow: 1, justifyContent: 'space-between' },
  expandedHeader: { paddingBottom: theme.spacing.md },
  disclosure: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm,
    minHeight: 56, paddingHorizontal: theme.spacing.lg, borderTopWidth: 1, borderBottomWidth: 1, borderColor: theme.colors.border },
  sectionTitle: { ...theme.typography.label, flex: 1, color: theme.colors.text, fontSize: theme.text.body, lineHeight: 22 },
  count: { ...theme.typography.label, color: theme.colors.textMutedStrong, fontSize: theme.text.small },
  pressed: { backgroundColor: theme.colors.surfaceMuted },
  separator: { height: theme.spacing.md },
}));
