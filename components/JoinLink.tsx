import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { C, R } from '../lib/theme';
import { tap } from './ui';

/** Button that opens the "Enter your code" screen. */
export function JoinLink({ light, label = 'Have a code? Enter it here' }: { light?: boolean; label?: string }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        router.push('/join');
      }}
      style={[s.link, light && { backgroundColor: '#ffffff14', borderColor: '#ffffff30' }]}
      accessibilityRole="button"
    >
      <Ionicons name="key-outline" size={18} color={light ? C.mint : C.teal} />
      <Text style={[s.linkText, light && { color: C.mint }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  link: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 16, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, backgroundColor: C.white, marginTop: 12 },
  linkText: { color: C.teal, fontWeight: '800', fontSize: 15 },
});
