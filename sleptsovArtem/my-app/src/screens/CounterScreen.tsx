import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors, Palette, fonts, radius, spacing } from '../theme';

const CounterScreen = () => {
  const colors = useColors();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const [count, setCount] = useState(0);
  const isZero = count === 0;

  const handleIncrement = () => {
    setCount(current => current + 1);
  };

  const handleDecrement = () => {
    setCount(current => Math.max(0, current - 1));
  };

  const handleReset = () => {
    setCount(0);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.count} allowFontScaling={false}>
          {count}
        </Text>

        <View style={styles.controls}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Уменьшить значение"
            onPress={handleDecrement}
            disabled={isZero}
            style={({ pressed }) => [
              styles.square,
              isZero && styles.disabled,
              pressed && !isZero && styles.pressed,
            ]}
          >
            <Ionicons name="remove" size={26} color={colors.text} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Увеличить значение"
            onPress={handleIncrement}
            style={({ pressed }) => [
              styles.square,
              styles.plusButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="add" size={26} color={colors.onPrimary} />
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Сбросить счётчик"
          onPress={handleReset}
          disabled={isZero}
          style={({ pressed }) => [
            styles.resetButton,
            isZero && styles.disabled,
            pressed && !isZero && styles.resetPressed,
          ]}
        >
          <Text style={styles.resetText}>Сбросить</Text>
        </Pressable>
      </View>
    </View>
  );
};

const makeStyles = (colors: Palette) => StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  content: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    alignItems: 'center',
  },
  count: {
    fontFamily: fonts.bold,
    fontSize: 72,
    lineHeight: 72,
    letterSpacing: -0.05 * 72,
    color: colors.text,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
    textAlign: 'center',
  },
  controls: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: 26,
  },
  square: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  plusButton: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.35,
  },
  resetButton: {
    marginTop: 20,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  resetPressed: {
    opacity: 0.6,
  },
  resetText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.primary,
  },
});

export default CounterScreen;
