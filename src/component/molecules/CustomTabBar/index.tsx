import { Home, Leaderboard, Performance, Profile } from '@/image/icons';
import { Fonts } from '@/utils/fonts';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Gunakan props bawaan Expo Router Tabs terbaru (navigateToTab & emitter)
export function CustomTabBar({ state, descriptors, emitter, navigateToTab }: any) {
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

  return (
    <View style={styles.outerWrapper}>
      <View style={styles.pillContainer}>
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const label = options.title !== undefined ? options.title : route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigateToTab(route.key); // Menggunakan route.key sesuai tipe terbaru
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
    fontFamily: Fonts.medium
  },
});
