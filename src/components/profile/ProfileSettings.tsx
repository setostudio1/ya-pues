import Constants from 'expo-constants';
import { StyleSheet, Text, View } from 'react-native';

import SignOutSection from '@/components/profile/SignOutSection';
import ThemeSettingsCard from '@/components/profile/ThemeSettingsCard';
import ReminderSettings from '@/components/reminders/ReminderSettings';
import PrivacyPolicyLink from '@/components/ui/PrivacyPolicyLink';
import Screen from '@/components/ui/Screen';
import ScreenHeader from '@/components/ui/ScreenHeader';
import { createThemedStyles } from '@/constants/theme';
import { useSession } from '@/context/SessionContext';
import { useTheme } from '@/hooks/useTheme';

export default function ProfileSettings() {
  const styles = getStyles(useTheme());
  const { user } = useSession();
  return (
    <Screen hasTabBar>
      <ScreenHeader title="Perfil" description="Tu cuenta y tus preferencias, en un solo lugar." />
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.heading}>Tu cuenta</Text>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.description}>{user?.email}</Text>
      </View>
      <ThemeSettingsCard />
      <Text accessibilityRole="header" style={styles.section}>Recordatorios</Text>
      <ReminderSettings />
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.heading}>Acerca de Ya Pues</Text>
        <PrivacyPolicyLink />
        <Text style={styles.description}>Versión {Constants.expoConfig?.version ?? 'No disponible'}</Text>
      </View>
      <SignOutSection />
    </Screen>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  card: { ...theme.surfaces.card, gap: theme.spacing.sm },
  heading: { ...theme.typography.heading, fontSize: theme.text.body, color: theme.colors.text },
  name: { ...theme.typography.title, fontSize: theme.text.subtitle, color: theme.colors.text },
  description: { ...theme.typography.body, fontSize: theme.text.small, color: theme.colors.textMutedStrong, lineHeight: 22 },
  section: { ...theme.typography.heading, fontSize: theme.text.heading, color: theme.colors.text },
}));
