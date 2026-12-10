import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';

import BottomNav from '@/components/ui/BottomNav';
import { useTheme } from '@/hooks/useTheme';

export const unstable_settings = { anchor: 'index' };

function iconColor(color: unknown, fallback: string): string {
  return typeof color === 'string' ? color : fallback;
}

export default function TabLayout() {
  const theme = useTheme();
  return (
    <Tabs
      tabBar={(props) => <BottomNav {...props} />}
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
      }}
    >
      <Tabs.Screen name="index" options={{
        title: 'Inicio',
        tabBarIcon: ({ color, size }) => <Ionicons name="home" color={iconColor(color, theme.colors.primary)} size={size} />,
      }} />
      <Tabs.Screen name="my-tasks" options={{
        title: 'Mis tareas',
        tabBarAccessibilityLabel: 'Mis tareas',
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={focused ? 'list-circle' : 'list-circle-outline'} color={iconColor(color, theme.colors.primary)} size={size} />
        ),
      }} />
      <Tabs.Screen name="streak" options={{
        title: 'Racha',
        tabBarAccessibilityLabel: 'Racha',
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={focused ? 'flame' : 'flame-outline'} color={iconColor(color, theme.colors.primary)} size={size} />
        ),
      }} />
      <Tabs.Screen name="task-created" options={{ title: 'Tarea creada' }} />
      <Tabs.Screen name="profile" options={{
        title: 'Perfil',
        tabBarAccessibilityLabel: 'Perfil',
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={focused ? 'person-circle' : 'person-circle-outline'} color={iconColor(color, theme.colors.primary)} size={size} />
        ),
      }} />
    </Tabs>
  );
}
