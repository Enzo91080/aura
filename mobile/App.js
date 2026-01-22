/**
 * @file App.js
 * @description Entry point for the Aura mobile application.
 * Sets up navigation (Tab + Stack), theming, and global providers.
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { PaperProvider, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { StoreProvider } from './src/utils/store';
import TableScreen from './src/screens/TableScreen';
import MenuScreen from './src/screens/MenuScreen';
import CartScreen from './src/screens/CartScreen';
import StatusScreen from './src/screens/StatusScreen';
import ReservationScreen from './src/screens/ReservationScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { ThemeProvider, useThemeMode } from './src/theme';
import { ToastProvider, FlyToCartProvider } from './src/components';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ═══════════════════════════════════════════════════════════════
//  ORDER STACK NAVIGATOR
//  Contains: Table Selection → Menu → Cart → Status
// ═══════════════════════════════════════════════════════════════

function OrderStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Table" component={TableScreen} />
      <Stack.Screen name="Menu" component={MenuScreen} />
      <Stack.Screen name="Cart" component={CartScreen} />
    </Stack.Navigator>
  );
}

// ═══════════════════════════════════════════════════════════════
//  TRACKING STACK NAVIGATOR
//  For order and reservation tracking from tab
// ═══════════════════════════════════════════════════════════════

function TrackingStack({ route }) {
  // Pass tab params to StatusScreen
  const initialParams = route?.params || {};
  
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen 
        name="StatusMain" 
        component={StatusScreen}
        initialParams={initialParams}
      />
    </Stack.Navigator>
  );
}

// ═══════════════════════════════════════════════════════════════
//  CUSTOM TAB BAR
// ═══════════════════════════════════════════════════════════════

function CustomTabBar({ state, descriptors, navigation }) {
  const { theme } = useThemeMode();
  
  const tabs = [
    { 
      name: 'OrderTab', 
      label: 'Commander', 
      icon: 'silverware-fork-knife',
      activeIcon: 'silverware-fork-knife'
    },
    { 
      name: 'ReservationTab', 
      label: 'Réserver', 
      icon: 'calendar-outline',
      activeIcon: 'calendar'
    },
    { 
      name: 'TrackingTab', 
      label: 'Suivi', 
      icon: 'progress-clock',
      activeIcon: 'progress-check'
    },
    { 
      name: 'SettingsTab', 
      label: 'Paramètres', 
      icon: 'cog-outline',
      activeIcon: 'cog'
    }
  ];

  return (
    <View style={[
      styles.tabBar,
      { 
        backgroundColor: theme.colors.surface,
        borderTopColor: theme.colors.outlineVariant
      }
    ]}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const tab = tabs[index];

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <View key={route.key} style={styles.tabItem}>
            <View
              style={[
                styles.tabButton,
                isFocused && { backgroundColor: theme.colors.primaryContainer }
              ]}
            >
              <MaterialCommunityIcons
                name={isFocused ? tab.activeIcon : tab.icon}
                size={24}
                color={isFocused ? theme.colors.primary : theme.colors.onSurfaceVariant}
                onPress={onPress}
              />
            </View>
            <Text
              style={[
                styles.tabLabel,
                {
                  color: isFocused ? theme.colors.primary : theme.colors.onSurfaceVariant,
                  fontWeight: isFocused ? '600' : '400'
                }
              ]}
              onPress={onPress}
            >
              {tab.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════
//  MAIN TAB NAVIGATOR
// ═══════════════════════════════════════════════════════════════

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false
      }}
    >
      <Tab.Screen 
        name="OrderTab" 
        component={OrderStack}
        options={{ title: 'Commander' }}
      />
      <Tab.Screen 
        name="ReservationTab" 
        component={ReservationScreen}
        options={{ title: 'Réserver' }}
      />
      <Tab.Screen 
        name="TrackingTab" 
        component={TrackingStack}
        options={{ title: 'Suivi' }}
      />
      <Tab.Screen 
        name="SettingsTab" 
        component={SettingsScreen}
        options={{ title: 'Paramètres' }}
      />
    </Tab.Navigator>
  );
}

// ═══════════════════════════════════════════════════════════════
//  APP SHELL
// ═══════════════════════════════════════════════════════════════

function AppShell() {
  const { theme } = useThemeMode();

  const navTheme = {
    dark: theme.dark,
    colors: {
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.onSurface,
      border: theme.colors.outline,
      notification: theme.colors.tertiary
    }
  };

  return (
    <PaperProvider theme={theme}>
      <ToastProvider>
        <FlyToCartProvider>
          <StoreProvider>
            <NavigationContainer theme={navTheme}>
              <MainTabs />
            </NavigationContainer>
          </StoreProvider>
        </FlyToCartProvider>
      </ToastProvider>
    </PaperProvider>
  );
}

// ═══════════════════════════════════════════════════════════════
//  ROOT APP
// ═══════════════════════════════════════════════════════════════

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}

// ═══════════════════════════════════════════════════════════════
//  STYLES
// ═══════════════════════════════════════════════════════════════

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    paddingTop: 8,
    paddingBottom: 28,
    paddingHorizontal: 16,
    borderTopWidth: 1
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4
  },
  tabButton: {
    width: 56,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center'
  },
  tabLabel: {
    fontSize: 12
  }
});
