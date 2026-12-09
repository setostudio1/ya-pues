import { StyleSheet, Text, View } from 'react-native';

import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  title: string;
  subtitle?: string;
  description?: string;
};

export default function ScreenHeader({ title, subtitle, description }: Props) {
  const styles = getStyles(useTheme());
  return (
    <View style={styles.heading}>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {description && <Text style={styles.description}>{description}</Text>}
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  heading: { gap: theme.spacing.md, paddingVertical: theme.spacing.sm },
  subtitle: { ...theme.typography.caption, color: theme.colors.primary, fontSize: theme.text.small },
  title: { ...theme.typography.title, color: theme.colors.text, fontSize: theme.text.title, lineHeight: 36 },
  description: { ...theme.typography.body, color: theme.colors.textMutedStrong, fontSize: theme.text.body },
}));
