import { MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import type { IconName } from '@/components/IconCircle';
import { useWeatherSync } from '@/features/weather/useWeather';
import { iconSize, sizes, spacing, useTheme } from '@/theme';

type TabConfig = {
  name: string;
  title: string;
  icon: IconName;
};

const TABS: TabConfig[] = [
  { name: 'calendar', title: 'Calendar', icon: 'calendar-month' },
  { name: 'todos', title: 'To-do', icon: 'checklist' },
  { name: 'index', title: 'Today', icon: 'space-dashboard' },
  { name: 'tasks', title: 'Tasks', icon: 'task-alt' },
  { name: 'money', title: 'Money', icon: 'account-balance-wallet' },
];

export default function TabsLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  useWeatherSync();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: sizes.tabBar + insets.bottom,
          paddingTop: spacing.sm,
          paddingBottom: insets.bottom + spacing.xs,
        },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarAccessibilityLabel: tab.title,
            tabBarIcon: ({ focused }) => (
              <MaterialIcons
                name={tab.icon}
                size={iconSize.list}
                color={focused ? colors.primary : colors.textSecondary}
              />
            ),
            tabBarLabel: ({ focused }) => (
              <AppText variant="caption" color={focused ? 'primary' : 'textSecondary'}>
                {tab.title}
              </AppText>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
