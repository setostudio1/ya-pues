import AsyncStorage from '@react-native-async-storage/async-storage';

import { STREAK_BADGES, type StreakMilestone } from '@/constants/streakBadges';
import type { Task, TaskCompletion } from '@/types/tasks';
import { longestHistoricalStreak } from '@/utils/streakBadges';

const KEY_PREFIX = 'ya-pues:streak-badges:v1:';
let pendingWrite: Promise<unknown> = Promise.resolve();

export async function loadStreakBadges(userId: string): Promise<StreakMilestone[]> {
  if (!userId) return [];
  const saved = await AsyncStorage.getItem(`${KEY_PREFIX}${encodeURIComponent(userId)}`);
  if (saved === null) return [];
  const value: unknown = JSON.parse(saved);
  if (!Array.isArray(value)) throw new Error('Invalid streak badge data.');
  return STREAK_BADGES.filter((badge) => value.includes(badge.days)).map((badge) => badge.days);
}

// Solo añade logros. Ni una racha menor ni un historial vacío pueden revocarlos.
export function syncStreakBadges(userId: string, tasks: readonly Task[], completions: readonly TaskCompletion[], now = new Date()): Promise<StreakMilestone[]> {
  if (!userId) return Promise.resolve([]);
  const ownedTasks = tasks.filter((task) => task.ownerId === undefined || task.ownerId === userId);
  const best = longestHistoricalStreak(ownedTasks, completions, now);
  const result = pendingWrite.then(async () => {
    const previous = await loadStreakBadges(userId);
    const earned = STREAK_BADGES.filter((badge) => previous.includes(badge.days) || best >= badge.days).map((badge) => badge.days);
    if (earned.some((days) => !previous.includes(days))) {
      await AsyncStorage.setItem(`${KEY_PREFIX}${encodeURIComponent(userId)}`, JSON.stringify(earned));
    }
    return earned;
  });
  pendingWrite = result.catch(() => undefined);
  return result;
}
