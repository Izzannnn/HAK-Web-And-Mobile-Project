import { Tabs } from 'expo-router';
import { HAKColors } from '@/constants/theme';
import { Text } from 'react-native';

function TabIcon({ focused, label }: { focused: boolean; label: string }) {
  return (
    <Text style={{ fontSize: 10, color: focused ? HAKColors.primary : HAKColors.textSecondary }}>
      {label}
    </Text>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: HAKColors.primary,
        tabBarInactiveTintColor: HAKColors.textSecondary,
        tabBarStyle: {
          backgroundColor: HAKColors.background,
          borderTopColor: HAKColors.border,
          height: 60,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20 }}>{focused ? '🏠' : '🏡'}</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="my-reports"
        options={{
          title: 'Laporan Saya',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20 }}>{focused ? '📋' : '📄'}</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Notifikasi',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20 }}>{focused ? '🔔' : '🔕'}</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20 }}>{focused ? '👤' : '👥'}</Text>
          ),
        }}
      />
    </Tabs>
  );
}
