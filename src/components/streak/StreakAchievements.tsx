import StreakBadges from '@/components/streak/StreakBadges';
import { ErrorState, LoadingState } from '@/components/ui/DataState';
import { useStreakBadges } from '@/hooks/useStreakBadges';
import type { Task, TaskCompletion } from '@/types/tasks';

export default function StreakAchievements({ tasks, completions }: { tasks: Task[]; completions: TaskCompletion[] }) {
  const { earned, loading, error, retry } = useStreakBadges(tasks, completions);
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={retry} />;
  return <StreakBadges earned={earned} />;
}
