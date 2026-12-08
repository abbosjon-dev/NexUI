// React Native / Expo — tokens:  dist/tokens/react-native/tokens.js  (yoki: npx nexui tokens -p react-native)
import { Pressable, Text, View, useColorScheme } from 'react-native';
import { useNxTheme } from './nexui/tokens';

export default function App() {
  const nx = useNxTheme(useColorScheme());
  return (
    <View style={{ flex: 1, backgroundColor: nx.c.bg, padding: nx.spacing[6], gap: nx.spacing[4] }}>
      <Text style={{ color: nx.c.fg, fontSize: nx.fontSize['2xl'], fontWeight: nx.fontWeight.bold }}>Salom, NexUI!</Text>
      <Pressable style={{ backgroundColor: nx.c.primary, borderRadius: nx.radius.md, paddingVertical: nx.spacing[3], paddingHorizontal: nx.spacing[4] }}>
        <Text style={{ color: nx.c.onPrimary, fontWeight: nx.fontWeight.semibold, textAlign: 'center' }}>Davom etish</Text>
      </Pressable>
    </View>
  );
}
