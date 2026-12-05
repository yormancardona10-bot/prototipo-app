import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Gamepad2, Heart, LayoutDashboard, Search } from 'lucide-react-native';
import { TabBarIcon } from '@/components/ui/TabBarIcon';

export default function TabsLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#A3E635',
          tabBarInactiveTintColor: '#7A9687',
          tabBarLabelStyle: {
            fontSize: 10.5,
            fontWeight: '800',
            letterSpacing: 0.2,
          },
          tabBarStyle: {
            backgroundColor: '#040A06',
            borderTopWidth: 1,
            borderTopColor: 'rgba(163, 230, 53, 0.22)',
            paddingTop: 4,
          },
        }}
      >
        <Tabs.Screen
          name="panel"
          options={{
            title: 'Mando',
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon Icon={LayoutDashboard} focused={focused} color={color} size={size} />
            ),
          }}
        />
        <Tabs.Screen
          name="inspeccion"
          options={{
            title: 'Campo',
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon Icon={Search} focused={focused} color={color} size={size} />
            ),
          }}
        />
        <Tabs.Screen
          name="bienestar"
          options={{
            title: 'Bienestar',
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon Icon={Heart} focused={focused} color={color} size={size} />
            ),
          }}
        />
        <Tabs.Screen
          name="juego"
          options={{
            title: 'F5 Ghost',
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon Icon={Gamepad2} focused={focused} color={color} size={size} />
            ),
          }}
        />
      </Tabs>
    </>
  );
}
