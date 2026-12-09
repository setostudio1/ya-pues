import { darkColors, lightColors, type Colors } from '@/constants/colors';
import { directions, shadows, sizes } from '@/constants/layout';
import { borders, radius, spacing } from '@/constants/spacing';
import { fontSizes, textStyles } from '@/constants/typography';

function createTheme(colors: Colors, scheme: 'light' | 'dark') {
  return {
    scheme,
    colors,
    spacing,
    radius,
    border: borders,
    text: fontSizes,
    typography: textStyles,
    layout: sizes,
    directions,
    effects: shadows,

    surfaces: {
      card: {
        backgroundColor: colors.card,
        borderColor: colors.border,
        borderWidth: borders.standard,
        borderBottomWidth: borders.cardDepth,
        borderRadius: radius.lg,
        padding: spacing.lg,
      },
    },
  };
}

export const themes = {
  light: createTheme(lightColors, 'light'),
  dark: createTheme(darkColors, 'dark'),
};

export type AppTheme = (typeof themes)['light'];

// Dos hojas por componente, compartidas entre instancias y sin recrearlas al renderizar.
export function createThemedStyles<T>(create: (theme: AppTheme) => T) {
  const styles = { light: create(themes.light), dark: create(themes.dark) };
  return (theme: AppTheme): T => styles[theme.scheme];
}
