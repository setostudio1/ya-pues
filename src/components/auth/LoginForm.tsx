import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import Button from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/DataState';
import InputField from '@/components/ui/InputField';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { LoginFieldErrors, LoginInput } from '@/types/auth';
import { validateLoginFields } from '@/utils/auth';

type Props = {
  submitting: boolean;
  error: string;
  fieldErrors: LoginFieldErrors;
  onSubmit: (input: LoginInput) => void;
  onChange: () => void;
};

export default function LoginForm({ submitting, error, fieldErrors, onSubmit, onChange }: Props) {
  const styles = getStyles(useTheme());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [attempted, setAttempted] = useState(false);
  const validationErrors = attempted ? validateLoginFields({ email, password }) : {};
  const generalError = fieldErrors.email || fieldErrors.password ? '' : error;

  function submit() {
    if (submitting) return;
    setAttempted(true);
    onChange();
    if (Object.keys(validateLoginFields({ email, password })).length > 0) return;
    onSubmit({ email, password });
  }

  return (
    <View style={styles.form}>
      <InputField label="Email" placeholder="tu.email@ejemplo.com" keyboardType="email-address"
        autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress"
        returnKeyType="next" editable={!submitting} value={email} error={validationErrors.email || fieldErrors.email}
        onChangeText={(value) => { setEmail(value); onChange(); }} />
      <InputField label="Contraseña" placeholder="Tu contraseña" secureTextEntry autoComplete="current-password"
        textContentType="password" returnKeyType="go" editable={!submitting} value={password} error={validationErrors.password || fieldErrors.password}
        onChangeText={(value) => { setPassword(value); onChange(); }} onSubmitEditing={submit} />
      {!!generalError && <ErrorState message={generalError} />}
      <Button label={submitting ? 'Ingresando…' : 'Ingresar'} disabled={submitting}
        accessibilityState={{ busy: submitting }} onPress={submit} />
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  form: { gap: theme.spacing.lg },
}));
