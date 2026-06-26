// ===== App Navigator - Telegram-style Bottom Tabs =====
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../utils/theme';

// Screens
import HomeScreen from '../screens/HomeScreen';
import EntryScreen from '../screens/EntryScreen';
import EarningsScreen from '../screens/EarningsScreen';
import SleepScreen from '../screens/SleepScreen';
import CalendarScreen from '../screens/CalendarScreen';
import StatsScreen from '../screens/StatsScreen';
import AIScreen from '../screens/AIScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Tab icon component
const TabIcon = ({ icon, label, focused }: { icon: string; label: string; focused: boolean }) => (
  <View style={[styles.tabItem, focused && styles.tabItemActive]}>
    <Text style={[styles.tabIcon, focused && styles.tabIconActive]}>{icon}</Text>
    <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
  </View>
);

// Main Tab Navigator
const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarShowLabel: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textTertiary,
    }}
  >
    <Tab.Screen
      name="Home"
      component={HomeScreen}
      options={{
        tabBarIcon: ({ focused }) => <TabIcon icon="🏠" label="Home" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="Earnings"
      component={EarningsScreen}
      options={{
        tabBarIcon: ({ focused }) => <TabIcon icon="💰" label="Earn" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="Sleep"
      component={SleepScreen}
      options={{
        tabBarIcon: ({ focused }) => <TabIcon icon="😴" label="Sleep" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="Calendar"
      component={CalendarScreen}
      options={{
        tabBarIcon: ({ focused }) => <TabIcon icon="📅" label="History" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="Stats"
      component={StatsScreen}
      options={{
        tabBarIcon: ({ focused }) => <TabIcon icon="📊" label="Stats" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="AI"
      component={AIScreen}
      options={{
        tabBarIcon: ({ focused }) => <TabIcon icon="🤖" label="AI" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="Settings"
      component={SettingsScreen}
      options={{
        tabBarIcon: ({ focused }) => <TabIcon icon="⚙️" label="More" focused={focused} />,
      }}
    />
  </Tab.Navigator>
);

// Root Navigator with Entry as a modal
const AppNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="Main" component={TabNavigator} />
      <Stack.Screen
        name="Entry"
        component={EntryScreen}
        options={{
          animation: 'slide_from_bottom',
          presentation: 'modal',
        }}
      />
    </Stack.Navigator>
  </NavigationContainer>
);

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: 'rgba(10, 15, 40, 0.95)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(100, 150, 255, 0.1)',
    height: 70,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: borderRadius.md,
  },
  tabItemActive: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
  },
  tabIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  tabIconActive: {
    fontSize: 22,
  },
  tabLabel: {
    fontSize: 9,
    color: colors.textTertiary,
    fontWeight: fontWeight.medium,
  },
  tabLabelActive: {
    color: colors.primary,
    fontWeight: fontWeight.semibold,
  },
});

export default AppNavigator;
