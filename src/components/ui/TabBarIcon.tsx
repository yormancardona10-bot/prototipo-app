import { View, Text } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

interface TabBarIconProps {
  Icon: LucideIcon;
  focused: boolean;
  color: string;
  size: number;
}

export function TabBarIcon({ Icon, focused, color, size }: TabBarIconProps) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={size} color={color} strokeWidth={focused ? 2.5 : 2} />
    </View>
  );
}