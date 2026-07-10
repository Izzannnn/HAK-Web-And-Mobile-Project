import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import * as SplashScreen from 'expo-splash-screen';
import { AuthContext, useAuthState } from '@/hooks/use-auth';
import { StatusBar } from 'expo-status-bar';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const authState = useAuthState();
  const segments = useSegments();
  const router = useRouter();

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded && !authState.isLoading) {
      SplashScreen.hideAsync();
    }
  }, [authState.isLoading, authState.isAuthenticated, fontsLoaded]);

  // Auth gate — jalankan HANYA setelah isLoading selesai (restore session done)
  useEffect(() => {
    if (authState.isLoading || !fontsLoaded) return;

    const seg = segments[0] as string;
    const inTabs = seg === '(tabs)';
    const inReport = seg === 'report';
    const inAuth = seg === '(auth)';
    const inBeranda = seg === 'index' || seg === undefined;

    if (authState.isAuthenticated) {
      // Setelah restore session, kalau di beranda/auth → ke tabs
      if (inBeranda || inAuth) {
        router.replace('/(tabs)' as any);
      }
    } else {
      // Belum login, kalau di protected route → ke beranda
      if (inTabs || inReport) {
        router.replace('/' as any);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authState.isLoading, fontsLoaded]); // HANYA run saat isLoading berubah, bukan tiap segments/isAuthenticated

  if (!fontsLoaded || authState.isLoading) {
    return null;
  }

  return (
    <AuthContext.Provider value={authState}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="report" />
      </Stack>
    </AuthContext.Provider>
  );
}
