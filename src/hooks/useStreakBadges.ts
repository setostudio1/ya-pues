import { useEffect, useState } from 'react';

import type { StreakMilestone } from '@/constants/streakBadges';
import { useSession } from '@/context/SessionContext';
import { syncStreakBadges } from '@/storage/streakBadges';
import type { Task, TaskCompletion } from '@/types/tasks';

type Snapshot = {
  userId: string;
  tasks: Task[];
  completions: TaskCompletion[];
  attempt: number;
  earned: StreakMilestone[];
  error: string;
};

export function useStreakBadges(tasks: Task[], completions: TaskCompletion[]) {
  const { user } = useSession();
  const userId = user?.id;
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    syncStreakBadges(userId, tasks, completions)
      .then((earned) => { if (active) setSnapshot({ userId, tasks, completions, attempt, earned, error: '' }); })
      .catch(() => { if (active) setSnapshot({ userId, tasks, completions, attempt, earned: [], error: 'No pudimos cargar o guardar tus insignias. Vuelve a intentar.' }); });
    return () => { active = false; };
  }, [userId, tasks, completions, attempt]);

  const current = snapshot?.userId === userId && snapshot?.tasks === tasks
    && snapshot?.completions === completions && snapshot?.attempt === attempt;
  return {
    earned: current ? snapshot.earned : [],
    loading: !!userId && !current,
    error: current ? snapshot.error : '',
    retry: () => setAttempt((value) => value + 1),
  };
}
