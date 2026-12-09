import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { ROUTES } from '@/constants/routes';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const IS_WEB = Platform.OS === 'web';

export default function BottomNav({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const theme = useTheme();
  const styles = getStyles(theme);
  function renderTabs(names: readonly string[]) {
    return names.map((name) => {
      const route = state.routes.find((item) => item.name === name);
      if (!route) return null;
      const options = descriptors[route.key].options;
      const focused = state.routes[state.index].key === route.key;
      const color = focused
        ? options.tabBarActiveTintColor ?? theme.colors.primary
        : options.tabBarInactiveTintColor ?? theme.colors.textMuted;

      return (
        <Pressable
          key={route.key}
          // Web has no tablist parent here (the add button sits between tabs), so expose plain links there.
          accessibilityRole={IS_WEB ? 'link' : 'tab'}
          accessibilityState={IS_WEB ? undefined : { selected: focused }}
          {...(IS_WEB && focused ? { 'aria-current': 'page' } : {})}
          accessibilityLabel={options.tabBarAccessibilityLabel ?? options.title ?? route.name}
          onPress={() => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          }}
          onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
          style={({ pressed }) => [styles.tab, focused && styles.activeTab, pressed && styles.pressed]}
        >
          {options.tabBarIcon?.({ focused, color, size: 30 })}
          <Text accessible={false} style={[styles.label, { color }]}>{options.title ?? route.name}</Text>
        </Pressable>
      );
    });
  }

  return (
    <View nativeID="ya-navigation" style={styles.container}>
      <View pointerEvents="none" style={styles.border} />
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, theme.spacing.md) }]}>
        <View style={styles.side}>{renderTabs(['index', 'my-tasks'])}</View>
        <View style={styles.createSlot}>
          <Link href={ROUTES.setDate} asChild>
            <Pressable accessibilityRole="button" accessibilityLabel="Crear tarea" style={styles.addButton}>
              <Ionicons name="add" size={28} color={theme.scheme === 'dark' ? theme.colors.background : theme.colors.primary} />
            </Pressable>
          </Link>
        </View>
        <View style={styles.side}>{renderTabs(['streak', 'profile'])}</View>
      </View>
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  container: { backgroundColor: theme.colors.card },
  border: { position: 'absolute', top: 0, left: 0, right: 0, borderTopWidth: 1, borderColor: theme.colors.navigationBorder },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly', width: '100%', maxWidth: theme.layout.maxWidth, alignSelf: 'center' },
  side: { flex: 1, minWidth: 0, flexDirection: 'row', alignSelf: 'stretch' },
  createSlot: { width: 72, alignSelf: 'stretch', alignItems: 'center' },
  tab: { flex: 1, minWidth: 48, minHeight: 72, paddingVertical: theme.spacing.sm, gap: theme.spacing.xs,
    alignItems: 'center', justifyContent: 'flex-start', borderRadius: theme.radius.lg },
  label: { ...theme.typography.label, fontSize: theme.text.caption, textAlign: 'center' },
  activeTab: { backgroundColor: theme.colors.primarySoft },
  addButton: { width: 64, height: 64, marginTop: -12, borderRadius: theme.radius.full,
    alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.accent },
  pressed: { opacity: 0.7 },
}));
