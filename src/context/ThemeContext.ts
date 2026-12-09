import { createContext } from 'react';

import type { AppTheme } from '@/constants/theme';
import type { ThemePreference } from '@/storage/theme';

export type ThemeSettings = {
  theme: AppTheme;
  preference: ThemePreference;
  loading: boolean;
  saving: boolean;
  error: string;
  selectTheme: (preference: ThemePreference) => Promise<void>;
};

export const ThemeContext = createContext<ThemeSettings | null>(null);
