import React from 'react';
import { Stack } from 'expo-router';

export default function NotesStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#6030b0',
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: '700',
        },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'My Notes' }} />
      <Stack.Screen name="create" options={{ title: 'New Note' }} />
      <Stack.Screen name="[id]" options={{ title: 'Note Details' }} />
    </Stack>
  );
}
