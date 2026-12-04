import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LayoutDashboard, Search, Heart, Gamepad2 } from 'lucide-react-native';
import { TabBarIcon } from '@/components/ui/TabBarIcon';

export default function TabsLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#22C55E',
          tabBarInactiveTintColor: '#88B59A',
          tabBarStyle: {
            backgroundColor: '#050B07',
            borderTopWidth: 1,
            borderTopColor: '#1E3A2A',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Centro de Control',
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon Icon={LayoutDashboard} focused={focused} color={color as string} size={size} />
            ),
          }}
        />
        <Tabs.Screen
          name="inspeccion"
          options={{
            title: 'Inspección GTC-45',
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon Icon={Search} focused={focused} color={color as string} size={size} />
            ),
          }}
        />
        <Tabs.Screen
          name="bienestar"
          options={{
            title: 'Bienestar Laboral',
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon Icon={Heart} focused={focused} color={color as string} size={size} />
            ),
          }}
        />
        <Tabs.Screen
          name="juego"
          options={{
            title: 'Neutralizador',
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon Icon={Gamepad2} focused={focused} color={color as string} size={size} />
            ),
          }}
        />
      </Tabs>
    </>
  );
}
