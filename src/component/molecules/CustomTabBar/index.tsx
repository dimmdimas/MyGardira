import { Home, Leaderboard, Performance, Profile } from '@/image/icons';
import { Fonts } from '@/utils/fonts';
import { isPrivilegedRole } from '@/utils/role';
import { supabase } from '@/utils/supabase';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Gunakan props bawaan Expo Router Tabs terbaru (navigateToTab & emitter)
export function CustomTabBar({ state, descriptors, emitter, navigateToTab }: any) {
  const [isPrivileged, setIsPrivileged] = useState(false);

  useEffect(() => {
    let active = true;

    async function syncRole() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const user = session?.user;
      if (!user) {
        if (active) setIsPrivileged(false);
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('role')
        .eq('auth_user_id', user.id)
        .maybeSingle();

      if (active) {
        setIsPrivileged(isPrivilegedRole(data?.role));
      }
    }

    syncRole();

    const { data: authSub } = supabase.auth.onAuthStateChange(() => {
      syncRole();
    });

    return () => {
      active = false;
      authSub.subscription.unsubscribe();
    };
  }, []);

  const renderIcon = (routeName: string, isFocused: boolean) => {
    const iconColor = isFocused ? '#FFFFFF' : '#1E1E1E';
    const iconSize = 20;

    switch (routeName.toLowerCase()) {
      case 'index':
      case 'home':
        return <Home width={iconSize} height={iconSize} fill={iconColor} />;
      case 'leaderboard':
        return <Leaderboard width={iconSize} height={iconSize} fill={iconColor} />;
      case 'performance':
        return <Performance width={iconSize} height={iconSize} fill={iconColor} stroke={iconColor} />;
      case 'profile':
        return <Profile width={iconSize} height={iconSize} fill={iconColor} />;
      default:
        return null;
    }
  };

  const visibleRoutes = state.routes.filter((route: any) => {
    const options = descriptors[route.key]?.options;
    if (options?.href === null) return false;
    if (isPrivileged && route.name.toLowerCase() === 'performance') return false;
    return true;
  });

  return (
    <View style={styles.outerWrapper}>
      <View style={styles.pillContainer}>
        {visibleRoutes.map((route: any) => {
          const originalIndex = state.routes.findIndex((r: any) => r.key === route.key);
          const { options } = descriptors[route.key];
          const label = options.title !== undefined ? options.title : route.name;
          const isFocused = state.index === originalIndex;

          const onPress = () => {
            const event = emitter?.emit
              ? emitter.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                })
              : { defaultPrevented: false };

            if (!isFocused && !event.defaultPrevented) {
              if (typeof navigateToTab === 'function') {
                navigateToTab(route.key);
              }
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={onPress}
              activeOpacity={0.85}
              style={[
                styles.tabItem,
                isFocused && styles.tabItemActive,
              ]}
            >
              {renderIcon(route.name, isFocused)}
              <Text
                numberOfLines={1}
                style={[
                  styles.label,
                  { color: isFocused ? '#FFFFFF' : '#1E1E1E' },
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  pillContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFD54F',
    borderRadius: 18,
    height: 60,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  tabItem: {
    flex: 1,
    height: '100%',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 4,
  },
  tabItemActive: {
    backgroundColor: '#1E1E1E',
  },
  label: {
    fontSize: 11,
    fontFamily: Fonts.medium,
  },
});