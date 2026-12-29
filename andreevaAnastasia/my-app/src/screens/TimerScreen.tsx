import { Button } from '../ui';
import { useEffect, useState, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function TimerScreen() {

  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const start = useRef(0);
  const seconds = Math.floor(elapsed / 1000);
  const clock = [Math.floor(seconds / 60), seconds % 60]
    .map(value => String(value).padStart(2, '0')).join(':');

  useEffect(() => {
    if (!running) return;
    if (!start.current) start.current = Date.now();
    const interval = setInterval(() => setElapsed(Date.now() - start.current), 250);
    return () => clearInterval(interval);
  }, [running]);

  function toggle() {
    if (running) setElapsed(Date.now() - start.current);
    else start.current = Date.now() - elapsed;
    setRunning(!running);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Прошло времени</Text>
      <Text style={styles.value}>{clock}</Text>
      <View style={{ width: '100%', maxWidth: 280, backgroundColor: '#eee', borderRadius: 3, marginVertical: 22 }}>
        <View style={{ height: 5, borderRadius: 3, backgroundColor: '#111', width: `${seconds % 60 / 60 * 100}%` }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button label={running ? 'Пауза' : elapsed ? 'Продолжить' : 'Старт'} onPress={toggle} />
        <Button secondary label="Сбросить" onPress={() => { setRunning(false); setElapsed(0); }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  label: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  value: {
    fontSize: 48,
    fontWeight: '700',
    color: '#111',
  },
});
