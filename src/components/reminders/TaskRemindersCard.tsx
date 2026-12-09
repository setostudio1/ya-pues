import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import Button from '@/components/ui/Button';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useSession } from '@/context/SessionContext';
import {
  cancelAllTaskReminders, requestReminderPermission, scheduleTestReminder, syncSavedTaskReminders,
} from '@/notifications/taskReminders';
import { loadTaskRemindersEnabled, saveTaskRemindersEnabled } from '@/storage/preferences';
import type { ReminderResult } from '@/types/reminders';

const RESULT_MESSAGES: Record<ReminderResult, string> = {
  scheduled: 'Aviso de prueba programado para dentro de 10 segundos.',
  denied: 'No hay permiso para avisos. Actívalo en los ajustes del celular.',
  unsupported: 'Este dispositivo no puede mostrar avisos.',
  disabled: 'Activa los avisos de tareas para recibirlos.',
  tooLate: 'Ya no hay tiempo para este aviso.',
};

export default function TaskRemindersCard() {
  const theme = useTheme();
  const styles = getStyles(theme);
  const { user } = useSession();
  const [isEnabled, setIsEnabled] = useState(true);
  const [message, setMessage] = useState('');

  useFocusEffect(
    useCallback(() => {
      async function fetchPreference() {
        setIsEnabled(await loadTaskRemindersEnabled());
      }

      fetchPreference();
    }, []),
  );

  const handleToggle = async (enabled: boolean) => {
    if (enabled && !(await requestReminderPermission())) {
      setMessage(RESULT_MESSAGES.denied);
      return;
    }
    setIsEnabled(enabled);
    setMessage('');
    await saveTaskRemindersEnabled(enabled);
    if (enabled) {
      await syncSavedTaskReminders(user?.id);
    } else {
      await cancelAllTaskReminders();
    }
  };

  const handleTest = async () => {
    const result = await scheduleTestReminder();
    setMessage(RESULT_MESSAGES[result]);
  };

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.heading}>Avisos de tareas</Text>
        <Switch
          accessibilityLabel="Avisos de tareas"
          value={isEnabled}
          onValueChange={(enabled) => { void handleToggle(enabled); }}
          trackColor={{ true: theme.colors.primary, false: theme.colors.disabled }}
        />
      </View>
      <Text style={styles.text}>
        {isEnabled
          ? 'Las tareas nuevas avisan a la hora límite. Puedes añadir un aviso anticipado al crear o editar una tarea.'
          : 'Los avisos de tareas están apagados.'}
      </Text>
      <Button label="Probar aviso en 10 segundos" variant="secondary" onPress={() => { void handleTest(); }} />
      {!!message && <Text accessibilityRole="alert" style={styles.text}>{message}</Text>}
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  card: { ...theme.surfaces.card, gap: theme.spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.md },
  heading: { ...theme.typography.heading, fontSize: theme.text.body, color: theme.colors.text },
  text: { ...theme.typography.body, fontSize: theme.text.small, lineHeight: 21, color: theme.colors.textMutedStrong },
}));
