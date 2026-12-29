import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAppTheme } from '../theme/useAppTheme';

export default function TimerScreen() {
  const [seconds, setSeconds] = useState(0);
  const theme = useAppTheme();
  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);

    return () => clearInterval(id); // cleanup!
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <Text style={[styles.label, { color: theme.text }]}>Секунд на экране</Text>
      <Text style={[styles.value, { color: theme.text }]}>{seconds}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 16, color: '#666', marginBottom: 8 },
  value: { fontSize: 48, fontWeight: '700' },
});