import { NotesProvider } from '@/context/NotesContext';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { useColorScheme } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <NotesProvider>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
          },
          headerTintColor: isDark ? '#F8FAFC' : '#0F172A',
          headerTitleStyle: {
            fontWeight: '700',
          },
          contentStyle: {
            backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
          },
        }}>
        <Stack.Screen
          name="index"
          options={{
            title: 'Notes',
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="note/[id]"
          options={{
            title: 'Note Editor',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="categories"
          options={{
            title: 'Categories & Tags',
            headerBackTitle: 'Notes',
          }}
        />
        <Stack.Screen
          name="sync"
          options={{
            title: 'Offline Sync & Settings',
            headerBackTitle: 'Notes',
          }}
        />
      </Stack>
    </NotesProvider>
  );
}
