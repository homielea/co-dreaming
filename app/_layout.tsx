import {
  Newsreader_400Regular,
  Newsreader_400Regular_Italic,
  Newsreader_500Medium,
  useFonts,
} from '@expo-google-fonts/newsreader';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { colors } from '../src/lib/theme';
import { useSpaceStore } from '../src/state/spaceStore';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Newsreader_400Regular,
    Newsreader_400Regular_Italic,
    Newsreader_500Medium,
  });
  const hydrate = useSpaceStore((s) => s.hydrate);
  const hydrated = useSpaceStore((s) => s.hydrated);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  if (!fontsLoaded || !hydrated) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '600' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(onboarding)/welcome" options={{ headerShown: false }} />
        <Stack.Screen name="(space)/journal" options={{ headerShown: false }} />
        <Stack.Screen name="(space)/capture" options={{ title: 'This morning' }} />
        <Stack.Screen name="(space)/overlaps" options={{ title: 'Where dreams meet' }} />
        <Stack.Screen name="(space)/digest" options={{ title: 'Your week' }} />
        <Stack.Screen name="(space)/invite" options={{ title: 'The other pillow' }} />
      </Stack>
    </>
  );
}
