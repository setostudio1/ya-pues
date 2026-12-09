import { Pressable, StyleSheet, Text, View } from 'react-native';

import { intensityColors, INTENSITY_LABELS } from '@/constants/tasks';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { Intensity } from '@/types/tasks';

export default function IntensityChip({ intensity, selected, onPress }: {
  intensity: Intensity; selected: boolean; onPress: () => void;
}) {
  const theme = useTheme();
  const styles = getStyles(theme);
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={`Intensidad ${INTENSITY_LABELS[intensity]}`} accessibilityState={{ checked: selected }} aria-checked={selected} onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}>
      <View style={[styles.dot, { backgroundColor: intensityColors(theme.colors)[intensity] }]} />
      <Text style={[styles.label, selected && styles.selectedLabel]}>{INTENSITY_LABELS[intensity]}</Text>
    </Pressable>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  chip: { flexBasis: 88, flexGrow: 1, minWidth: 48, minHeight: 48, paddingHorizontal: theme.spacing.sm, paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.full, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: theme.spacing.sm, backgroundColor: theme.colors.card, borderColor: theme.colors.border, borderWidth: 1 },
  selected: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primarySoft },
  dot: { width: 8, height: 8, borderRadius: theme.radius.full },
  label: { ...theme.typography.body, fontSize: theme.text.small, color: theme.colors.text },
  selectedLabel: { ...theme.typography.label, color: theme.colors.primaryDark, textDecorationLine: 'underline' },
  pressed: { opacity: 0.7 },
}));
