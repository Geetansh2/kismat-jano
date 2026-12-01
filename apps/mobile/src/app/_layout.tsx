import { Baloo2_600SemiBold, Baloo2_700Bold } from '@expo-google-fonts/baloo-2';
import { Mukta_400Regular, Mukta_600SemiBold, useFonts } from '@expo-google-fonts/mukta';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import '@/i18n'; // load translations once, before any screen
import { colors } from '@/theme/tokens';

// Keep the splash screen up until our fonts are ready
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Baloo2_600SemiBold, Baloo2_700Bold, Mukta_400Regular, Mukta_600SemiBold });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.haldi } }} />
    </>
  );
}
