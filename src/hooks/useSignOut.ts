import { useSession } from '@/context/SessionContext';
import { useTaskDraft } from '@/context/TaskDraftContext';
import { cancelAllTaskReminders } from '@/notifications/taskReminders';

export function useSignOut() {
  const { endSession } = useSession();
  const { resetDraft } = useTaskDraft();

  return async function signOut() {
    await cancelAllTaskReminders().catch(() => undefined);
    await endSession();
    resetDraft();
  };
}
