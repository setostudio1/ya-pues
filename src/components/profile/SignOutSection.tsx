import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Button from '@/components/ui/Button';
import { createThemedStyles } from '@/constants/theme';
import { useSignOut } from '@/hooks/useSignOut';
import { useTheme } from '@/hooks/useTheme';

export default function SignOutSection() {
  const styles = getStyles(useTheme());
  const signOut = useSignOut();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);

  async function confirm() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await signOut();
    } catch {
      setError('No pudimos cerrar tu sesión. Intenta de nuevo.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <View style={styles.card}>
      {confirming ? <>
        <Text accessibilityRole="alert" style={styles.title}>¿Quieres cerrar sesión?</Text>
        <Text style={styles.description}>Tendrás que iniciar sesión de nuevo para ver tus tareas. Tus datos se conservan.</Text>
        <Button label="Cancelar" variant="secondary" disabled={busy}
          onPress={() => { setConfirming(false); setError(''); }} />
        <Button label={busy ? 'Cerrando sesión…' : 'Sí, cerrar sesión'} disabled={busy}
          accessibilityState={{ busy }} style={styles.destructive} onPress={() => { void confirm(); }} />
      </> : <Button label="Cerrar sesión" variant="secondary" onPress={() => setConfirming(true)} />}
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  card: { gap: theme.spacing.md, paddingVertical: theme.spacing.lg },
  title: { ...theme.typography.heading, color: theme.colors.text, fontSize: theme.text.body },
  description: { ...theme.typography.body, color: theme.colors.textMutedStrong, fontSize: theme.text.small, lineHeight: 22 },
  destructive: { backgroundColor: theme.colors.dangerInk },
  error: { ...theme.typography.body, color: theme.colors.dangerInk, fontSize: theme.text.small },
}));
