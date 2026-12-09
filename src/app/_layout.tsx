import '@/styles/global.css';

import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import WebNotificationBanner from '@/components/reminders/WebNotificationBanner';
import { ErrorState } from '@/components/ui/DataState';
import Screen from '@/components/ui/Screen';
import { ROUTES } from '@/constants/routes';
import { OnboardingProvider, useOnboarding } from '@/context/OnboardingContext';
import { ThemeProvider, useThemeSettings } from '@/context/ThemeProvider';
import { useTheme } from '@/hooks/useTheme';
import { SessionProvider, useSession } from '@/context/SessionContext';
import { TaskDraftProvider } from '@/context/TaskDraftContext';
import { useTaskCalendarSync } from '@/hooks/useTaskCalendarSync';
import { useReminderNavigation } from '@/notifications/useReminderNavigation';
import { removeWebShell } from '@/utils/webShell';

void SplashScreen.preventAutoHideAsync();

export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  return (
    <ThemeProvider>
      <SessionProvider>
        <TaskDraftProvider>
          <OnboardingProvider>
            <ThemeSystemUI />
            <RootNavigator />
          </OnboardingProvider>
        </TaskDraftProvider>
      </SessionProvider>
    </ThemeProvider>
  );
}

function ThemeSystemUI() {
  const theme = useTheme();

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(theme.colors.background);
  }, [theme]);

  return <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />;
}

function RootNavigator() {
  const theme = useTheme();
  const { user, loading: sessionLoading } = useSession();
  const { status, retry } = useOnboarding();
  const { loading: themeLoading } = useThemeSettings();
  const loading = sessionLoading || themeLoading || status === 'loading';
  const onboardingCompleted = status === 'completed';
  const signedIn = user !== null;

  useReminderNavigation(!loading && onboardingCompleted && signedIn);
  useTaskCalendarSync(!loading && onboardingCompleted ? user?.id : undefined);

  useEffect(() => {
    if (!loading) {
      SplashScreen.hide();
      removeWebShell();
    }
  }, [loading]);

  if (loading) return null;
  if (status === 'error') {
    return <Screen centered narrow><ErrorState message="No pudimos cargar tus preferencias. Vuelve a intentar." onRetry={retry} /></Screen>;
  }

  return (
    <>
      <Stack screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}>
        <Stack.Protected guard={!onboardingCompleted}>
          <Stack.Screen name="onboarding" options={{ title: 'Conoce Ya Pues', gestureEnabled: false }} />
        </Stack.Protected>

        <Stack.Protected guard={onboardingCompleted}>
          <Stack.Protected guard={!signedIn}>
            <Stack.Screen name="(auth)/start-page" options={{ title: 'Acceso' }} />
            <Stack.Screen name="(auth)/login" options={{ title: 'Iniciar sesión' }} />
            <Stack.Screen name="(auth)/register" options={{ title: 'Crear cuenta' }} />
          </Stack.Protected>

          <Stack.Protected guard={signedIn} redirectTo={ROUTES.startPage}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="(new-task)/set-date" options={{ title: 'Fecha límite' }} />
            <Stack.Screen name="(new-task)/set-time" options={{ title: 'Hora límite' }} />
            <Stack.Screen name="(new-task)/set-task" options={{ title: 'La tarea' }} />
            <Stack.Screen name="(new-task)/sign" options={{ title: 'El compromiso' }} />
            <Stack.Screen name="edit-task/[id]" options={{ title: 'Editar tarea' }} />
            <Stack.Screen name="(reminders)/reminders-preview" options={{ title: 'Recordatorios' }} />
            <Stack.Screen name="(reminders)/notification-1" options={{ title: 'Recordatorio', presentation: 'fullScreenModal' }} />
            <Stack.Screen name="(reminders)/notification-2" options={{ title: 'Tarea pospuesta', presentation: 'fullScreenModal' }} />
            <Stack.Screen name="(reminders)/notification-3" options={{ title: 'Plazo próximo', presentation: 'fullScreenModal' }} />
            <Stack.Screen name="(reminders)/notification-4" options={{ title: 'Aviso urgente', presentation: 'fullScreenModal' }} />
          </Stack.Protected>

          <Stack.Screen name="welcome" options={{ title: 'Bienvenida', gestureEnabled: false }} />
        </Stack.Protected>
      </Stack>
      {Platform.OS === 'web' && onboardingCompleted && signedIn && <WebNotificationBanner />}
    </>
  );
}
