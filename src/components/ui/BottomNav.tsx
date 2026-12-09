import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Fragment } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { ROUTES } from '@/constants/routes';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const HIDDEN_ROUTES = ['task-created'];
const IS_WEB = Platform.OS === 'web';

export default function BottomNav({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const theme = useTheme();
  const styles = getStyles(theme);
  const routes = state.routes.filter((route) => !HIDDEN_ROUTES.includes(route.name));

  return (
    <View nativeID="ya-navigation" style={styles.container}>
      <View pointerEvents="none" style={styles.border} />
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, theme.spacing.md) }]}>
        {routes.map((route, index) => {
          const options = descriptors[route.key].options;
          const focused = state.routes[state.index].key === route.key;
          const color = focused
            ? options.tabBarActiveTintColor ?? theme.colors.primary
            : options.tabBarInactiveTintColor ?? theme.colors.textMuted;

          return (
            <Fragment key={route.key}>
              {index === 1 && (
                <Link href={ROUTES.setDate} asChild>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Crear tarea"
                    style={styles.addButton}
                  >
                    <Ionicons name="add" size={24} color={theme.scheme === 'dark' ? theme.colors.background : theme.colors.primary} />
                  </Pressable>
                </Link>
              )}
              <Pressable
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
            </Fragment>
          );
        })}
      </View>
    </View>
  );
}

const getStyles = createThemedStyles((theme) => StyleSheet.create({
  container: { backgroundColor: theme.colors.card },
  border: { position: 'absolute', top: 0, left: 0, right: 0, borderTopWidth: 1, borderColor: theme.colors.navigationBorder },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly', width: '100%', maxWidth: theme.layout.maxWidth, alignSelf: 'center' },
  tab: { flex: 1, minWidth: 64, minHeight: 64, paddingVertical: theme.spacing.sm, gap: theme.spacing.xs,
    alignItems: 'center', justifyContent: 'center', borderRadius: theme.radius.lg },
  label: { ...theme.typography.label, fontSize: theme.text.caption, textAlign: 'center' },
  activeTab: { backgroundColor: theme.colors.primarySoft },
  addButton: { width: 75, height: 75, marginTop: -20, borderRadius: theme.radius.full,
    alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.accent },
  pressed: { opacity: 0.7 },
}));
