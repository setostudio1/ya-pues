export const STREAK_BADGES = [
  { days: 3, title: 'Primer impulso', icon: 'ribbon-outline' },
  { days: 7, title: 'Una semana', icon: 'trophy-outline' },
  { days: 30, title: 'Hábito firme', icon: 'medal-outline' },
] as const;

export type StreakMilestone = (typeof STREAK_BADGES)[number]['days'];
