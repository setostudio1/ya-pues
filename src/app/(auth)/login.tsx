import { Link } from 'expo-router';

import AuthScreen from '@/components/auth/AuthScreen';
import LoginForm from '@/components/auth/LoginForm';
import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { useAuthSubmit } from '@/hooks/useAuthSubmit';
import { signInWithPassword } from '@/storage/accounts';

export default function LoginScreen() {
  const { submitting, error, fieldErrors, submit, clearError } = useAuthSubmit(signInWithPassword);

  return (
    <AuthScreen title="Iniciar sesión" subtitle="Qué bueno verte de nuevo" showBackButton>
      <LoginForm submitting={submitting} error={error} fieldErrors={fieldErrors} onSubmit={submit} onChange={clearError} />
      <Link href={ROUTES.register} replace asChild>
        <Button label="¿No tienes cuenta? Crear cuenta" variant="secondary" disabled={submitting} />
      </Link>
    </AuthScreen>
  );
}
