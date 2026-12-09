import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  name: string;
};

function greetingFor(hour: number) {
  if (hour < 12) return 'Buen día';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function HomeHeader({ name }: Props) {
  const styles = getStyles(useTheme());
  const [greeting] = useState(() => greetingFor(new Date().getHours()));

  return (
    <View style={styles.container}>
      <View style={styles.greetingRow}>
        <View style={styles.greetingCopy}>
          <Text accessibilityRole="header" style={styles.greeting}>{greeting}, {name}</Text>
          <Text style={styles.question}>¿Qué tienes que hacer hoy?</Text>
        </View>
        <Image source={require('@/assets/images/home/mascot.png')}
          contentFit="contain" accessible={false} accessibilityLabel="" priority="high" loading="eager" style={styles.mascot} />
      </View>
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  container: { gap: theme.spacing.md },
  greetingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.lg },
  greetingCopy: { flex: 1, gap: theme.spacing.sm },
  greeting: { ...theme.typography.title, color: theme.colors.text, fontSize: theme.text.subtitle, lineHeight: 30 },
  question: { ...theme.typography.body, fontSize: theme.text.small, lineHeight: 20, color: theme.colors.textMutedStrong },
  mascot: { width: 88, height: 81 },
}));
