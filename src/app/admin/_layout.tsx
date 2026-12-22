import { usePopup } from '@/component/molecules/AppPopup/AppPopup';
import { CustomTabBar } from '@/component/molecules/CustomTabBar';
import { Colors } from '@/utils/colors';
import { supabase } from '@/utils/supabase';
import { router, Tabs } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export default function AdminLayout() {
  const { showPopup } = usePopup();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;

    async function verifyAdmin() {
      try {
        const {
          data: { session },
          error: authError,
        } = await supabase.auth.getSession();

        if (authError || !session?.user) {
          if (active) router.replace('/login');
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('auth_user_id', session.user.id)
          .maybeSingle();

        const role = profile?.role?.trim().toLowerCase();

        if (profileError || role !== 'admin') {
          if (active) {
            showPopup({
              variant: 'error',
              title: 'Akses Ditolak',
              message: 'Halaman ini hanya dapat diakses oleh admin.',
              primaryText: 'OK',
            });
            router.replace('/(tabs)/home');
          }
          return;
        }

        if (active) setIsAdmin(true);
      } finally {
        if (active) setChecking(false);
      }
    }

    verifyAdmin();
    return () => {
      active = false;
    };
  }, [showPopup]);

  if (checking) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#1E1E1E" />
      </View>
    );
  }

  if (!isAdmin) return null;

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Home' }}
      />
      <Tabs.Screen
        name="leaderboard"
        options={{ title: 'Leaderboard' }}
      />
      <Tabs.Screen
        name="performance"
        options={{
          title: "Performance",
          href: isAdmin ? null : undefined,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile' }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surface.background,
  },
});