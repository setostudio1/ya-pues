import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import PrivacyPolicyLink from '@/components/ui/PrivacyPolicyLink';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  name: string;
  onSignOut: () => void;
};

function greetingFor(hour: number) {
  if (hour < 12) return 'Buen día';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function HomeHeader({ name, onSignOut }: Props) {
  const theme = useTheme();
  const styles = getStyles(theme);
  const [greeting] = useState(() => greetingFor(new Date().getHours()));

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <PrivacyPolicyLink />
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar sesión" onPress={onSignOut}
          style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}>
          <Ionicons name="log-out-outline" size={18} color={theme.colors.textMutedStrong} accessible={false} />
          <Text style={styles.signOutLabel}>Cerrar sesión</Text>
        </Pressable>
      </View>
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
  topRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
    gap: theme.spacing.sm },
  signOut: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm,
    minWidth: 48, minHeight: 48, paddingHorizontal: theme.spacing.md, borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surfaceMuted },
  signOutLabel: { ...theme.typography.label, color: theme.colors.textMutedStrong, fontSize: theme.text.small },
  pressed: { opacity: 0.7 },
  greetingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.lg },
  greetingCopy: { flex: 1, gap: theme.spacing.sm },
  greeting: { ...theme.typography.title, color: theme.colors.text, fontSize: theme.text.subtitle, lineHeight: 30 },
  question: { ...theme.typography.body, fontSize: theme.text.small, lineHeight: 20, color: theme.colors.textMutedStrong },
  mascot: { width: 88, height: 81 },
}));
