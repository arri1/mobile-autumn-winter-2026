import { Pressable, StyleSheet, Text } from 'react-native';

export function Button({ label, onPress, secondary, disabled }: {
  label: string; onPress: () => void; secondary?: boolean; disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [ui.button, secondary && ui.light, (pressed || disabled) && { opacity: 0.6 }]}>
      <Text style={{ color: secondary ? '#111' : '#fff', fontSize: 16, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}
export const ui = StyleSheet.create({
  page: { flexGrow: 1, padding: 24, justifyContent: 'center', backgroundColor: '#fff' },
  form: { width: '100%', maxWidth: 420, alignSelf: 'center', gap: 14 },
  title: { color: '#111', fontSize: 28, fontWeight: '700', textAlign: 'center' },
  caption: { color: '#666', fontSize: 14, lineHeight: 20, textAlign: 'center' },
  label: { color: '#111', fontSize: 15, fontWeight: '600', marginBottom: 7 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: '#111', fontSize: 16, minHeight: 48 },
  button: { minHeight: 48, borderRadius: 12, backgroundColor: '#111', paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  light: { backgroundColor: '#f4f4f5' },
  error: { color: '#b00', textAlign: 'center' },
});
