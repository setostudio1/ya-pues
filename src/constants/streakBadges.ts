export const STREAK_BADGES = [
  { days: 3, title: 'Bien, vas empezando', icon: 'ribbon-outline' },
  { days: 7, title: 'Te lo vas tomando en serio', icon: 'trophy-outline' },
  { days: 30, title: 'Que maquina de hábitos', icon: 'medal-outline' },
] as const;

export type StreakMilestone = (typeof STREAK_BADGES)[number]['days'];
