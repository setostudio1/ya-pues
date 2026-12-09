import { useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Appearance, Platform, useColorScheme } from 'react-native';

import { themes } from '@/constants/theme';
import { ThemeContext } from '@/context/ThemeContext';
import { loadThemePreference, saveThemePreference, type ThemePreference } from '@/storage/theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreference] = useState<ThemePreference>('system');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef<Promise<void> | null>(null);
  const theme = themes[preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference];

  useEffect(() => {
    let active = true;
    loadThemePreference()
      .then((value) => { if (active) setPreference(value); })
      .catch(() => { if (active) setError('No pudimos cargar tu tema. Vuelve a elegirlo para guardarlo.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (loading) return;
    if (Platform.OS === 'web') {
      if (typeof document !== 'undefined') document.documentElement.style.colorScheme = theme.scheme;
    } else {
      Appearance.setColorScheme(preference === 'system' ? 'auto' : preference);
    }
  }, [loading, preference, theme]);

  const selectTheme = useCallback((next: ThemePreference) => {
    if (pending.current) return pending.current;
    setSaving(true);
    setError('');
    const write = saveThemePreference(next)
      .then(() => { setPreference(next); })
      .catch(() => { setError('No pudimos guardar el tema. Intenta de nuevo.'); })
      .finally(() => { setSaving(false); pending.current = null; });
    pending.current = write;
    return write;
  }, []);

  return <ThemeContext.Provider value={{ theme, preference, loading, saving, error, selectTheme }}>{children}</ThemeContext.Provider>;
}

export function useThemeSettings() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('ThemeProvider is required.');
  return context;
}
