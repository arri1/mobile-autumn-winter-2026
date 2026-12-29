import { colors, radius, shadows, spacing } from '../../theme';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function Counter() {
  const [count, setCount] = useState(0);

  const increment = () => setCount((prev) => prev + 1);
  // Не даём счётчику уйти ниже нуля
  const decrement = () => setCount((prev) => Math.max(0, prev - 1));
  const reset = () => setCount(0);

  const canDecrement = count > 0;

  return (
    <View style={styles.container}>
      <View style={styles.card}>
      <Text style={styles.caption}>Текущее значение</Text>
      <Text style={styles.count} numberOfLines={1} adjustsFontSizeToFit>{count}</Text>

      <View style={styles.row}>
        <Pressable
          onPress={decrement}
          disabled={!canDecrement}
          style={({ pressed }) => [
            styles.button,
            !canDecrement && styles.buttonDisabled,
            pressed && styles.buttonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Уменьшить"
        >
          <Text style={styles.buttonText}>−</Text>
        </Pressable>

        <Pressable
          onPress={increment}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          accessibilityRole="button"
          accessibilityLabel="Увеличить"
        >
          <Text style={styles.buttonText}>+</Text>
        </Pressable>
      </View>

      <Pressable
        onPress={reset}
        style={({ pressed }) => [styles.resetButton, pressed && styles.buttonPressed]}
        accessibilityRole="button"
      >
        <Text style={styles.resetText}>Сбросить</Text>
      </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%', maxWidth: 430, alignItems: 'center', padding: spacing.xl,
    backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1,
    borderColor: colors.border, ...shadows.card,
  },
  caption: { color: colors.textMuted, fontWeight: '600', fontSize: 14 },
  count: {
    fontSize: 72,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 32,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  button: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    backgroundColor: colors.surfaceStrong,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: colors.white,
    fontSize: 32,
    fontWeight: '600',
  },
  resetButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  resetText: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: '600',
  },
});
