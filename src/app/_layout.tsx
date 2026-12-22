import { PopupProvider } from '@/component/molecules/AppPopup/AppPopup';
import { AuthProvider, useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/utils/supabase';
import {
    Montserrat_300Light,
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    Montserrat_800ExtraBold,
    useFonts,
} from '@expo-google-fonts/montserrat';
import { Href, Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { session, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [roleLoading, setRoleLoading] = useState(false);

  useEffect(() => {
    if (isLoading) return;

    const firstSegment = (segments[0] as string | undefined) ?? 'index';
    const publicRoutes: string[] = ['index', 'onBoarding', 'login', 'register'];
    const isPublicRoute = publicRoutes.includes(firstSegment);

    if (!session && !isPublicRoute) {
      router.replace('/login' as Href);
      return;
    }

    if (session && isPublicRoute) {
      let active = true;
      setRoleLoading(true);

      (async () => {
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('role')
            .eq('auth_user_id', session.user.id)
            .maybeSingle();

          if (!active) return;
          if (error) {
            console.error('Gagal cek role di RootNavigator:', error.message);
          }

          const role = data?.role?.trim().toLowerCase();
          router.replace((role === 'admin' ? '/admin' : '/(tabs)/home') as Href);
        } finally {
          if (active) setRoleLoading(false);
        }
      })();

      return () => {
        active = false;
      };
    }
  }, [session, isLoading, segments, router]);

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ title: 'Index' }} />
        <Stack.Screen name="onBoarding" options={{ title: 'Onboarding' }} />
        <Stack.Screen name="login" options={{ title: 'Login' }} />
        <Stack.Screen name="register" options={{ title: 'Register' }} />
        <Stack.Screen name="editProfile" options={{ title: 'Edit Profile' }} />
        <Stack.Screen name="admin" />
        <Stack.Screen name="(tabs)" />
      </Stack>

      {(isLoading || roleLoading) && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            inset: 0,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(255,255,255,0.6)',
          }}
        >
          <ActivityIndicator size="large" />
        </View>
      )}
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Montserrat_300Light,
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    Montserrat_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <AuthProvider>
      <PopupProvider>
        <RootNavigator />
      </PopupProvider>
    </AuthProvider>
  );
}