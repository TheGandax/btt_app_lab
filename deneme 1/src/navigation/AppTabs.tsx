import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TasksScreen } from '../screens/TasksScreen';
import { PomodoroScreen } from '../screens/PomodoroScreen';
import { LeaderboardScreen } from '../screens/LeaderboardScreen';
import { glassTheme } from '../theme/glass';

export type RootTabParamList = {
  Görevler: undefined;
  Pomodoro: undefined;
  Sıralama: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export function AppTabs() {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 14);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: glassTheme.colors.oledText,
        tabBarInactiveTintColor: glassTheme.colors.oledTextMuted,
        tabBarLabelStyle: {
          fontFamily: glassTheme.fonts.mono,
          fontSize: 11,
          fontWeight: '700',
          marginBottom: 4,
          letterSpacing: 0.4,
        },
        tabBarIconStyle: {
          marginTop: 4,
        },
        tabBarStyle: {
          position: 'absolute',
          left: 18,
          right: 18,
          bottom: bottomOffset,
          height: 64,
          borderRadius: glassTheme.radii.lg,
          borderTopWidth: 1.5,
          borderWidth: 1.5,
          borderColor: glassTheme.colors.glassBorder,
          backgroundColor: glassTheme.colors.tabBarBg,
          elevation: 0,
        },
        tabBarIcon: ({ focused, color, size }) => {
          const iconName =
            route.name === 'Görevler'
              ? focused
                ? 'checkbox'
                : 'checkbox-outline'
              : route.name === 'Pomodoro'
                ? focused
                  ? 'timer'
                  : 'timer-outline'
                : focused
                  ? 'trophy'
                  : 'trophy-outline';

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Görevler" component={TasksScreen} />
      <Tab.Screen name="Pomodoro" component={PomodoroScreen} />
      <Tab.Screen name="Sıralama" component={LeaderboardScreen} />
    </Tab.Navigator>
  );
}
