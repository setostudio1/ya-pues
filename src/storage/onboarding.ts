import AsyncStorage from '@react-native-async-storage/async-storage';

// Preferencia de esta instalación, independiente de la cuenta y del cierre de sesión.
const ONBOARDING_KEY = 'ya-pues:onboarding-completed:v1';

export async function loadOnboardingCompleted(): Promise<boolean> {
  return (await AsyncStorage.getItem(ONBOARDING_KEY)) === 'true';
}

export async function saveOnboardingCompleted(): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
}
