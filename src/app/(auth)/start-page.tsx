import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';

import AuthScreen from '@/components/auth/AuthScreen';
import Button from '@/components/ui/Button';
import PrivacyPolicyLink from '@/components/ui/PrivacyPolicyLink';
import { ROUTES } from '@/constants/routes';

export default function StartPageScreen() {
  return (
    <AuthScreen title="YA PUES" subtitle="Organiza tus tareas y cumple tus metas" highlightTitle>
      <Link href={ROUTES.login} asChild><Button label="Iniciar sesión" /></Link>
      <Link href={ROUTES.register} asChild><Button label="Crear cuenta" variant="secondary" /></Link>
      <PrivacyPolicyLink style={styles.privacyLink} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  privacyLink: { alignSelf: 'center' },
});
