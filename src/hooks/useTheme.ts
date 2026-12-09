import { useColorScheme } from 'react-native';

import { themes } from '@/constants/theme';

// React Native notifica también los cambios mientras la app permanece abierta.
export function useTheme() {
  return themes[useColorScheme() === 'dark' ? 'dark' : 'light'];
}
