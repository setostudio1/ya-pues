import { StyleSheet, Text, View } from 'react-native';

import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = { step: string; title: string; description?: string };

export default function StepLabel({ step, title, description }: Props) {
  const styles = getStyles(useTheme());
  return (
    <View style={styles.container}>
      <Text style={styles.step}>{step}</Text>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {description && <Text style={styles.description}>{description}</Text>}
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  container: { alignItems: 'center', gap: theme.spacing.md },
  step: { ...theme.typography.caption, fontSize: theme.text.small, color: theme.colors.primary, textAlign: 'center' },
  title: { ...theme.typography.title, fontSize: theme.text.stepTitle, lineHeight: 34, color: theme.colors.text, textAlign: 'center', maxWidth: theme.layout.formMaxWidth },
  description: { ...theme.typography.body, fontSize: theme.text.body, color: theme.colors.textMutedStrong, textAlign: 'center' },
}));
