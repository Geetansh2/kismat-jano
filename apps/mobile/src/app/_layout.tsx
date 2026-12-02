import { Baloo2_600SemiBold, Baloo2_700Bold } from '@expo-google-fonts/baloo-2';
import { Mukta_400Regular, Mukta_600SemiBold, useFonts } from '@expo-google-fonts/mukta';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import '@/i18n'; // load translations once, before any screen
import { AuthProvider, useAuth } from '@/auth/AuthContext';
import { colors } from '@/theme/tokens';

// Keep the splash screen up until fonts and saved login are ready
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Screens />
    </AuthProvider>
  );
}

function Screens() {
  const [fontsLoaded] = useFonts({ Baloo2_600SemiBold, Baloo2_700Bold, Mukta_400Regular, Mukta_600SemiBold });
  const { status } = useAuth();
  const ready = fontsLoaded && status !== 'loading';

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const signedIn = status === 'signedIn';
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.haldi } }}>
      {/* Only when logged OUT */}
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="index" />
        <Stack.Screen name="phone" />
        <Stack.Screen name="otp" />
      </Stack.Protected>

      {/* Only when logged IN */}
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="home" />
      </Stack.Protected>
    </Stack>
  );
}
