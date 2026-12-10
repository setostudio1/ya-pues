import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CalendarSyncStatus from '@/components/home/CalendarSyncStatus';
import TaskCard from '@/components/home/TaskCard';
import Button from '@/components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/DataState';
import ScreenHeader from '@/components/ui/ScreenHeader';
import { ROUTES } from '@/constants/routes';
import { createThemedStyles } from '@/constants/theme';
import { useStoredTasks } from '@/hooks/useStoredTasks';
import { useTaskActions } from '@/hooks/useTaskActions';
import { useTaskReminderSync } from '@/hooks/useTaskReminderSync';
import { useTheme } from '@/hooks/useTheme';
import { organizeMyTasks } from '@/utils/myTasks';

export default function MyTasks() {
  const styles = getStyles(useTheme());
  const { tasks, allTasks, completions, loading, error, reload } = useStoredTasks();
  const { busyId, saveError, completeTask, deleteTask } = useTaskActions(reload);
  useTaskReminderSync(tasks, completions, loading);
  const [filter, setFilter] = useState<'pending' | 'history'>('pending');
  const [now, setNow] = useState(() => Date.now());
  useFocusEffect(useCallback(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 60 * 1000);
    return () => clearInterval(timer);
  }, []));
  const groups = organizeMyTasks(allTasks, completions, now);
  const ready = !loading && !error;
  const isHistory = filter === 'history';

  return (
    <SafeAreaView nativeID="ya-tab-screen" edges={['top', 'left', 'right']} style={styles.screen}>
      <FlatList
        style={styles.list} contentContainerStyle={styles.content}
        data={ready ? groups[filter] : []} keyExtractor={(entry) => entry.task.id}
        extraData={{ now, busyId, filter }}
        ListHeaderComponent={<View style={styles.header}>
          <ScreenHeader title="Mis tareas" description="Tus pendientes y tu historial, en un solo lugar." />
          <View accessibilityRole="tablist" accessibilityLabel="Filtrar mis tareas" style={styles.filters}>
            {(['pending', 'history'] as const).map((value) => (
              <Pressable key={value} accessibilityRole="tab" accessibilityState={{ selected: filter === value }}
                accessibilityLabel={`${value === 'pending' ? 'Pendientes' : 'Historial'}, ${groups[value].length} ${groups[value].length === 1 ? 'tarea' : 'tareas'}`}
                onPress={() => setFilter(value)} style={[styles.filter, filter === value && styles.selectedFilter]}>
                <Text style={[styles.filterText, filter === value && styles.selectedText]}>
                  {value === 'pending' ? 'Pendientes' : 'Historial'} ({groups[value].length})
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.caption}>{isHistory
            ? 'Aquí se conservan tus tareas completadas, incluidas las archivadas.'
            : 'Incluye las tareas vencidas que todavía no has completado.'}</Text>
          <CalendarSyncStatus />
          {loading && <LoadingState />}
          {!!error && <ErrorState message={error} onRetry={() => { void reload(); }} />}
          {!!saveError && <ErrorState message={saveError} />}
        </View>}
        ListEmptyComponent={ready ? <View style={styles.empty}>
          <EmptyState message={isHistory ? 'Las tareas que completes aparecerán aquí.' : 'No tienes tareas pendientes. ¡Estás al día!'} />
          {!isHistory && <Link href={ROUTES.setDate} asChild><Button label="Crear tarea" /></Link>}
        </View> : undefined}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => <View style={styles.entry}>
          <TaskCard task={item.task} status={item.status} readOnly={!!item.task.archivedAt}
            busy={busyId === item.task.id} disabled={busyId !== null}
            onComplete={() => { void completeTask(item.task.id); }} onDelete={() => { void deleteTask(item.task.id); }} />
          {item.completion && <Text style={styles.caption}>
            Completada el {item.completion.date.split('-').reverse().join('/')}
            {item.status === 'completedLate' ? ' · Fuera de plazo' : ''}
            {item.task.archivedAt ? ' · Archivada' : ''}
          </Text>}
        </View>}
      />
    </SafeAreaView>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  list: { width: '100%', maxWidth: theme.layout.maxWidth, alignSelf: 'center', flex: 1 },
  content: { flexGrow: 1, padding: theme.spacing.xl },
  header: { gap: theme.spacing.md, paddingBottom: theme.spacing.lg },
  filters: { flexDirection: 'row', gap: theme.spacing.sm },
  filter: { flex: 1, minHeight: 48, padding: theme.spacing.md, justifyContent: 'center', alignItems: 'center',
    borderRadius: theme.radius.md, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.card },
  selectedFilter: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primarySoft },
  filterText: { ...theme.typography.label, color: theme.colors.textMutedStrong, fontSize: theme.text.small, textAlign: 'center' },
  selectedText: { color: theme.colors.primaryDark },
  caption: { ...theme.typography.body, color: theme.colors.textMutedStrong, fontSize: theme.text.caption, lineHeight: 20 },
  empty: { gap: theme.spacing.md },
  entry: { gap: theme.spacing.sm },
  separator: { height: theme.spacing.lg },
}));
