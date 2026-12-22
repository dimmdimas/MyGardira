import { CustomTabBar } from '@/component/molecules/CustomTabBar';
import { isPrivilegedRole } from '@/utils/role';
import { supabase } from '@/utils/supabase';
import { Tabs, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

export default function TabLayout() {
  const [isPrivileged, setIsPrivileged] = useState(false);

  const loadRole = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const user = session?.user;
    if (!user) {
      setIsPrivileged(false);
      return;
    }

    const { data } = await supabase
      .from('profiles')
      .select('role')
      .eq('auth_user_id', user.id)
      .maybeSingle();

    setIsPrivileged(isPrivilegedRole(data?.role));
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadRole();
    }, [loadRole])
  );

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="home"
        options={{ title: 'Home' }}
      />
      <Tabs.Screen
        name="leaderboard"
        options={{ title: 'Leaderboard' }}
      />
      <Tabs.Screen
        name="performance"
        options={{
          title: 'Performance',
          href: isPrivileged ? null : undefined,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile' }}
      />
    </Tabs>
  );
}