import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

function getTabIcon(routeName: string, focused: boolean) {
  switch (routeName) {
    case '(notes)':
      return focused ? 'document-text' : 'document-text-outline';
    case 'search':
      return focused ? 'search' : 'search-outline';
    case 'settings':
      return focused ? 'settings' : 'settings-outline';
    default:
      return 'help-circle-outline';
  }
}

export default function TabsLayout() {
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
      <Tabs
        screenOptions={({ route }) => ({
          tabBarActiveTintColor: '#6030b0',
          tabBarInactiveTintColor: '#94a3b8',
          tabBarStyle: {
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
          },
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={getTabIcon(route.name, focused) as never} size={size} color={color} />
          ),
        })}
      >
        <Tabs.Screen name="(notes)" options={{ title: 'Notes', headerShown: false }} />
        <Tabs.Screen name="search" options={{ title: 'Search' }} />
        <Tabs.Screen name="settings" options={{ title: 'Settings', headerShown: false }} />
      </Tabs>
    </SafeAreaView>
  );
}
