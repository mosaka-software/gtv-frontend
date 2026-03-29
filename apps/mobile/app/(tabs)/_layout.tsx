import { Tabs } from 'expo-router';
import React from 'react';

import { IconSymbol } from '@/app/components/ui/icon-symbol';
import { GlassyTabBar } from '@/app/components/ui/GlassyTabBar';
import { useAuth } from '@/hooks/useAuth';

export default function TabLayout() {
  const { userId } = useAuth();

  if (!userId) return null;

  return (
    <Tabs
      tabBar={(props) => <GlassyTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarStyle: { position: 'absolute' },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="post"
        options={{
          title: 'Post',
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="plus.circle" color={color} />,
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Search',
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="magnifyingglass.circle" color={color} />,
        }}
      />
      <Tabs.Screen
        name="myVert"
        options={{
          title: 'My Vert',
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="person.circle.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}
