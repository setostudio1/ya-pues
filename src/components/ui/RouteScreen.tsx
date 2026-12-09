import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import BackButton from '@/components/ui/BackButton';
import Screen from '@/components/ui/Screen';
import ScreenHeader from '@/components/ui/ScreenHeader';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  title: string;
  subtitle?: string;
  description?: string;
  children?: ReactNode;
  hasTabBar?: boolean;
};

export default function RouteScreen({ title, subtitle, description, children, hasTabBar = false }: Props) {
  const styles = getStyles(useTheme());
  return (
    <Screen hasTabBar={hasTabBar}>
      {!hasTabBar && <BackButton />}
      <ScreenHeader title={title} subtitle={subtitle} description={description} />
      <View style={styles.sections}>{children}</View>
    </Screen>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  sections: { flexDirection: theme.directions.screenSections, gap: theme.spacing.lg },
}));
