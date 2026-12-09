import { useContext } from 'react';
import { useColorScheme } from 'react-native';

import { themes } from '@/constants/theme';
import { ThemeContext } from '@/context/ThemeContext';

// React Native notifica también los cambios mientras la app permanece abierta.
export function useTheme() {
  const context = useContext(ThemeContext);
  const systemScheme = useColorScheme();
  return context?.theme ?? themes[systemScheme === 'dark' ? 'dark' : 'light'];
}
