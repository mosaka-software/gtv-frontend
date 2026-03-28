import React from 'react';
import { View, Pressable, StyleSheet, Text } from 'react-native';
import { BlurView } from 'expo-blur';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconSymbol } from './icon-symbol';

export function GlassyTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  // Separate search tab from the rest
  const searchRouteIndex = state.routes.findIndex((r) => r.name === 'search');
  const mainRoutes = state.routes.filter((_, i) => i !== searchRouteIndex);
  const mainRouteIndices = state.routes
    .map((_, i) => i)
    .filter((i) => i !== searchRouteIndex);

  const handlePress = (routeKey: string, routeName: string, isFocused: boolean) => {
    if (process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    const event = navigation.emit({
      type: 'tabPress',
      target: routeKey,
      canPreventDefault: true,
    });

    if (!isFocused && !event.defaultPrevented) {
      navigation.navigate(routeName);
    }
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom > 0 ? insets.bottom - 8 : 8 }]}>
      {/* Main tab bar */}
      <View style={styles.mainBarWrapper}>
        <BlurView intensity={60} tint="dark" style={styles.blurView}>
          <View style={styles.tabRow}>
            {mainRoutes.map((route, idx) => {
              const realIndex = mainRouteIndices[idx];
              const { options } = descriptors[route.key];
              const isFocused = state.index === realIndex;
              const color = isFocused ? '#fff' : 'rgba(255,255,255,0.5)';

              return (
                <Pressable
                  key={route.key}
                  onPress={() => handlePress(route.key, route.name, isFocused)}
                  style={styles.tabButton}
                >
                  {options.tabBarIcon?.({ color, focused: isFocused, size: 24 })}
                  <Text style={[styles.tabLabel, { color }]}>{options.title ?? route.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </BlurView>
      </View>

      {/* Search button */}
      <Pressable
        onPress={() => {
          if (searchRouteIndex >= 0) {
            const searchRoute = state.routes[searchRouteIndex];
            handlePress(searchRoute.key, searchRoute.name, state.index === searchRouteIndex);
          }
        }}
        style={styles.searchButtonWrapper}
      >
        <BlurView intensity={60} tint="dark" style={styles.searchBlur}>
          <IconSymbol
            size={24}
            name="magnifyingglass"
            color={state.index === searchRouteIndex ? '#fff' : 'rgba(255,255,255,0.7)'}
          />
        </BlurView>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  mainBarWrapper: {
    flex: 1,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  blurView: {
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 12,
    gap: 2,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  searchButtonWrapper: {
    width: 52,
    height: 52,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  searchBlur: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
