import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { STREAK_BADGES, type StreakMilestone } from '@/constants/streakBadges';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function StreakBadges({ earned }: { earned: readonly StreakMilestone[] }) {
  const theme = useTheme();
  const styles = getStyles(theme);
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>Tus insignias</Text>
      <Text accessibilityLiveRegion="polite" style={styles.description}>{earned.length} de {STREAK_BADGES.length} ganadas. Cada día cuenta.</Text>
      {STREAK_BADGES.map((badge) => {
        const unlocked = earned.includes(badge.days);
        return (
          <View key={badge.days} accessible accessibilityRole="image"
            accessibilityLabel={`${badge.title}, ${badge.days} días de racha, ${unlocked ? 'ganada' : 'bloqueada'}`}
            style={[styles.badge, unlocked && styles.unlocked]}>
            <Ionicons name={unlocked ? badge.icon : 'lock-closed-outline'} size={40}
              color={unlocked ? theme.colors.primaryDark : theme.colors.textMuted} accessible={false} />
            <View style={styles.copy}>
              <Text style={[styles.days, unlocked && styles.earnedText]}>{badge.days} días · {badge.title}</Text>
              <Text style={[styles.status, unlocked && styles.earnedText]}>{unlocked ? 'Ganada' : 'Bloqueada'}</Text>
            </View>
            {unlocked && <Ionicons name="checkmark-circle" size={24} color={theme.colors.successInk} accessible={false} />}
          </View>
        );
      })}
      <Text style={styles.description}>Las insignias ganadas son tuyas, aunque se interrumpa la racha.</Text>
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  section: { gap: theme.spacing.md },
  heading: { ...theme.typography.heading, fontSize: theme.text.heading, color: theme.colors.text },
  description: { ...theme.typography.body, fontSize: theme.text.small, lineHeight: 22, color: theme.colors.textMutedStrong },
  badge: { ...theme.surfaces.card, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md },
  unlocked: { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.primary },
  copy: { flex: 1, minWidth: 0, gap: theme.spacing.xs },
  days: { ...theme.typography.label, fontSize: theme.text.body, color: theme.colors.text },
  status: { ...theme.typography.body, fontSize: theme.text.small, color: theme.colors.textMutedStrong },
  earnedText: { color: theme.colors.primaryDark },
}));
