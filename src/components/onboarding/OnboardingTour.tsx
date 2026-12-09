import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import Button from '@/components/ui/Button';
import Screen from '@/components/ui/Screen';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { createThemedStyles } from '@/constants/theme';
import { useOnboarding } from '@/context/OnboardingContext';
import { useTheme } from '@/hooks/useTheme';

export default function OnboardingTour() {
  const theme = useTheme();
  const styles = getStyles(theme);
  const { complete, saving, saveError } = useOnboarding();
  const [index, setIndex] = useState(0);
  const step = ONBOARDING_STEPS[index];
  const isLast = index === ONBOARDING_STEPS.length - 1;

  return (
    <Screen narrow>
      <View style={styles.toolbar}>
        <Text style={styles.brand}>YA PUES</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Saltar introducción"
          disabled={saving} accessibilityState={{ disabled: saving, busy: saving }}
          onPress={() => { void complete(); }}
          style={({ pressed }) => [styles.skip, (pressed || saving) && styles.dimmed]}>
          <Text style={styles.skipText}>Saltar</Text>
        </Pressable>
      </View>

      <View style={styles.body}>
        <View style={styles.illustration} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={styles.iconCircle}>
            <Ionicons name={step.icon} size={64} color={theme.colors.primary} accessible={false} />
          </View>
          <View style={styles.example}>
            <Text style={styles.exampleTitle}>{step.exampleTitle}</Text>
            <Text style={styles.exampleDetail}>{step.exampleDetail}</Text>
          </View>
        </View>

        <View key={step.topic} style={styles.copy} accessibilityLiveRegion="polite">
          <Text style={styles.topic}>{step.topic.toUpperCase()}</Text>
          <Text accessibilityRole="header" style={styles.title}>{step.title}</Text>
          <Text style={styles.description}>{step.description}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View accessible accessibilityRole="progressbar"
          accessibilityLabel="Progreso de la introducción"
          accessibilityValue={{ min: 1, max: ONBOARDING_STEPS.length, now: index + 1, text: `Paso ${index + 1} de ${ONBOARDING_STEPS.length}` }}
          style={styles.progress}>
          <Text style={styles.progressText}>{index + 1} de {ONBOARDING_STEPS.length}</Text>
          <View style={styles.segments}>
            {ONBOARDING_STEPS.map((item, position) => (
              <View key={item.topic} style={[styles.segment, position <= index && styles.activeSegment]} />
            ))}
          </View>
        </View>
        {!!saveError && <Text accessibilityRole="alert" style={styles.error}>{saveError}</Text>}
        <Button label={saving ? 'Guardando…' : isLast ? 'Empezar' : 'Siguiente'} disabled={saving}
          accessibilityState={{ busy: saving }}
          onPress={() => { if (isLast) void complete(); else setIndex((value) => Math.min(value + 1, ONBOARDING_STEPS.length - 1)); }} />
        {index > 0 && <Button label="Anterior" variant="secondary" disabled={saving}
          onPress={() => setIndex((value) => Math.max(value - 1, 0))} />}
      </View>
    </Screen>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.md },
  brand: { ...theme.typography.title, fontSize: theme.text.heading, color: theme.colors.primary },
  skip: { minWidth: 64, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: theme.spacing.md },
  skipText: { ...theme.typography.label, fontSize: theme.text.small, color: theme.colors.primaryDark, textDecorationLine: 'underline' },
  dimmed: { opacity: 0.5 },
  body: { flexGrow: 1, justifyContent: 'center', gap: theme.spacing.xxl },
  illustration: { backgroundColor: theme.colors.primarySoft, borderRadius: theme.radius.xl,
    alignItems: 'center', gap: theme.spacing.lg, padding: theme.spacing.xl },
  iconCircle: { width: 112, height: 112, borderRadius: theme.radius.full,
    backgroundColor: theme.colors.card, alignItems: 'center', justifyContent: 'center' },
  example: { ...theme.surfaces.card, width: '100%', alignItems: 'center', gap: theme.spacing.xs },
  exampleTitle: { ...theme.typography.label, fontSize: theme.text.body, color: theme.colors.text, textAlign: 'center' },
  exampleDetail: { ...theme.typography.body, fontSize: theme.text.small, color: theme.colors.textMutedStrong, textAlign: 'center' },
  copy: { gap: theme.spacing.md },
  topic: { ...theme.typography.label, fontSize: theme.text.caption, color: theme.colors.primaryDark, letterSpacing: 1.5 },
  title: { ...theme.typography.title, fontSize: theme.text.title, lineHeight: 36, color: theme.colors.text },
  description: { ...theme.typography.body, fontSize: theme.text.body, lineHeight: 26, color: theme.colors.textMutedStrong },
  footer: { gap: theme.spacing.md },
  progress: { gap: theme.spacing.sm, marginBottom: theme.spacing.sm },
  progressText: { ...theme.typography.label, fontSize: theme.text.small, color: theme.colors.textMutedStrong, textAlign: 'center' },
  segments: { flexDirection: 'row', gap: theme.spacing.sm },
  segment: { flex: 1, height: 6, borderRadius: theme.radius.full, backgroundColor: theme.colors.disabled },
  activeSegment: { backgroundColor: theme.colors.primary },
  error: { ...theme.typography.body, fontSize: theme.text.small, color: theme.colors.dangerInk },
}));
