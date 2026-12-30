import { useState } from 'react';
import { Text, View } from 'react-native';
import { makeStyles, space } from '../theme';
import { Button } from '../ui';

// Лаба useState: старт 0, «−» не ниже 0, Reset → 0. Спека: SPECS/lab-usestate.md
export default function CounterScreen() {
  const styles = useStyles();
  const [count, setCount] = useState(0);

  return (
    <View style={styles.container}>
      <Text style={styles.value} accessibilityLabel={`Значение: ${count}`} adjustsFontSizeToFit numberOfLines={1}>
        {count}
      </Text>
      <View style={styles.row}>
        {/* функциональный апдейт: берём актуальное значение, а не замкнутое */}
        <Button
          label="−"
          variant="secondary"
          isDisabled={count === 0}
          onPress={() => setCount((c) => Math.max(0, c - 1))}
        />
        <Button label="Reset" variant="secondary" onPress={() => setCount(0)} />
        <Button label="+" onPress={() => setCount((c) => c + 1)} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
    gap: space.xl,
    backgroundColor: c.body,
  },
  value: { fontSize: 96, fontWeight: '700', fontVariant: ['tabular-nums'], color: c.text },
  row: { flexDirection: 'row', gap: space.md },
}));
